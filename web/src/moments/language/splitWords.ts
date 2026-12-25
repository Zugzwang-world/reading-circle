// Cuts a line into its words, in code, so every word of it can be counted and none can go missing.
// Marks (\p{M}) stay with their letters, or Indian scripts would fall apart at every vowel sign.
// A pair joined with a hyphen, like सानी-पानी, is one word; a dash or a comma ends a word even with no space after it.
export type LineWord = { text: string; at: number }

const WORD = /[\p{L}\p{M}\p{N}\u200c\u200d]+(?:-[\p{L}\p{M}\p{N}\u200c\u200d]+)*/gu

export const splitWords = (line: string): LineWord[] => [...line.matchAll(WORD)].map((m) => ({ text: m[0], at: m.index }))
