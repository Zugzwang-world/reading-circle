// The thread goes round a line the reader has touched. It runs in the gaps between the rows, never through the words.
import { useLayoutEffect, useState, type RefObject } from 'react'
import { motion } from 'motion/react'
import type { Places } from './usePlaces'
import { swayX } from './threadShape'

type Row = { left: number; right: number; top: number; bottom: number }

function rowsOf(el: Element, box: DOMRect): Row[] {
  const rows: Row[] = []
  for (const r of el.getClientRects()) {
    const row = { left: r.left - box.left, right: r.right - box.left, top: r.top - box.top, bottom: r.bottom - box.top }
    const last = rows[rows.length - 1]
    if (last && Math.abs(last.top - row.top) < 8) { last.right = Math.max(last.right, row.right); last.left = Math.min(last.left, row.left) }
    else rows.push(row)
  }
  return rows
}

type XY = [x: number, y: number]

// Out from the margin, once round the line, and back to where it came in.
function roundPath(rows: Row[], textLeft: number, from: { x: number; y: number }) {
  const a = rows[0]
  const z = rows[rows.length - 1]
  const many = rows.length > 1
  const edge = textLeft - 6
  const start = Math.max(edge, a.left - 4)
  const right = Math.max(...rows.slice(0, many ? -1 : 1).map((r) => r.right)) + 4
  const end = z.right + 4
  const top = a.top - 1
  const bottom = z.bottom + 1
  const between = (above: Row, below: Row) => (above.bottom + below.top) / 2

  let d = `M${from.x} ${from.y}`
  let round: XY[] // the corners, clockwise
  let gate: XY // where the thread comes in and leaves
  if (many) {
    const upper = between(a, rows[1])
    const lower = between(rows[rows.length - 2], z)
    const indented = start > edge + 4
    round = [
      ...(indented ? [[edge, upper], [start, upper], [start, top]] : [[edge, top]]) as XY[],
      [right, top], ...(Math.abs(end - right) > 4 ? [[right, lower], [end, lower]] : []) as XY[], [end, bottom], [edge, bottom],
    ]
    gate = [edge, (round[0][1] + bottom) / 2]
    d += `Q${edge - 9} ${from.y} ${gate[0]} ${gate[1]}`
  } else if (start <= edge + 4) {
    round = [[edge, top], [end, top], [end, bottom], [edge, bottom]]
    gate = [edge, (top + bottom) / 2]
    d += `L${gate[0]} ${gate[1]}`
  } else {
    // It starts in the middle of a row, so the thread comes along under the words before it.
    round = [[start, top], [end, top], [end, bottom]]
    gate = [start, bottom]
    d += `Q${from.x + 5} ${bottom} ${edge + 6} ${bottom}L${gate[0]} ${gate[1]}`
  }
  round.forEach((c, i) => {
    const was = round[i - 1] ?? gate
    const next = round[i + 1] ?? gate
    const towards = (p: XY): XY => {
      const run = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1
      const r = Math.min(7, run / 2)
      return [c[0] + ((p[0] - c[0]) / run) * r, c[1] + ((p[1] - c[1]) / run) * r]
    }
    d += `L${towards(was)}Q${c} ${towards(next)}`
  })
  return `${d}L${gate}`
}

export function LineLoop({ sheet, places, lineId, still }: { sheet: RefObject<HTMLElement | null>; places: Places; lineId: string; still: boolean }) {
  const [loop, setLoop] = useState<{ d: string; top: number; height: number } | null>(null)
  useLayoutEffect(() => {
    const el = sheet.current?.querySelector(`[data-line="${lineId}"]`)
    const y = places.lines[lineId]?.first
    if (!el || y === undefined) return
    const rows = rowsOf(el, sheet.current!.getBoundingClientRect())
    const top = rows[0].top - 12
    setLoop({ d: roundPath(rows, places.textLeft, { x: swayX(places.textLeft, y), y }), top, height: rows[rows.length - 1].bottom + 12 - top })
  }, [sheet, places, lineId])
  if (!loop) return null
  const pull = still ? { duration: 0 } : { duration: 0.42, ease: [0.3, 0.1, 0.2, 1] as const }
  return (
    <motion.svg className="read-loop" width={places.width} height={loop.height} viewBox={`0 ${loop.top} ${places.width} ${loop.height}`} style={{ top: loop.top }} aria-hidden="true" exit={{ opacity: 0, transition: { duration: 0.12 } }}>
      <motion.path d={loop.d} initial={{ pathLength: still ? 1 : 0.06 }} animate={{ pathLength: 1 }} transition={pull} />
    </motion.svg>
  )
}
