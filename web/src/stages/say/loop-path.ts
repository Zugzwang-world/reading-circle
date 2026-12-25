// The shapes the thread makes while it checks an answer: the knot being tied, the way up through the lines, the loop round one.
import { smooth } from './rope'

export type Point = { x: number; y: number }
export type Box = { x: number; y: number; w: number; h: number }

// Where the loop starts and closes: near the top left corner of the line.
export const knotAt = (line: Box, room: number): Point => ({ x: line.x - room + 26, y: line.y - room })

// room: space between the line and the thread. sag: how far the thread droops under the line when it is loose.
export function loopPath(line: Box, room: number, sag: number): string {
  const left = line.x - room, right = line.x + line.w + room
  const top = line.y - room, bottom = line.y + line.h + room
  const r = Math.min(20, (bottom - top) / 2)
  const knot = knotAt(line, room)
  const middle = (left + right) / 2
  return [
    `M${knot.x} ${knot.y}`,
    // Hand-laid, not ruled: each side bows a little and no two corners are the same.
    `Q${middle - 20} ${top - 5} ${right - r * 1.4} ${top + 1}`,
    `Q${right + 2} ${top} ${right - 1} ${top + r * 1.2}`,
    `Q${right + 4} ${(top + bottom) / 2} ${right} ${bottom - r}`,
    `Q${right - 1} ${bottom + 2} ${right - r * 1.3} ${bottom + sag * 0.3}`,
    `Q${middle} ${bottom + 5 + sag * 2} ${left + r} ${bottom + 1 + sag * 0.3}`,
    `Q${left - 1} ${bottom} ${left + 1} ${bottom - r * 1.3}`,
    `Q${left - 4} ${(top + bottom) / 2} ${left} ${top + r * 1.1}`,
    `Q${left + 1} ${top + 1} ${knot.x} ${knot.y}`,
  ].join('')
}

/** Where things are on the screen, measured from the corner of the stage. */
export type Places = {
  y: number // the height at which the thread runs under the answer
  knot: number // where on it the answer is tied
  edge: number // the side of the screen it comes in from
  margin: number // the gutter beside the page that it climbs
}

/** Under the answer, with the loop of a knot hanging in it. Tied when size reaches 0. */
export function tying(p: Places, size: number, sag: number): Point[] {
  const d = Math.sign(p.margin - p.edge), x = p.knot, y = p.y, R = size
  const end = { x: p.margin, y }
  if (R < 1) return [{ x: p.edge, y }, end]
  const loop = [[-3, 0], [-1.3, 2], [0.1, R * 0.12], [0.86, R * 0.66], [0.52, R * 1.72], [0, R * 2], [-0.52, R * 1.72], [-0.86, R * 0.66], [-0.1, R * 0.12], [1.3, 2], [3, 0]]
  return smooth([{ x: p.edge, y }, ...loop.map(([along, down]) => ({ x: x + d * R * along, y: y + down + sag })), end])
}

/** From the answer round the corner and along the margin to a height on the page. The very end turns its head to the lines. */
export function climb(p: Places, to: number, head = 9): Point[] {
  const d = Math.sign(p.margin - p.edge), up = Math.sign(to - p.y) || -1
  const r = Math.min(20, Math.abs(to - p.y) / 2)
  const corner = [0.25, 0.5, 0.75].map((t) => ({ x: p.margin - d * r * (1 - t) ** 2, y: p.y + up * r * t * t }))
  return [{ x: p.knot, y: p.y }, { x: p.margin - d * r, y: p.y }, ...corner, { x: p.margin, y: p.y + up * r }, { x: p.margin, y: to - up * Math.min(r, 7) }, { x: p.margin + head * 0.4, y: to - up }, { x: p.margin + head, y: to }]
}

/** The same way up, and then on to the top corner of the line, where the loop begins. */
export function climbToLoop(p: Places, line: Box, room: number): Point[] {
  const knot = knotAt(line, room), way = climb(p, knot.y, 0).slice(0, -3)
  const from = way[way.length - 1], up = Math.sign(knot.y - p.y) || -1
  // Coming from above, it still goes over the corner from the outside.
  const turn = { x: p.margin, y: up < 0 ? knot.y + 18 : knot.y - 14 }
  return [...way, ...(Math.abs(from.y - turn.y) > 1 ? [turn] : []), ...[0.25, 0.5, 0.75, 1].map((t) => ({ x: p.margin + (knot.x - p.margin) * t * t, y: turn.y + (knot.y - turn.y) * (1 - (1 - t) ** 2) }))]
}
