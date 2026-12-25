// The shape of the thread: down the margin with a slight sway, then a tail that leaves the margin,
// makes a loop and ends on the button. Heights are in the sheet's own pixels.
import type { Places } from './usePlaces'

export type Point = { x: number; y: number; at: number } // at: how much thread it takes to get here
export type Shape = { points: Point[]; length: number }

const mix = (a: number, b: number, t: number) => a + (b - a) * t
type XY = { x: number; y: number }

// A thread is never ruler straight.
export const swayX = (textLeft: number, y: number) => textLeft * 0.34 + 2.4 * Math.sin(y / 83) + 1.1 * Math.sin(y / 31)
// Where the margin part ends, just under the last line.
export const footOf = (places: Places) => Math.max(0, ...Object.values(places.lines).map((l) => l.last)) + 12

function curve(a: XY, b: XY, c: XY, d: XY, steps = 28): XY[] {
  return Array.from({ length: steps }, (_, i) => {
    const t = (i + 1) / steps
    const u = 1 - t
    const at = (k: 'x' | 'y') => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]
    return { x: at('x'), y: at('y') }
  })
}

// low: how far below its place the button still hangs, before the thread has pulled it up.
export function tailShape(places: Places, low = 0): Shape {
  const from = { x: swayX(places.textLeft, footOf(places)), y: footOf(places) }
  const path: XY[] = [from]
  if (places.loop) {
    const { x: cx, y: cy, end } = places.loop
    const [rx, ry] = [25, 30]
    const knot = { x: cx, y: cy + ry } // where the loop crosses itself
    path.push(...curve(from, { x: from.x, y: mix(from.y, knot.y, 0.9) }, { x: mix(from.x, cx, 0.45), y: knot.y + 22 }, knot))
    for (let i = 1; i <= 40; i++) {
      const angle = Math.PI / 2 - (i / 40) * Math.PI * 2
      path.push({ x: cx + rx * Math.cos(angle), y: cy + ry * Math.sin(angle) })
    }
    path.push(...curve(knot, { x: cx + 34, y: knot.y - 4 }, { x: cx + 44, y: knot.y + 4 }, { x: cx + 44, y: end - 10 + low })) // the bead rests on top of the button
  }
  let used = 0
  const points = path.map((p, i) => {
    if (i) used += Math.hypot(p.x - path[i - 1].x, p.y - path[i - 1].y)
    return { ...p, at: used }
  })
  return { points, length: used }
}

// The point after a given length of thread.
export function pointAt(shape: Shape, at: number): XY {
  const { points } = shape
  let low = 0
  let high = points.length - 1
  while (low < high) {
    const middle = (low + high) >> 1
    if (points[middle].at < at) low = middle + 1
    else high = middle
  }
  const b = points[low]
  const a = points[Math.max(0, low - 1)]
  const t = b.at === a.at ? 1 : Math.min(1, Math.max(0, (at - a.at) / (b.at - a.at)))
  return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) }
}

// A pluck pushes the thread sideways most at its middle and not at all a hand's width away.
export const pluckPush = (y: number, middle: number, push: number) => {
  const away = Math.abs(y - middle) / 120
  return away >= 1 ? 0 : push * Math.cos((away * Math.PI) / 2) ** 2
}

export const through = (points: XY[]) => points.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('')

// The margin part between two heights, pushed sideways by whatever is moving it.
export function stretch(textLeft: number, from: number, to: number, push: (y: number) => number = () => 0): XY[] {
  const points: XY[] = []
  for (let y = from; y < to; y += 6) points.push({ x: swayX(textLeft, y) + push(y), y })
  points.push({ x: swayX(textLeft, to) + push(to), y: to })
  return points
}
