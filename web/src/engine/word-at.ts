// The words of a line, counted the same way on the page and on the server. A quotation mark or a dash is not a word,
// so a line set in type with curly marks has the same words as the line in the book.
export type LineWord = { text: string; from: number; to: number }
export const wordsOf = (line: string): LineWord[] =>
  [...line.matchAll(/[\p{L}\p{M}\p{N}\u200c\u200d]+(?:['’.-][\p{L}\p{M}\p{N}\u200c\u200d]+)*/gu)].map((m) => ({ text: m[0], from: m.index, to: m.index + m[0].length }))

/** Which word stands at this letter of the line. Just after a word still counts as that word. */
export const wordAt = (line: string, letter: number): number => wordsOf(line).findIndex((w) => letter >= w.from && letter <= w.to)
