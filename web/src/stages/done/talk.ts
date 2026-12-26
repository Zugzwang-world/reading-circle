// What a talk about a finished book is made of, who answers in it, and what a shelf book's talk starts from.
import type { TraceStep } from '../../engine/api-types'
import type { ReaderState } from '../../engine/store'
import type { Book, LangCode, Section, Thought } from '../../engine/types'

/** Something the reader said before the talk. where: the part of the book it was said about, by its name. */
export type Recalled = { text: string; lang: LangCode; where?: string }

/** One turn of the companion's. */
export type Reply = {
  said: Recalled | null // only when the talk opens: the thing they said that it starts from
  say: string | null
  ask: string | null // null when the talk is over
  lang: LangCode // the language of say and ask
  beside?: { text: string; lang: LangCode; where: string; original?: { text: string; lang: LangCode } } // what stands beside their words
  place?: { sectionId: string; lineId: string } // where their next answer is tied, when the reply points somewhere
  trace?: { title: string; steps: TraceStep[] }
}

// One pull of the thread: the reader's words, what stands beside them, and what the companion says and asks.
export type Pull = { words: string; lang: LangCode; from?: string; reply?: Reply }
export type Answered = Pull & { reply: Reply }
export type Talk = { pulls: Pull[]; over: boolean }

export type Partner = {
  open: () => Promise<Reply>
  answer: (rounds: Answered[], words: string) => Promise<Reply>
}

/** What differs from one book's talk to another's. The view and the steps are the same for all. */
export type Source = {
  key: string // the talk is kept under this while the app is open
  partner: Partner
  invite: string // said before they start
  looking: string // said while they wait
  placeholder: string
  voice: { book?: Book; section?: Section } // what the voice box listens for
  whose: (where: string) => string // over the thing they said earlier that the talk starts from
  under: (where: string) => string // under what stands beside their words
  tie: (words: string, lang: LangCode, by: 'voice' | 'typing', reply?: Reply) => void
}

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
