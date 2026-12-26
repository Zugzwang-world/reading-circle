// The section in the reader's language. The original is always there to go back to.
import { useEffect, useState } from 'react'
import { nextSection } from '../../books'
import { api } from '../../engine/api'
import type { TranslateReply } from '../../engine/api-types'
import { showTrace } from '../../engine/trace'
import type { Book, LangCode, Section } from '../../engine/types'

const AHEAD_MS = 6000 // the reader has settled on this page: the next one is made ready meanwhile

// Kept while the app is open, so changing back and forth does not ask twice.
type Kept = { reply: Promise<TranslateReply>; told: boolean }
const kept = new Map<string, Kept>()
function fetchOnce(book: string, section: string, lang: LangCode): Kept {
  const key = `${book}/${section}/${lang}`
  const old = kept.get(key)
  if (old) return old
  const page: Kept = { reply: api.translate(book, section, lang), told: false }
  kept.set(key, page)
  page.reply.catch(() => kept.delete(key))
  return page
}

// What Sarvam did is told when the page is opened, not when it was made ready.
function ask(book: string, section: string, lang: LangCode) {
  const page = fetchOnce(book, section, lang)
  if (!page.told) {
    page.told = true
    const asked = performance.now()
    page.reply.then((r) => showTrace('Translated this section', r.trace, asked), () => {})
  }
  return page.reply
}

export type Translation = {
  offered: boolean // the reader's language is not the book's
  on: boolean // the page is showing the translation now
  state: 'none' | 'waiting' | 'ready' | 'failed'
  lines: Record<string, string>
  unsure: string[] // the lines Prism still doubts after a second try
  show: (translated: boolean) => void
  retry: () => void
}

// carried: the language the voice is already reading in, when it brought them to this page. The page opens in the same one.
export function useTranslation(book: Book, section: Section, lang: LangCode, carried?: LangCode): Translation {
  const offered = lang !== book.language
  const [arrived] = useState(() => ({ lang, wanted: carried && carried !== book.language }))
  // Someone reading a story to learn its language came for the original, so it waits until they ask.
  const usual = book.kind !== 'language'
  const [wanted, setWanted] = useState(arrived.wanted ?? usual)
  const [got, setGot] = useState<{ lang: LangCode; lines?: Record<string, string>; unsure?: string[] } | null>(null)
  const [tries, setTries] = useState(0)

  useEffect(() => { setWanted(lang === arrived.lang ? arrived.wanted ?? usual : usual) }, [book.kind, lang])
  useEffect(() => {
    if (!offered || !wanted) return
    let gone = false
    ask(book.id, section.id, lang).then(
      (r) => { if (!gone) setGot({ lang, lines: r.lines, unsure: r.unsure }) },
      () => { if (!gone) setGot({ lang }) },
    )
    return () => { gone = true }
  }, [offered, wanted, book.id, section.id, lang, tries])

  const mine = got?.lang === lang ? got : null
  const next = nextSection(book, section.id)?.id
  const settled = offered && wanted && !!mine?.lines
  useEffect(() => {
    if (!settled || !next) return
    const timer = setTimeout(() => fetchOnce(book.id, next, lang), AHEAD_MS)
    return () => clearTimeout(timer)
  }, [settled, next, book.id, lang])

  const state = !offered || !wanted ? 'none' : !mine ? 'waiting' : mine.lines ? 'ready' : 'failed'
  return {
    offered, state, on: state === 'ready', lines: mine?.lines ?? {}, unsure: mine?.unsure ?? [],
    show: setWanted,
    retry: () => { setGot(null); setTries((n) => n + 1) },
  }
}
