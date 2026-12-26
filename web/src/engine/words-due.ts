// When a kept word comes back to be asked about: the next calendar day on this device, then 3, 7 and 21 days after
// each day they had it, and after the last it rests. Plain functions over a word's step and day, with the clock handed in.

export type Schedule = {
  at: number // when it was kept
  step?: number // how many times running they have had it
  day?: number // the calendar day they last answered, as a day number. Neither is there until they have.
}

export const GAPS = [1, 3, 7, 21] // days to wait at each step

/** The number of a calendar day on this device, so two moments either side of midnight are one day apart. */
export function dayNumber(at: number): number {
  const d = new Date(at)
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000
}

export const rests = (word: Schedule) => (word.step ?? 0) >= GAPS.length

/** Days until it is asked: 0 or less when it is waiting now, undefined when it rests. */
export function daysUntil(word: Schedule, now: number): number | undefined {
  if (rests(word)) return undefined
  return (word.day ?? dayNumber(word.at)) + GAPS[word.step ?? 0] - dayNumber(now)
}

/** The words waiting today, the one that has waited longest first. */
export function dueWords<W extends Schedule>(words: W[], now: number): W[] {
  return words
    .map((word) => ({ word, days: daysUntil(word, now) }))
    .filter((w): w is { word: W; days: number } => w.days !== undefined && w.days <= 0)
    .sort((a, b) => a.days - b.days || a.word.at - b.word.at)
    .map((w) => w.word)
}

export const afterHad = (word: Schedule, now: number) => ({ step: (word.step ?? 0) + 1, day: dayNumber(now) })
export const afterNotYet = (now: number) => ({ step: 0, day: dayNumber(now) })
// A resting word they asked for is waiting at once, at its last step: if they have it, it rests again.
export const askAgain = (now: number) => ({ step: GAPS.length - 1, day: dayNumber(now) - GAPS[GAPS.length - 1] })
