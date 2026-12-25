// The line the thread takes between two stations, drawn as a curve that hangs a little, the way loose thread does.
export type Point = { x: number; y: number }

export function threadBetween(a: Point, b: Point, across: boolean): string {
  if (across) {
    // Side by side: the thread sags under its own weight between two hoops.
    const sag = Math.min(70, Math.abs(b.x - a.x) * 0.22)
    const third = (b.x - a.x) / 3
    return `M${a.x} ${a.y} C${a.x + third} ${a.y + sag} ${b.x - third} ${b.y + sag} ${b.x} ${b.y}`
  }
  // One under the other: it swings out to the side and comes back.
  const half = (b.y - a.y) / 2
  const swing = Math.min(26, Math.abs(half) * 0.4) * (b.x >= a.x ? -1 : 1)
  return `M${a.x} ${a.y} C${a.x + swing} ${a.y + half} ${b.x - swing} ${b.y - half} ${b.x} ${b.y}`
}

// A path that is never put on the page, used only to ask "where is the thread after this much of its length?"
export function measure(d: string) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', d)
  const length = path.getTotalLength()
  return (part: number): Point => {
    const { x, y } = path.getPointAtLength(length * part)
    return { x, y }
  }
}
