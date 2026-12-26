// When a kept word comes back, in plain words. One whole sentence for each case.
import { say } from './words'
import { daysUntil, type Schedule } from './words-due'

const ITS: Record<number, string> = { 1: 'It comes back tomorrow.', 2: 'It comes back in two days.', 3: 'It comes back in three days.', 7: 'It comes back in a week.', 21: 'It comes back in three weeks.' }
const NEXT: Record<number, string> = { 1: 'The next one comes back tomorrow.', 2: 'The next one comes back in two days.', 3: 'The next one comes back in three days.', 7: 'The next one comes back in a week.', 21: 'The next one comes back in three weeks.' }

export function whenBack(word: Schedule, now: number): string {
  const days = daysUntil(word, now)
  if (days === undefined) return say('It rests now.')
  if (days <= 0) return say('It is waiting for you now.')
  return say(ITS[days] ?? 'It comes back in {n} days.', { n: days })
}

/** The same for the soonest of several, said when nothing is waiting. Nothing when they are all resting. */
export function whenNext(words: Schedule[], now: number): string | undefined {
  const ahead = words.map((w) => daysUntil(w, now)).filter((d): d is number => d !== undefined && d > 0)
  if (!ahead.length) return undefined
  const days = Math.min(...ahead)
  return say(NEXT[days] ?? 'The next one comes back in {n} days.', { n: days })
}
