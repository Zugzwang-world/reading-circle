// A reading of the verse as numbers: one per phrase, 0 (stepped back) to 1 (leaned on). 0.5 everywhere is the even verse.
import type { View } from '../../engine/types'

export type Reading = number[]
export const EVEN = 0.5
export const LEANED = 0.6 // from here up we say a reader leaned on the phrase

export const evenReading = (count: number): Reading => Array(count).fill(EVEN)

// Prism gives each phrase its own weight, 0 to 1. The heaviest phrase is drawn at full weight and the others keep their
// share of it. When every weight is small, the words were about something else, and the verse stays even.
export function readingFromWeights(weights: Record<string, number>, phraseIds: string[]): Reading {
  const values = phraseIds.map((id) => weights[id] ?? 0)
  const high = Math.max(...values)
  const low = Math.min(...values)
  if (high < 0.3 || high - low < 0.05) return evenReading(phraseIds.length)
  return values.map((v) => v / high)
}

export function readingFromView(view: View, phraseIds: string[]): Reading {
  if (!view.leansOn?.length) return evenReading(phraseIds.length)
  return phraseIds.map((id) => (view.leansOn!.includes(id) ? 1 : 0))
}

// Between two readers on the line, the verse is part one shape and part the other.
export function between(readings: Reading[], at: number): Reading {
  const from = Math.max(0, Math.min(readings.length - 1, Math.floor(at)))
  const to = Math.min(readings.length - 1, from + 1)
  const part = Math.max(0, Math.min(1, at - from))
  return readings[from].map((v, i) => v + (readings[to][i] - v) * part)
}

const isEven = (r: Reading) => r.every((v) => v === EVEN)

// How many readers lean on each phrase. The last reading is always the person holding the phone.
export function compareReadings(readings: Reading[]) {
  const clear = readings.filter((r) => !isEven(r))
  const counts = (readings[0] ?? []).map((_, i) => clear.filter((r) => r[i] >= LEANED).length)
  const most = Math.max(0, ...counts)
  const mine = readings[readings.length - 1]
  const mineIsClear = !isEven(mine)
  return {
    counts,
    most,
    readers: clear.length,
    together: most ? counts.map((c) => c / most) : counts.map(() => EVEN),
    onlyMine: counts.map((c, i) => mineIsClear && c === 1 && mine[i] >= LEANED),
    mineIsClear,
  }
}

export const leanedPhrases = (reading: Reading, texts: string[]) =>
  isEven(reading) ? [] : texts.filter((_, i) => reading[i] >= LEANED)
