// Cuts the verse into rows of type. A phrase never shares a row with another phrase, so each one can change size alone.
export type Row = { phrase: number; text: string }

// Vowel signs in Indian scripts sit on a letter and take almost no room of their own, so they are not counted.
const letters = (text: string) => text.replace(/\p{M}/gu, '').length

function fill(words: string[], limit: number): string[] {
  const rows: string[] = []
  for (const word of words) {
    const last = rows[rows.length - 1]
    if (last !== undefined && letters(`${last} ${word}`) <= limit) rows[rows.length - 1] = `${last} ${word}`
    else rows.push(word)
  }
  return rows
}

// Long phrases take two or three rows of nearly equal length, with no single word left hanging.
function cut(text: string, limit: number): string[] {
  const words = text.trim().split(/\s+/)
  const wanted = Math.ceil(letters(text) / limit)
  let tryLimit = Math.ceil(letters(text) / wanted)
  while (fill(words, tryLimit).length > wanted) tryLimit++
  return fill(words, tryLimit)
}

const rowsAt = (phrases: { text: string }[], limit: number): Row[] =>
  phrases.flatMap((p, phrase) => cut(p.text, limit).map((text) => ({ phrase, text })))

// Short rows make a tall verse, long rows a small one. Try each length and keep the one with the largest type,
// counting a letter as a little over half its height, which leaves room for the heavy, wide words.
export function rowsFor(phrases: { text: string }[], width: number, height: number, leading: number): Row[] {
  let best = rowsAt(phrases, 18)
  let bestSize = 0
  for (let limit = 12; limit <= 34; limit++) {
    const rows = rowsAt(phrases, limit)
    const longest = Math.max(...rows.map((r) => letters(r.text)))
    const size = Math.min(height / (rows.length * leading), width / (longest * 0.55))
    if (size > bestSize) { best = rows; bestSize = size }
  }
  return best
}
