// How a thread feels in the hand.
/** Follows the finger exactly at first, then resists more the further it goes. Never more than `most`. */
export const stretch = (d: number, most: number) => Math.sign(d) * most * (1 - Math.exp(-Math.abs(d) / most))

/** Slack taken up by a pull, 0 to 1 for both. It sticks, then gives, then goes hard just before it is straight. */
export function give(u: number): number {
  const p = Math.min(1, Math.max(0, u))
  if (p < 0.16) return (p / 0.16) * 0.05
  if (p < 0.8) return 0.05 + 0.85 * ((p - 0.16) / 0.64) ** 1.15
  return 0.9 + 0.1 * ((p - 0.8) / 0.2) ** 0.7
}

/** A short buzz, on phones that have one, once the page has been touched. */
export function buzz(pattern: number | number[]) {
  try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(pattern) } catch { /* no motor */ }
}
