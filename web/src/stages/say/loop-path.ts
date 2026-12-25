// The shape of the thread that leaves the answer, runs to the line and goes once around it.
export type Point = { x: number; y: number }
export type Box = { x: number; y: number; w: number; h: number }

// Where the thread meets itself and is tied: near the top left corner of the line.
export const knotAt = (line: Box, room: number): Point => ({ x: line.x - room + 26, y: line.y - room })

// room: space between the line and the thread. sag: how far the thread droops under the line when it is loose.
export function loopPath(from: Point, line: Box, room: number, sag: number): string {
  const left = line.x - room, right = line.x + line.w + room
  const top = line.y - room, bottom = line.y + line.h + room
  const r = Math.min(20, (bottom - top) / 2)
  const knot = knotAt(line, room)
  const drop = Math.max(30, (knot.y - from.y) * 0.5)
  const across = knot.x - from.x
  const middle = (left + right) / 2
  return [
    `M${from.x} ${from.y}`,
    // Beside each other (a wide screen) the thread hangs between them; above each other it runs down the margin.
    across > 60
      ? `C${from.x + across * 0.45} ${from.y + Math.min(70, across * 0.35)} ${knot.x - across * 0.32} ${knot.y - Math.min(90, across * 0.45)} ${knot.x} ${knot.y}`
      : `C${from.x} ${from.y + drop} ${knot.x} ${knot.y - drop} ${knot.x} ${knot.y}`,
    // Hand-laid, not ruled: each side bows a little and no two corners are the same.
    `Q${middle - 20} ${top - 5} ${right - r * 1.4} ${top + 1}`,
    `Q${right + 2} ${top} ${right - 1} ${top + r * 1.2}`,
    `Q${right + 4} ${(top + bottom) / 2} ${right} ${bottom - r}`,
    `Q${right - 1} ${bottom + 2} ${right - r * 1.3} ${bottom + sag * 0.3}`,
    `Q${middle} ${bottom + 5 + sag * 2} ${left + r} ${bottom + 1 + sag * 0.3}`,
    `Q${left - 1} ${bottom} ${left + 1} ${bottom - r * 1.3}`,
    `Q${left - 4} ${(top + bottom) / 2} ${left} ${top + r * 1.1}`,
    `Q${left + 1} ${top + 1} ${knot.x} ${knot.y}`,
    // the short loose end
    `q16 ${-4 - sag * 0.2} 24 ${-15 + sag * 0.5}`,
  ].join('')
}
