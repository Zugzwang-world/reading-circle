// What a talk about a finished book is made of, and what it starts from.
import type { DiscussReply } from '../../engine/api-types'
import type { ReaderState } from '../../engine/store'
import type { Book, LangCode, Thought } from '../../engine/types'

// One pull of the thread: the reader's words, the line set beside them, and what the companion says and asks.
export type Pull = { words: string; lang: LangCode; from?: string; reply?: DiscussReply }
export type Talk = { pulls: Pull[]; over: boolean }

export const ANSWERS = 3 // three answers, then the companion has the last line

export type Earlier = { section: string; line?: string; text: string; lang: LangCode }

/** What they said while reading: what they kept and how they saw it first, then their answers. */
export function saidWhileReading(state: Pick<ReaderState, 'thoughts' | 'progress' | 'lang'>, book: Book): Earlier[] {
  const mine = state.thoughts.filter((t) => t.bookId === book.id && t.by !== 'together' && t.kind !== 'continuation' && t.text.trim())
  const thoughts = mine.map((t) => ({ section: t.sectionId, line: t.lineId, text: t.text, lang: t.lang }))
  const answers = book.sections.flatMap((s) => {
    const last = state.progress[book.id]?.[s.id]?.answers.filter((a) => a.answer.trim()).at(-1)
    return last && !mine.some((t) => t.text.trim() === last.answer.trim()) ? [{ section: s.id, line: last.lineIds[0], text: last.answer, lang: state.lang }] : []
  })
  return [...thoughts.slice(-6), ...answers].slice(0, 8)
}

// A view where people see a book differently, and a note where the book explains or a child was read to.
export const knotKind = (book: Book): Thought['kind'] => (book.kind === 'scripture' || book.kind === 'novel' ? 'view' : 'note')

// A talk is kept while the app is open, so leaving the page and coming back does not lose it.
const talks = new Map<string, Talk>()
export const talkOf = (key: string): Talk => talks.get(key) ?? { pulls: [], over: false }
export const keepTalk = (key: string, talk: Talk) => void talks.set(key, talk)
