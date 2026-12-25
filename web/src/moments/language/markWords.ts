// Cuts a line at its key words, so each one can be tapped where it stands.
import type { GlossReply } from '../../engine/api-types'

export type KeyWord = GlossReply['words'][number]
export type Piece = { text: string; word?: KeyWord }

export function markWords(line: string, words: KeyWord[]): { pieces: Piece[]; missing: KeyWord[] } {
  const found = words
    .map((word) => ({ word, at: line.indexOf(word.word) }))
    .filter((f) => f.at >= 0)
    .sort((a, b) => a.at - b.at || b.word.word.length - a.word.word.length)
  const pieces: Piece[] = []
  const used = new Set<KeyWord>()
  let done = 0
  for (const { word, at } of found) {
    if (at < done) continue // it stands inside a longer key word
    if (at > done) pieces.push({ text: line.slice(done, at) })
    pieces.push({ text: word.word, word })
    used.add(word)
    done = at + word.word.length
  }
  if (done < line.length) pieces.push({ text: line.slice(done) })
  return { pieces, missing: words.filter((w) => !used.has(w)) }
}
