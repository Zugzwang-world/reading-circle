// In the browser, the words of the long books and of the longer stories are each a file of their own,
// fetched the first time they are wanted, so that the shelf stays light.
import { getBook } from '../index.js'
import { fill, type BookText } from './fill.js'

const files: Record<string, () => Promise<{ default: BookText }>> = {
  alice: () => import('./alice-text.js'),
  'time-machine': () => import('./time-machine-text.js'),
  'pride-and-prejudice': () => import('./pride-and-prejudice-text.js'),
  idgah: () => import('./idgah-text.js'),
  'scandal-in-bohemia': () => import('./scandal-in-bohemia-text.js'),
  'the-red-headed-league': () => import('./the-red-headed-league-text.js'),
  'rikki-tikki-tavi': () => import('./rikki-tikki-tavi-text.js'),
  'poos-ki-raat': () => import('./poos-ki-raat-text.js'),
}

export const isLong = (bookId: string) => bookId in files
export const hasText = (bookId: string) => !isLong(bookId) || Boolean(getBook(bookId)?.sections[0]?.paragraphs.length)

const coming = new Map<string, Promise<void>>()
export function loadText(bookId: string): Promise<void> {
  if (hasText(bookId)) return Promise.resolve()
  let file = coming.get(bookId)
  if (!file) {
    file = files[bookId]().then(({ default: words }) => fill(getBook(bookId)!, words))
    file.catch(() => coming.delete(bookId))
    coming.set(bookId, file)
  }
  return file
}
