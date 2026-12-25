// The one big movement: a string is pulled, the lamp behind the cloth swings, and every shadow leans the other way.
// Each part gets the same dying swing at its own size, so they move as one thing. Only transforms and opacity change.
const LONG = 2600
const steps = Array.from({ length: 27 }, (_, i) => i / 26)
const swingAt = (t: number) => Math.sin(t * Math.PI * 5) * Math.exp(-3.4 * t) * (1 - t)

function sway(el: Element | null, frame: (s: number) => string) {
  el?.animate(steps.map((t) => ({ transform: frame(swingAt(t)) })), { duration: LONG, easing: 'linear' })
}

export function swingTheLamp(cloth: HTMLElement) {
  sway(cloth.querySelector('.novel-lamp'), (s) => `translateX(${(s * 17).toFixed(2)}%) rotate(${(s * -7).toFixed(2)}deg)`)
  for (const [sheet, lean] of [['back', 2.2], ['middle', 4.4], ['front', 8]] as const)
    cloth.querySelectorAll(`[data-sheet="${sheet}"]`).forEach((el) => sway(el, (s) => `skewX(${(s * lean).toFixed(2)}deg)`))
  sway(cloth.querySelector('.novel-sway'), (s) => `skewX(${(s * 6).toFixed(2)}deg)`)
  // The cloth takes one breath: out as the light flares, and slowly back.
  cloth.querySelector('.novel-breath')?.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.045)', offset: 0.22, easing: 'cubic-bezier(.65, 0, .35, 1)' }, { transform: 'scale(1)' }],
    { duration: LONG * 0.8, easing: 'cubic-bezier(.16, 1, .3, 1)' })
  cloth.querySelector('.novel-flare')?.animate([{ opacity: 0 }, { opacity: 0.85, offset: 0.12 }, { opacity: 0 }], { duration: LONG * 0.7, easing: 'ease-out' })
}
