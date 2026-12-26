// Where the reader left off. The shelf, the notices and My thread all ask here, so they can never disagree.
import { books } from '../books'
import { ownThread, type OwnBook, type ReaderState } from './store'
import type { Book, Section, SectionProgress } from './types'

type Progress = Record<string, SectionProgress> | undefined

export const sectionFinished = (p?: SectionProgress) => !!p?.doneAt || p?.stage === 'done'

/** How an unfinished section was left: inside the text, or read through with the rest of it still to do. */
export function leftIn(p?: SectionProgress): 'text' | 'after' | undefined {
  if (!p || sectionFinished(p)) return undefined
  if (p.stage !== 'read') return 'after'
  return p.lineId ? 'text' : undefined // only just opened, so there is no line to go back to
}

/** The section of a book that was opened and not finished: the one they touched last, else the one opened last. */
export function unfinishedSection(book: Book, progress: Progress, last: ReaderState['lastPlace']): Section | undefined {
  const open = book.sections.filter((s) => progress?.[s.id] && !sectionFinished(progress[s.id]))
  const touched = last?.bookId === book.id ? open.find((s) => s.id === last.sectionId) : undefined
  return touched ?? open.sort((a, b) => progress![b.id].startedAt - progress![a.id].startedAt)[0]
}

/** The book the shelf offers to go on with: the one touched last, unless there is nothing left in it. */
export function currentBook({ lastPlace, finished, progress }: Pick<ReaderState, 'lastPlace' | 'finished' | 'progress'>): Book | undefined {
  const last = lastPlace && !finished[lastPlace.bookId] ? books.find((b) => b.id === lastPlace.bookId) : undefined
  return last && !last.sections.every((s) => sectionFinished(progress[last.id]?.[s.id])) ? last : undefined
}

/** A book they brought, when it is the last thing they were in and is not finished. It then comes before any book on the shelf. */
export function broughtBook({ ownBooks, finished, lastPlace }: Pick<ReaderState, 'ownBooks' | 'finished' | 'lastPlace'>): OwnBook | undefined {
  const touched = (b: OwnBook) => Math.max(finished[ownThread(b.id)] ?? 0, b.said.at(-1)?.at ?? b.at)
  const [newest] = [...ownBooks].sort((a, b) => touched(b) - touched(a))
  return newest && !finished[ownThread(newest.id)] && touched(newest) >= (lastPlace?.at ?? 0) ? newest : undefined
}
