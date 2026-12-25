// One thread laced between the reader's side and the book's side, pulled across once for every turn of the talk.
import { useEffect } from 'react'
import { animate, useMotionValue, useReducedMotion } from 'motion/react'
import { Knot, ThreadPath } from '../../thread'
import type { Places } from './useKnots'

type Point = { x: number; y: number }
const GAP = 78 // the space the page leaves for a crossing

function between(p: Point, q: Point): string {
  const dx = q.x - p.x, dy = q.y - p.y
  // Side by side: the thread hangs between the two.
  if (Math.abs(dy) < 60) return `M${p.x} ${p.y}C${p.x + dx * 0.3} ${p.y + 34} ${p.x + dx * 0.7} ${q.y + 34} ${q.x} ${q.y}`
  // On the same side: it bows a little on its way down.
  if (Math.abs(dx) < 40) return `M${p.x} ${p.y}C${p.x + 9} ${p.y + dy * 0.33} ${q.x - 9} ${p.y + dy * 0.67} ${q.x} ${q.y}`
  // Across: down the margin beside the words, then over to the other side in the space left for it.
  const turn = q.y - Math.min(GAP, dy)
  return `M${p.x} ${p.y}C${p.x - 5} ${p.y + (turn - p.y) * 0.4} ${p.x + 3} ${p.y + (turn - p.y) * 0.8} ${p.x} ${turn}C${p.x - Math.sign(dx) * 2} ${turn + 58} ${p.x + dx * 0.3} ${turn + 44} ${p.x + dx * 0.55} ${turn + 36}S${q.x} ${q.y - 46} ${q.x} ${q.y}`
}

type Props = {
  places: Places
  open: boolean // the last place still waits for the reader, so the thread to it hangs loose
  bead: boolean // the last place is the companion's own bead, which needs no knot
  onward: boolean // the thread goes on below, to the next book
}

export default function Lacing({ places: { w, h, at }, open, bead, onward }: Props) {
  if (!at.length) return null
  const last = at.length - 1
  const first = at[0]
  return (
    <svg className="talk-thread" width={w} height={h} aria-hidden>
      <Span d={`M${first.x} ${first.y - 300}C${first.x + 9} ${first.y - 200} ${first.x - 9} ${first.y - 90} ${first.x} ${first.y}`} />
      {at.slice(1).map((q, i) => <Span key={i} d={between(at[i], q)} slack={open && i + 1 === last ? 0.34 : 0} />)}
      {onward && <Span key="on" d={toBottom(at[last], first.x, h)} />}
      {at.map((p, i) => !(bead && i === last) && <Knot key={i} x={p.x} y={p.y} r={i ? 8.5 : 10} tied={!(open && i === last)} />)}
    </svg>
  )
}

const toBottom = (p: Point, x: number, h: number) => (Math.abs(p.x - x) < 40 ? `M${p.x} ${p.y}C${p.x + 9} ${p.y + (h - p.y) * 0.4} ${x - 6} ${h - 60} ${x} ${h}` : between(p, { x, y: h }))

// Each length is pulled through once, when it first appears. After that it only follows the page.
function Span({ d, slack = 0 }: { d: string; slack?: number }) {
  const still = useReducedMotion()
  const drawn = useMotionValue(still ? 1 : 0)
  useEffect(() => {
    if (still) return
    const pull = animate(drawn, 1, { duration: 0.9, ease: [0.5, 0, 0.2, 1] })
    return () => pull.stop()
  }, [])
  return <ThreadPath d={d} progress={drawn} slack={slack} width={3.6} />
}
