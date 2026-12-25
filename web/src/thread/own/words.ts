// What the reader said in each section they finished, in order. One section becomes one band of their cloth;
// a whole book, read by chapters, weaves one band to a chapter.
import type { ReaderState } from '../../engine/store'
import { getBook } from '../../books'
import { chapterName, chaptersOf } from '../../books/long/chapters'
import { saidIn, type Said } from '../../stages/done/words'

export type Evening = { id: string; title: string; at?: number; words: string[]; said: Said[] } // words weave the band; said is what a touch shows
export type Reader = Pick<ReaderState, 'thoughts' | 'progress' | 'finished' | 'lang'>

export function eveningsOf(reader: Reader, bookId: string, nowDone?: string): Evening[] {
  const progress = reader.progress[bookId] ?? {}
  const finished = reader.finished[bookId]
  // Only the reader's own words are woven. A page written together with Sarvam is not all theirs, so it stays out.
  const own = reader.thoughts.filter((t) => t.bookId === bookId && t.by !== 'together')
  const book = getBook(bookId)
  const read = (s: { id: string }) => s.id === nowDone || !!progress[s.id]?.doneAt
  const chapters = book ? chaptersOf(book) : []
  // A book from outside the app has no list of sections, so its chapters are the ones they spoke about.
  const groups = chapters.length
    ? chapters.map((c) => ({ id: `ch${c.number}`, title: chapterName(c), parts: c.sections.filter(read).map((s) => s.id) })).filter((g) => g.parts.length)
    : (book?.sections.filter(read) ?? [...new Set(own.map((t) => t.sectionId))].map((id) => ({ id, title: id }))).map((s) => ({ id: s.id, title: s.title, parts: [s.id] }))
  return groups.map(({ id, title, parts }) => {
    const said = parts.flatMap((part) => saidIn(own, progress[part]?.answers ?? [], reader.lang, bookId, part))
    const at = Math.max(0, ...parts.map((part) => progress[part]?.doneAt ?? 0)) || undefined
    // A finished cloth is finished: what they say about the book later is kept, but it does not change the weave.
    const until = finished ? Math.max(finished, at ?? 0) : Infinity
    return { id, title, at, said, words: said.filter((s) => s.at <= until).map((s) => s.text) }
  })
}

/** The band a section is woven into. */
export function bandOf(bookId: string, sectionId: string): string {
  const chapter = getBook(bookId)?.sections.find((s) => s.id === sectionId)?.chapter
  return chapter ? `ch${chapter.number}` : sectionId
}
