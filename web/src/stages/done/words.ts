// What the reader said in one section or one book, in their own words, in the order they said it.
import type { AnswerRecord, LangCode, Thought } from '../../engine/types'
import type { ReaderState } from '../../engine/store'

export type Said = { id: string; text: string; label: string; lang: LangCode; keep: boolean; at: number }

export const labelOf = (t: Pick<Thought, 'kind' | 'by'>): string =>
  t.kind === 'continuation' ? (t.by === 'together' ? 'Where you took the story, with Sarvam' : 'Where you took the story')
    : { answer: 'Your answer', view: 'How you see it', keep: 'What stayed with you', note: 'Your note', try: 'What you chose to try' }[t.kind]

export function saidIn(thoughts: Thought[], answers: AnswerRecord[], lang: LangCode, bookId: string, sectionId: string): Said[] {
  const here = thoughts.filter((t) => t.bookId === bookId && t.sectionId === sectionId)
  const last = answers.filter((a) => a.answer.trim()).at(-1)
  const said: Said[] = here.map((t) => ({ id: t.id, text: t.text, label: labelOf(t), lang: t.lang, keep: t.kind === 'keep', at: t.at }))
  if (last && !here.some((t) => t.kind === 'answer')) said.push({ id: `answer-${last.at}`, text: last.answer, label: 'Your answer', lang, keep: false, at: last.at })
  return said.sort((a, b) => a.at - b.at)
}

/** Their kept lines from the whole book, newest section last. Falls back to anything else they said. */
export function keptIn(state: Pick<ReaderState, 'thoughts'>, bookId: string): Thought[] {
  const mine = state.thoughts.filter((t) => t.bookId === bookId && t.by !== 'together')
  const kept = mine.filter((t) => t.kind === 'keep')
  return (kept.length ? kept : mine.filter((t) => t.kind !== 'continuation')).slice(-3)
}
