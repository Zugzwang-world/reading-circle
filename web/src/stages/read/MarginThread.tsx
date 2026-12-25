// The thread in the margin. It is drawn down to the line in hand, carries the reader's knots, and ends in a loop.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useMotionValueEvent, useSpring, useTransform, type MotionValue } from 'motion/react'
import { Bead, Knot } from '../../thread'
import { twist, type Point as YarnPoint } from '../../thread/yarn'
import type { Places } from './usePlaces'
import { drawPath, lengthAtY, pluckPush, pointAt, threadShape, type Shape } from './threadShape'
import { say } from '../../engine/words'

export type LineKnot = { lineId: string; note: boolean; marked: boolean }
export type Pluck = { lineId: string; times: number }

type Props = {
  places: Places
  lineId: string
  within: MotionValue<number> // how far the voice is through the line; 0 when reading by eye
  speaking: boolean
  atEnd: boolean
  knots: LineKnot[]
  pluck: Pluck | null
  still: boolean
  onKnot: (lineId: string) => void
}

// The slanted lines of the yarn's twist, on the part of the thread drawn so far.
function plies(shape: Shape, upTo: number, middle: number, push: number) {
  const points: YarnPoint[] = []
  for (let i = 0; i < shape.points.length && shape.points[i].at <= upTo; i++) {
    const p = shape.points[i]
    const q = shape.points[i + 1] ?? p
    const run = Math.hypot(q.x - p.x, q.y - p.y) || 1
    points.push({ x: p.x + pluckPush(p.y, middle, push), y: p.y, nx: -(q.y - p.y) / run, ny: (q.x - p.x) / run })
  }
  return twist(points, 3, 1)
}

export function MarginThread({ places, lineId, within, speaking, atEnd, knots, pluck, still, onKnot }: Props) {
  const shape = useMemo(() => threadShape(places), [places])
  const wanted = useMotionValue(0)
  const eased = useSpring(wanted, { stiffness: 64, damping: 18, mass: 0.8 })
  const drawn = still ? wanted : eased
  const push = useMotionValue(0)
  const middle = useRef(0)
  const yarn = useRef<SVGPathElement>(null)
  const shade = useRef<SVGPathElement>(null)
  const ply = useRef<SVGPathElement>(null)
  const [reach, setReach] = useState(0) // the furthest the reader has been; that much stays on the page, faintly

  // Beside the line, and moving through its rows as the voice does.
  const aim = () => {
    const line = places.lines[lineId]
    const to = atEnd && !speaking ? shape.length : line ? lengthAtY(shape, line.first + (line.last - line.first) * within.get()) : 0
    wanted.set(to)
    setReach((r) => Math.max(r, to))
  }
  useEffect(aim, [places, shape, lineId, atEnd, speaking])
  useMotionValueEvent(within, 'change', aim)

  // A knot further down is still on the same thread, so the faint part always runs as far as the last one.
  const lastKnot = Math.max(0, ...knots.map((k) => (places.lines[k.lineId] ? lengthAtY(shape, places.lines[k.lineId].first) : 0)))

  const atRest = useMemo(() => drawPath(shape, 0, 0), [shape])

  const paint = () => {
    const upTo = Math.max(0, Math.min(shape.length, drawn.get()))
    const line = push.get() ? drawPath(shape, middle.current, push.get()) : atRest
    for (const path of [yarn.current, shade.current]) {
      path?.setAttribute('d', line)
      path?.setAttribute('stroke-dasharray', `${upTo} ${shape.length * 2}`)
      path?.setAttribute('visibility', upTo > 1 ? 'visible' : 'hidden')
    }
    ply.current?.setAttribute('d', plies(shape, upTo, middle.current, push.get()))
  }
  useLayoutEffect(paint)
  useMotionValueEvent(drawn, 'change', paint)
  useMotionValueEvent(push, 'change', paint)

  // One pluck: pulled aside, let go, and settled within a second.
  const place = pluck && places.lines[pluck.lineId]
  const times = pluck?.times ?? 0
  useEffect(() => {
    if (!place || still) return
    middle.current = place.first - 40
    push.set(11)
    const settle = animate(push, 0, { type: 'spring', stiffness: 620, damping: 7, mass: 0.7, restDelta: 0.1 })
    return () => { settle.stop(); push.set(0) }
  }, [times])

  const x = useTransform(() => { const p = pointAt(shape, drawn.get()); return p.x + pluckPush(p.y, middle.current, push.get()) })
  const y = useTransform(() => pointAt(shape, drawn.get()).y)

  return (
    <div className="read-thread">
      <svg width={places.width} height={places.height} aria-hidden="true">
        <path className="read-thread-been" d={atRest} strokeDasharray={`${Math.max(reach, lastKnot)} ${shape.length * 2}`} />
        <g data-thread="" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path ref={shade} className="thread-shade" strokeWidth="3" transform="translate(.8 1.4)" />
          <path ref={yarn} className="read-thread-yarn" strokeWidth="3" />
          <path ref={ply} className="thread-ply" strokeWidth=".8" />
        </g>
        {knots.map((k) => {
          const line = places.lines[k.lineId]
          if (!line) return null
          const at = pointAt(shape, lengthAtY(shape, line.first))
          return <TiedKnot key={k.lineId} x={at.x} y={at.y} color={k.note ? 'var(--turmeric)' : 'var(--dye)'} />
        })}
      </svg>
      <motion.div className={`read-bead${atEnd && !speaking ? ' read-bead-home' : ''}`} style={{ x, y }}>
        <Bead state={speaking ? 'speaking' : 'idle'} size={32} />
      </motion.div>
      {knots.map((k) => {
        const line = places.lines[k.lineId]
        return line && (
          <button
            key={k.lineId} type="button" className="read-knot" style={{ top: line.first, width: places.textLeft }}
            aria-label={k.note ? say('Your note on this line') : say('Your bookmark on this line')} onClick={() => onKnot(k.lineId)}
          />
        )
      })}
    </div>
  )
}

// Starts as an open loop and pulls tight, so a new knot is seen being tied.
function TiedKnot({ x, y, color }: { x: number; y: number; color: string }) {
  const [tied, setTied] = useState(false)
  useEffect(() => {
    const wait = setTimeout(() => setTied(true), 140)
    return () => clearTimeout(wait)
  }, [])
  return <Knot x={x} y={y} r={7} tied={tied} color={color} />
}
