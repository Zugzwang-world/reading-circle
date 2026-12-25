// When each part of a replay happens, in seconds. A station holds the thread for as long as the call really took,
// up to a limit, so a slow answer looks slow and a quick one looks quick.
import type { TraceStep } from '../../engine/api-types'

export type Beat = { from: number; to: number }
export type StepBeats = { travel: Beat; work: Beat }
export type Timeline = { steps: StepBeats[]; last: Beat; total: number }

const START = 0.35
const TRAVEL = 0.75
const longest = 2.6

export function timeline(steps: TraceStep[]): Timeline {
  let at = START
  const beats = steps.map((step) => {
    const travel = { from: at, to: at + TRAVEL }
    const hold = step.cached ? 0.6 : Math.min(longest, Math.max(0.8, step.ms / 1000))
    const work = { from: travel.to, to: travel.to + hold }
    at = work.to + 0.35 // a breath, so the result can be read before the thread moves on
    return { travel, work }
  })
  const last = { from: at, to: at + TRAVEL }
  return { steps: beats, last, total: last.to + 0.6 }
}

// How far through a beat the clock is, 0 to 1.
export const through = (clock: number, { from, to }: Beat) => Math.min(1, Math.max(0, (clock - from) / (to - from)))
export const easeInOut = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2)
