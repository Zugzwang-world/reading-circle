// What the voice leaves behind it: the line it got to, the sections it read to the end, and which of them wait for the reader's words.
import { leftIn } from '../engine/left-off'
import { afterReading } from '../engine/stage-order'
import { getReader, setListening, updateSection } from '../engine/store'
import type { Book, Section } from '../engine/types'

const keyOf = (bookId: string, sectionId: string) => `${bookId}/${sectionId}`

export const voiceWasAt = (bookId: string, sectionId: string) => (at: Record<string, string>): string | undefined => at[keyOf(bookId, sectionId)]

export function keepPlace(book: Book, section: Section, lineId: string) {
  updateSection(book.id, section.id, { lineId })
  setListening({ at: { ...getReader().listening.at, [keyOf(book.id, section.id)]: lineId } })
}

export function forgetPlace(book: Book, section: Section) {
  const { [keyOf(book.id, section.id)]: _, ...at } = getReader().listening.at
  setListening({ at })
}

/** A section heard to its end has been read, and not yet talked about. One already further on stays where it is. */
export function markHeard(book: Book, section: Section) {
  const progress = getReader().progress[book.id]?.[section.id]
  if (progress?.doneAt || (progress && progress.stage !== 'read')) return
  updateSection(book.id, section.id, { stage: afterReading(book.kind), heard: true })
}

export const waitingIn = (book: Book) => book.sections.filter((s) => {
  const progress = getReader().progress[book.id]?.[s.id]
  return leftIn(progress) === 'after' && progress!.stage === afterReading(book.kind)
})
