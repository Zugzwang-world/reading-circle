// The shape of the thread in the margin, as a list of points with the length of thread used to reach each one.
// Keeping the length lets the bead travel along the thread, round the loop at the end, at an even pace.
import type { Places } from './usePlaces'

export type Point = { x: number; y: number; at: number } // at: how much thread it takes to get here
export type Shape = { points: Point[]; length: number; lastLineY: number }

const mix = (a: number, b: number, t: number) => a + (b - a) * t
type XY = { x: number; y: number }

function curve(a: XY, b: XY, c: XY, d: XY, steps = 28): XY[] {
  return Array.from({ length: steps }, (_, i) => {
    const t = (i + 1) / steps
    const u = 1 - t
    const at = (k: 'x' | 'y') => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]
    return { x: at('x'), y: at('y') }
  })
}

export function threadShape(places: Places): Shape {
  const x = places.textLeft * 0.34
  const lastLineY = Math.max(0, ...Object.values(places.lines).map((l) => l.last))
  const path: XY[] = []
  // Down the margin with a slight sway, because a thread is never ruler straight.
  for (let y = 0; y <= lastLineY + 12; y += 6) path.push({ x: x + 2.4 * Math.sin(y / 83) + 1.1 * Math.sin(y / 31), y })

  if (places.loop) {
    const { x: cx, y: cy, end } = places.loop
    const [rx, ry] = [25, 30]
    const from = path[path.length - 1]
    const knot = { x: cx, y: cy + ry } // where the loop crosses itself
    path.push(...curve(from, { x: from.x, y: mix(from.y, knot.y, 0.9) }, { x: mix(from.x, cx, 0.45), y: knot.y + 22 }, knot))
    for (let i = 1; i <= 40; i++) {
      const angle = Math.PI / 2 - (i / 40) * Math.PI * 2
      path.push({ x: cx + rx * Math.cos(angle), y: cy + ry * Math.sin(angle) })
    }
    path.push(...curve(knot, { x: cx + 34, y: knot.y - 4 }, { x: cx + 44, y: knot.y + 4 }, { x: cx + 44, y: end - 10 })) // the bead rests on top of the button
  }

  let used = 0
  const points = path.map((p, i) => {
    if (i) used += Math.hypot(p.x - path[i - 1].x, p.y - path[i - 1].y)
    return { ...p, at: used }
  })
  return { points, length: used || 1, lastLineY }
}

// How much thread it takes to reach a height in the margin.
export function lengthAtY(shape: Shape, y: number): number {
  const found = shape.points.find((p) => p.y >= y)
  return found ? found.at : shape.length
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

export const drawPath = (shape: Shape, middle: number, push: number) =>
  shape.points.map((p, i) => `${i ? 'L' : 'M'}${(p.x + pluckPush(p.y, middle, push)).toFixed(1)} ${p.y.toFixed(1)}`).join('')
