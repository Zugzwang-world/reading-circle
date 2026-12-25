// What the app itself says aloud, in the reader's language. Our own translation comes first. Where there is none yet,
// Sarvam carries the sentence over, once, so a reader of any of the eleven languages can follow by ear.
import { api } from '../engine/api'
import type { LangCode } from '../engine/types'
import { say } from '../engine/words'

export type Phrase = { text: string; lang: LangCode }
const carried = new Map<string, Promise<Phrase>>()

export function phrase(english: string, lang: LangCode, fill: Record<string, string> = {}): Promise<Phrase> {
  const plain = english.replace(/\{(\w+)\}/g, (place, name: string) => fill[name] ?? place)
  const ours = say(english, fill)
  if (lang === 'en-IN' || ours !== plain) return Promise.resolve({ text: ours, lang })
  return carry(plain, 'en-IN', lang)
}

// Words from a book, such as the question that opens a verse. If they cannot be carried they are said as they stand.
export function carry(text: string, from: LangCode, to: LangCode): Promise<Phrase> {
  if (from === to) return Promise.resolve({ text, lang: to })
  const key = `${to} ${text}`
  const before = carried.get(key)
  if (before) return before
  const reply = api.carry({ text, from, to }).then((r): Phrase => ({ text: r.text, lang: to }))
  carried.set(key, reply)
  return reply.catch((): Phrase => { carried.delete(key); return { text, lang: from } })
}
