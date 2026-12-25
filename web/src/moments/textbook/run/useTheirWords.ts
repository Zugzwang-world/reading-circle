// The first instruction and the lines of the chapter in the reader's own language.
// The app's own translation comes first; where it has none, Sarvam carries the sentence over. English shows until it arrives.
import { useEffect, useState } from 'react'
import { api } from '../../../engine/api'
import { numberedLines } from '../../../engine/lines'
import { showTrace } from '../../../engine/trace'
import type { Book, LangCode } from '../../../engine/types'
import { say } from '../../../engine/words'

// One request for each sentence or section, however often the screen asks.
const asked = new Map<string, Promise<void>>()
function once(key: string, ask: () => Promise<void>) {
  if (!asked.has(key)) asked.set(key, ask().catch(() => { asked.delete(key) }))
  return asked.get(key)!
}

const carried = new Map<string, string>()
export function useCarried(english: string, lang: LangCode): { text: string; lang: LangCode; translated: boolean } {
  const own = say(english)
  const needed = lang !== 'en-IN' && own === english
  const key = `${lang}|${english}`
  const [, setCount] = useState(0)
  useEffect(() => {
    if (!needed || carried.has(key)) return
    let here = true
    once(key, () => api.carry({ text: english, from: 'en-IN', to: lang }).then((r) => {
      carried.set(key, r.text)
      showTrace('Put the first step in your language', r.trace)
    })).then(() => here && setCount((n) => n + 1))
    return () => { here = false }
  }, [needed, key, english, lang])
  const theirs = needed ? carried.get(key) : own
  return theirs ? { text: theirs, lang, translated: needed } : { text: english, lang: 'en-IN', translated: false }
}

const sections = new Map<string, Record<string, string>>()
// ref is 'section/line'. The words come from the book itself, so a changed line can never be misquoted here.
export function useLine(book: Book, ref: string | undefined, lang: LangCode) {
  const [sectionId, lineId] = (ref ?? '/').split('/')
  const section = book.sections.find((s) => s.id === sectionId)
  const line = section && numberedLines(section).find((l) => l.id === lineId)
  const key = `${book.id}|${sectionId}|${lang}`
  const [, setCount] = useState(0)
  useEffect(() => {
    if (!sectionId || lang === book.language || sections.has(key)) return
    let here = true
    once(key, () => api.translate(book.id, sectionId, lang).then((r) => {
      sections.set(key, r.lines)
      showTrace('Translated this section', r.trace)
    })).then(() => here && setCount((n) => n + 1))
    return () => { here = false }
  }, [key, sectionId, lang, book.id, book.language])
  if (!section || !line) return null
  const theirs = sections.get(key)?.[lineId]
  return { text: theirs ?? line.text, lang: theirs ? lang : book.language, n: line.n, section, translated: !!theirs }
}
