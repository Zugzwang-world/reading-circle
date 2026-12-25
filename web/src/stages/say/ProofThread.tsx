// Draws the thread from the answer to the line that proves it, then lets it settle:
// pulled tight and knotted when the answer is right, loose when it is not there yet.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { animate, useMotionValue, useReducedMotion } from 'motion/react'
import { Knot, ThreadPath } from '../../thread'
import { knotAt, loopPath, type Box, type Point } from './loop-path'

type Hold = 'tight' | 'held' | 'loose'
const settle: Record<Hold, { room: number; sag: number }> = {
  tight: { room: 7, sag: 0 },
  held: { room: 10, sag: 3 },
  loose: { room: 13, sag: 15 },
}

type Props = { stage: RefObject<HTMLElement | null>; from: RefObject<HTMLElement | null>; line: RefObject<HTMLElement | null>; hold: Hold; onArrive: () => void }

export default function ProofThread({ stage, from, line, hold, onArrive }: Props) {
  const still = useReducedMotion()
  const [places, setPlaces] = useState<{ start: Point; box: Box } | null>(null)
  const [shape, setShape] = useState({ room: 13, sag: 0 })
  const [arrived, setArrived] = useState(false)
  const drawn = useMotionValue(0)
  const path = useRef<SVGPathElement>(null) // never seen: it tells the leading bead where the thread ends
  const lead = useRef<SVGCircleElement>(null)
  const arrive = useRef(onArrive)
  arrive.current = onArrive

  // Measured, not guessed: text wraps differently on every screen, so this follows every change of size.
  useLayoutEffect(() => {
    let frame = 0
    const watched = new Set<Element>()
    const watch = new ResizeObserver(() => measure())
    const measure = () => {
      cancelAnimationFrame(frame)
      if (!stage.current || !from.current || !line.current) {
        frame = requestAnimationFrame(measure) // the answer is still coming in, so look again until it is there
        return
      }
      for (const el of [stage.current, from.current, line.current]) if (!watched.has(el)) { watched.add(el); watch.observe(el) }
      const origin = stage.current.getBoundingClientRect()
      const a = from.current.getBoundingClientRect()
      const l = line.current
      const b = l.getBoundingClientRect()
      const beside = b.left > a.right
      setPlaces({
        start: beside ? { x: a.right - origin.left + 6, y: a.top - origin.top + a.height / 2 } : { x: a.left - origin.left + 1.5, y: a.bottom - origin.top },
        // The line arrives with a small scale, so its size comes from the layout and only its centre from the screen.
        box: { x: b.left - origin.left + (b.width - l.offsetWidth) / 2, y: b.top - origin.top + (b.height - l.offsetHeight) / 2, w: l.offsetWidth, h: l.offsetHeight },
      })
    }
    let gone = false
    measure()
    void document.fonts?.ready.then(() => { if (!gone) measure() })
    return () => { gone = true; cancelAnimationFrame(frame); watch.disconnect() }
  }, [stage, from, line, arrived]) // the verdict appears on arrival and can move things a little

  const measured = places !== null
  useEffect(() => {
    const el = path.current
    if (!measured || !el) return
    const done = () => { setArrived(true); arrive.current() }
    if (still) { drawn.set(1); setShape(settle[hold]); done(); return }
    let pull: ReturnType<typeof animate> | undefined
    const travel = animate(0, 1, {
      duration: 1.25, ease: [0.5, 0, 0.2, 1],
      onUpdate: (v) => {
        drawn.set(v)
        const p = el.getPointAtLength(el.getTotalLength() * v)
        lead.current?.setAttribute('cx', String(p.x))
        lead.current?.setAttribute('cy', String(p.y))
      },
      onComplete: () => {
        done()
        const { room, sag } = settle[hold]
        pull = animate(0, 1, {
          type: 'spring', stiffness: hold === 'tight' ? 420 : 90, damping: hold === 'tight' ? 11 : 9,
          onUpdate: (v) => setShape({ room: 13 + (room - 13) * v, sag: sag * v }),
        })
      },
    })
    return () => { travel.stop(); pull?.stop() }
  }, [measured, hold, still, drawn])

  if (!places) return null
  const d = loopPath(places.start, places.box, shape.room, shape.sag)
  const knot = knotAt(places.box, shape.room)
  return (
    <svg className="ProofThread" aria-hidden>
      <path ref={path} d={d} fill="none" stroke="none" />
      <ThreadPath d={d} progress={drawn} width={4} />
      {!arrived && <circle ref={lead} r={8} className="ProofThread-lead" cx={places.start.x} cy={places.start.y} />}
      {arrived && hold !== 'loose' && <Knot x={knot.x} y={knot.y} r={9} tied={hold === 'tight'} />}
    </svg>
  )
}
