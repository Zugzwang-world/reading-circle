// Replies that Sarvam gave before, picked out by us and kept with the app, each with the day it was made. Sarvam is
// always asked first; these are for when it cannot answer or there is no connection. src/kept has one file for each book
// and language, and scripts/keep.ts writes them. Only replies that are the same for every reader can be kept: what a
// reader says is answered by Sarvam itself or not at all.
import { isOut } from './awake'
import type { Traced } from './api-types'
import type { LangCode, Section } from './types'

export type KeptReply = { made: string; of: string; reply: Traced } // of: the mark of the words it was made from
export type KeptFile = Record<string, KeptReply>

const files = import.meta.glob<KeptFile>('../kept/*.json', { import: 'default' })
const fileOf = (book: string, lang: LangCode) => files[`../kept/${book}.${lang}.json`]

export const nameOf = {
  gloss: (section: string, line: string) => `gloss/${section}/${line}`,
  page: (section: string) => `page/${section}`,
  question: (section: string) => `question/${section}`,
}

/** A short mark of some words. When a book's words change, the replies made from the old ones no longer fit, and a test says so. */
export function markOf(words: string): string {
  let a = 5381
  for (const c of words) a = ((a * 33) ^ c.codePointAt(0)!) >>> 0
  return a.toString(36)
}

/** The words of a section that a reply was made from: one line for a line opened up, all of them for a page or a question. */
export function wordsOf(section: Section, name: string): string {
  const [kind, , lineId] = name.split('/')
  return section.paragraphs.flatMap((p) => p.lines).filter((l) => kind !== 'gloss' || l.id === lineId).map((l) => l.text).join('\n')
}

/** The names of everything kept for a book in one language. */
export const keptFor = async (book: string, lang: LangCode): Promise<string[]> => Object.keys((await fileOf(book, lang)?.()) ?? {})

/** Asks Sarvam. When it cannot answer, the reply kept with the app is given, if there is one. */
export async function orKept<R extends Traced>(book: string, lang: LangCode, name: string, ask: () => Promise<R>): Promise<R> {
  let failed: unknown
  const fresh = isOut() ? undefined : await ask().catch((err) => { failed = err; return undefined })
  // A question written ahead of time by us is what the server sends when Sarvam cannot write one.
  if (fresh && !isOut() && !fresh.trace.some((step) => step.product === 'This app')) return fresh
  const kept = await fileOf(book, lang)?.().then((file) => file[name], () => undefined) // a file that did not arrive is no reason to stop
  // Nothing was done just now, so no time is claimed.
  if (kept) return { ...(kept.reply as R), trace: kept.reply.trace.map((step) => ({ ...step, ms: 0, cached: true, made: kept.made })) }
  if (failed) throw failed
  return fresh ?? ask()
}

/** Fetches them ahead, for a reader who may be on a train later. */
export const fetchKept = (lang: LangCode) => Promise.all(Object.entries(files).filter(([file]) => file.endsWith(`.${lang}.json`)).map(([, load]) => load()))
