// Where each book hangs, and the shape of the thread that holds them all.
// `offset` is how many books away from the middle one a book is: 0 faces you, -1 is just to the left.
export type Room = {
  width: number
  height: number
  book: number // width of one book
  wide: boolean // desktop: the words take the left side, so the middle book hangs right of centre
  column: number // right edge of the words on desktop, 0 on a phone
  margin: number // where the thread runs up the left margin on desktop
}
export type Hang = { x: number; y: number; turn: number; scale: number; opacity: number }

const between = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v))

export const focusX = (room: Room) => (room.wide ? room.column + (room.width - room.column) * 0.47 : room.width / 2)
export const strandY = (room: Room) => (room.wide ? 100 : 26)

export function hangAt(offset: number, room: Room): Hang {
  const away = Math.abs(offset)
  const side = Math.sign(offset)
  const near = between(away, 0, 1)
  const beyond = Math.max(away - 1, 0)
  // On desktop, books already passed close up like spines on a shelf, and books to come fan out.
  const [first, rest] = !room.wide ? [0.8, 0.44] : side < 0 ? [0.8, 0.34] : [0.9, 0.52]
  const x = focusX(room) + side * room.book * (near * first + beyond * rest)
  const clear = room.wide ? between((x + room.book * 0.5 - room.column) / 40, 0, 1) : 1 // gone once it is behind the edge of the window
  return {
    x,
    y: strandY(room) + 30 * (1 - near * near) - beyond * 7,
    turn: -side * near * 58,
    scale: 1 - near * 0.17 - beyond * 0.035,
    opacity: clear,
  }
}

type Point = { x: number; y: number }

// The thread goes through every hanging point and sags a little between them.
// On desktop it starts at the foot of the left margin, runs up past the kinds, and turns into the room.
export function threadPath(points: Point[], room: Room): string {
  const y = strandY(room)
  const start = room.wide ? { x: room.margin + 46, y: y - 22 } : { x: -40, y: y - 6 }
  const lead = room.wide ? `M${room.margin},${room.height + 10} L${room.margin},${y + 24} Q${room.margin},${y - 22} ${start.x},${start.y}` : `M${start.x},${start.y}`
  const end = { x: room.width + 60, y: y - 14 }
  let path = lead
  let last = start
  for (const p of [...points, end]) {
    const sag = between((p.x - last.x) * 0.13, 0, 34)
    path += ` Q${((last.x + p.x) / 2).toFixed(1)},${((last.y + p.y) / 2 + sag).toFixed(1)} ${p.x.toFixed(1)},${p.y.toFixed(1)}`
    last = p
  }
  return path
}

// The first opening: seconds since it began, in; how far down one book has dropped, out (0 above the room, 1 hanging, a little past 1 as it bounces).
export function dropped(seconds: number, order: number): number {
  const t = seconds - 0.55 - order * 0.11
  return t <= 0 ? 0 : 1 - Math.exp(-6.5 * t) * Math.cos(8.5 * t)
}
