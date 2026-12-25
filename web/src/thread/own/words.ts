// What the reader said in each section they finished, in order. One section becomes one band of their cloth.
import type { ReaderState } from '../../engine/store'
import { getBook } from '../../books'
import { saidIn, type Said } from '../../stages/done/words'

export type Evening = { id: string; title: string; at?: number; words: string[]; said: Said[] } // words weave the band; said is what a touch shows
export type Reader = Pick<ReaderState, 'thoughts' | 'progress' | 'finished' | 'lang'>

export function eveningsOf(reader: Reader, bookId: string, nowDone?: string): Evening[] {
  const progress = reader.progress[bookId] ?? {}
  const finished = reader.finished[bookId]
  // Only the reader's own words are woven. A page written together with Sarvam is not all theirs, so it stays out.
  const own = reader.thoughts.filter((t) => t.bookId === bookId && t.by !== 'together')
  // A book from outside the app has no list of sections, so its chapters are the ones they spoke about.
  const sections = getBook(bookId)?.sections.filter((s) => s.id === nowDone || progress[s.id]?.doneAt)
    ?? [...new Set(own.map((t) => t.sectionId))].map((id) => ({ id, title: id }))
  return sections.map(({ id, title }) => {
    const said = saidIn(own, progress[id]?.answers ?? [], reader.lang, bookId, id)
    // A finished cloth is finished: what they say about the book later is kept, but it does not change the weave.
    const until = finished ? Math.max(finished, progress[id]?.doneAt ?? 0) : Infinity
    return { id, title, at: progress[id]?.doneAt, said, words: said.filter((s) => s.at <= until).map((s) => s.text) }
  })
}
