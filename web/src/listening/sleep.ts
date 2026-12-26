// The sleep timer: after some minutes, or at the end of this section. The voice grows quiet, and stops after the line it is on.
export type Sleep = { kind: 'off' } | { kind: 'section' } | { kind: 'minutes'; minutes: number; until: number }
export type SleepChoice = 'off' | 'section' | 10 | 20 | 30
export const choices: SleepChoice[] = ['off', 10, 20, 30, 'section']

export const awake: Sleep = { kind: 'off' }
export const sleepFor = (choice: SleepChoice): Sleep =>
  choice === 'off' ? awake : choice === 'section' ? { kind: 'section' } : { kind: 'minutes', minutes: choice, until: Date.now() + choice * 60_000 }
export const choiceOf = (sleep: Sleep): SleepChoice => (sleep.kind === 'minutes' ? (sleep.minutes as SleepChoice) : sleep.kind)
export const due = (sleep: Sleep) => sleep.kind === 'minutes' && Date.now() >= sleep.until
export const minutesLeft = (sleep: Sleep) => (sleep.kind === 'minutes' ? Math.max(1, Math.ceil((sleep.until - Date.now()) / 60_000)) : 0)

const FADE = 4 // seconds
const QUIETEST = 0.15 // the last words of the line can still be heard

/** How loud the player should be now. An iPhone keeps its own volume and ignores this, so there the voice only stops. */
export function loudness(sleep: Sleep, lastLine: boolean, secondsLeft: number) {
  const gone = sleep.kind === 'minutes' ? (Date.now() - sleep.until) / 1000 : sleep.kind === 'section' && lastLine ? FADE - secondsLeft : 0
  return Math.max(QUIETEST, Math.min(1, 1 - gone / FADE))
}
