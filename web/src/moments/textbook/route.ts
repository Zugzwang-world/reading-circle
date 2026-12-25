// Where a thread runs between two labels. Everything is in the scene's own units: 400 wide, 500 tall.
export const WIDE = 400
export const TALL = 500
export type Point = { x: number; y: number }
export type Box = Point & { w: number; h: number } // x, y is the middle

// Walk from the middle of a box towards a point and stop just outside its edge.
function leave(box: Box, towards: Point, gap: number): Point {
  const dx = towards.x - box.x, dy = towards.y - box.y
  const long = Math.hypot(dx, dy) || 1
  const reach = Math.min(box.w / 2 / Math.abs(dx || 0.001), box.h / 2 / Math.abs(dy || 0.001))
  const t = reach + gap / long
  return { x: box.x + dx * t, y: box.y + dy * t }
}

export type Route = { d: string; start: Point; end: Point; angle: number; at: (t: number) => Point }

// bend pushes the middle of the thread sideways, as a share of its length: 0 is straight.
export function routeBetween(from: Box, to: Box, bend = 0): Route {
  const dx = to.x - from.x, dy = to.y - from.y
  const pull = { x: (from.x + to.x) / 2 - dy * bend, y: (from.y + to.y) / 2 + dx * bend }
  const start = leave(from, pull, 3)
  const end = leave(to, pull, 9)
  const at = (t: number) => ({
    x: (1 - t) ** 2 * start.x + 2 * (1 - t) * t * pull.x + t ** 2 * end.x,
    y: (1 - t) ** 2 * start.y + 2 * (1 - t) * t * pull.y + t ** 2 * end.y,
  })
  const n = (v: number) => v.toFixed(1)
  return {
    d: `M${n(start.x)} ${n(start.y)} Q${n(pull.x)} ${n(pull.y)} ${n(end.x)} ${n(end.y)}`,
    start, end, at, angle: (Math.atan2(end.y - pull.y, end.x - pull.x) * 180) / Math.PI,
  }
}

// A thread held at one end: it sags a little, less when it is pulled tight.
export function heldThread(from: Point, to: Point): string {
  const sag = Math.max(6, 46 - Math.hypot(to.x - from.x, to.y - from.y) * 0.16)
  return `M${from.x} ${from.y} Q${(from.x + to.x) / 2} ${(from.y + to.y) / 2 + sag} ${to.x} ${to.y}`
}
