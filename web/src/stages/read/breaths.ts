// Some of these books have paragraphs that fill three screens of a phone. They are the author's and stay whole, but the
// page opens a small gap in them, after a line's end, about every screenful. A real new paragraph has the larger gap.
import type { Line } from '../../engine/types'

const WALL = 900 // letters: a shorter paragraph is left alone
const BREATH = 480
const LEAST = 220 // what is left after the last gap

export function breaths(lines: Line[]): Line[][] {
  const letters = lines.reduce((n, l) => n + l.text.length, 0)
  if (letters < WALL) return [lines]
  const parts: Line[][] = [[]]
  let here = 0, left = letters
  for (const line of lines) {
    if (here >= BREATH && left >= LEAST) { parts.push([]); here = 0 }
    parts[parts.length - 1].push(line)
    here += line.text.length
    left -= line.text.length
  }
  return parts
}
