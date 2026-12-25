// The section in the reader's language. The original is always there to go back to.
import { useEffect, useState } from 'react'
import { api } from '../../engine/api'
import type { TranslateReply } from '../../engine/api-types'
import { showTrace } from '../../engine/trace'
import type { Book, LangCode, Section } from '../../engine/types'

// Kept while the app is open, so changing back and forth does not ask twice.
const kept = new Map<string, Promise<TranslateReply>>()
function ask(book: string, section: string, lang: LangCode) {
  const key = `${book}/${section}/${lang}`
  const old = kept.get(key)
  if (old) return old
  const reply = api.translate(book, section, lang)
  kept.set(key, reply)
  reply.then((r) => showTrace('Translated this section', r.trace), () => kept.delete(key))
  return reply
}

export type Translation = {
  offered: boolean // the reader's language is not the book's
  on: boolean // the page is showing the translation now
  state: 'none' | 'waiting' | 'ready' | 'failed'
  lines: Record<string, string>
  show: (translated: boolean) => void
  retry: () => void
}

export function useTranslation(book: Book, section: Section, lang: LangCode): Translation {
  const offered = lang !== book.language
  // Someone reading a story to learn its language came for the original, so it waits until they ask.
  const [wanted, setWanted] = useState(book.kind !== 'language')
  const [got, setGot] = useState<{ lang: LangCode; lines?: Record<string, string> } | null>(null)
  const [tries, setTries] = useState(0)

  useEffect(() => { setWanted(book.kind !== 'language') }, [book.kind, lang])
  useEffect(() => {
    if (!offered || !wanted) return
    let gone = false
    ask(book.id, section.id, lang).then(
      (r) => { if (!gone) setGot({ lang, lines: r.lines }) },
      () => { if (!gone) setGot({ lang }) },
    )
    return () => { gone = true }
  }, [offered, wanted, book.id, section.id, lang, tries])

  const mine = got?.lang === lang ? got : null
  const state = !offered || !wanted ? 'none' : !mine ? 'waiting' : mine.lines ? 'ready' : 'failed'
  return {
    offered, state, on: state === 'ready', lines: mine?.lines ?? {},
    show: setWanted,
    retry: () => { setGot(null); setTries((n) => n + 1) },
  }
}
