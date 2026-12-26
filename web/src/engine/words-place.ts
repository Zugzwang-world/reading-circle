// Where a kept word stands in its book now. One whose book, line or word is no longer there has no place, and is
// never asked about or counted.
import { getSection } from '../books'
import { numberedLines } from './lines'
import type { KeptWord } from './store'
import { wordsOf } from './word-at'
import { dueWords } from './words-due'

const plain = (word: string) => word.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, '')

/** Where the phrase stands in this text. Words are compared, so the page's curly marks match the book's straight ones. */
export function spanOf(text: string, phrase: string): { from: number; to: number } | undefined {
  const words = wordsOf(text)
  const wanted = wordsOf(phrase).map((w) => plain(w.text))
  const start = words.findIndex((_, i) => wanted.every((w, k) => words[i + k] && plain(words[i + k].text) === w))
  if (!wanted.length || start < 0) return undefined
  return { from: words[start].from, to: words[start + wanted.length - 1].to }
}

export function placeOfWord(word: KeptWord) {
  const found = getSection(word.bookId, word.sectionId)
  const line = found && numberedLines(found.section).find((l) => l.id === word.lineId)
  return found && line && spanOf(line.text, word.phrase) ? { ...found, line } : undefined
}

/** The kept words waiting today that can still be asked about, the one that has waited longest first. */
export const waitingWords = (words: KeptWord[], now: number) => dueWords(words.filter(placeOfWord), now)
