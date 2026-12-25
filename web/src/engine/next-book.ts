// Which book comes after a finished one. The finish screen says which it showed, so the note a day later offers the same.
import type { Book } from './types'

const KEY = 'reading-circle:next:v1' // finished book id -> the book shown first after it

function shown(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') } catch { return {} }
}
export const offeredAfter = (finished: string): string | undefined => shown()[finished]
export function rememberOffer(finished: string, offered: string) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...shown(), [finished]: offered })) } catch { /* private mode: nothing to keep it in */ }
}
export function forgetOffers() {
  try { localStorage.removeItem(KEY) } catch { /* nothing was kept */ }
}

/** With nothing to go on: the same kind first, and never scripture out of the blue after some other kind of book. */
export function nextInOrder(done: Book, left: Book[]): Book[] {
  const rank = (b: Book) => (b.kind === done.kind ? 0 : b.kind === 'scripture' ? 2 : 1)
  return [...left].sort((a, b) => rank(a) - rank(b))
}
