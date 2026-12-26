// How much of a book is read, 0 to 1, for the light over the land. Only a finished book gets to 1.
import type { Book } from '../engine/types'
import type { SectionProgress } from '../engine/types'

export const howFar = (book: Book, progress: Record<string, SectionProgress> | undefined): number =>
  book.sections.filter((s) => progress?.[s.id]?.doneAt).length / book.sections.length
