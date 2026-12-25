// The finished drawings from this sitting, so they can walk on together at the end of the book.
// They are held in memory only: never written to the device, never sent, and gone when the app closes or reloads.
import { getReader } from '../../engine/store'
import type { Piece } from './stitches'

const drawings = new Map<string, Piece[]>() // "book/section" -> strokes
let reader = getReader().startedAt

// Someone who starts over gets a new thread, and the drawings go with the old one.
function held() {
  if (getReader().startedAt !== reader) { drawings.clear(); reader = getReader().startedAt }
  return drawings
}
export const holdDrawing = (bookId: string, sectionId: string, pieces: Piece[]) => { held().set(`${bookId}/${sectionId}`, pieces) }
export const drawingOf = (bookId: string, sectionId: string): Piece[] => held().get(`${bookId}/${sectionId}`) ?? []
export const forgetDrawing = (bookId: string, sectionId: string) => { held().delete(`${bookId}/${sectionId}`) }
export function forgetBook(bookId: string) {
  for (const key of [...held().keys()]) if (key.startsWith(`${bookId}/`)) drawings.delete(key)
}
