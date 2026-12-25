// The line of readers: one knot for each, oldest on the left, the person holding the phone last.
// Drag along it, tap a knot, or use the arrow keys. The thread gives under the finger like a real one.
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useMotionValueEvent, type MotionValue } from 'motion/react'
import { Knot } from '../../thread'
import { lineThrough, twist, type Point } from '../../thread/yarn'
import { say } from '../../engine/words'

export type Stop = { id: string; who: string; when: string; year: number }
type Props = { stops: Stop[]; at: MotionValue<number>; active: number; onGo: (index: number) => void; onHold: () => void; quiet?: boolean }

const TOP = 26 // where the thread rests
const END = 24

// Longer gaps in time get longer gaps on the line, but never so long that the newer readers crowd together.
function places(stops: Stop[], width: number): number[] {
  const start = width < 560 ? 64 : END // on a phone, the tab for what Sarvam did sits at the left edge
  const steps = stops.map((s, i) => (i ? 1 + Math.min(1.2, Math.max(0, s.year - stops[i - 1].year) / 500) : 0))
  const total = steps.reduce((a, b) => a + b, 0) || 1
  let sum = 0
  return steps.map((s) => { sum += s; return start + (sum / total) * (width - start - END) })
}

export default function TimeLine({ stops, at, active, onGo, onHold, quiet }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const thread = useRef<SVGPathElement>(null)
  const ply = useRef<SVGPathElement>(null)
  const bead = useRef<SVGGElement>(null)
  const knots = useRef<(SVGGElement | null)[]>([])
  const [width, setWidth] = useState(0)
  const [holding, setHolding] = useState(false)
  const xs = places(stops, width)

  useLayoutEffect(() => {
    const watch = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    watch.observe(box.current!)
    return () => watch.disconnect()
  }, [])

  const xAt = (p: number) => {
    const i = Math.max(0, Math.min(xs.length - 1, Math.floor(p)))
    const j = Math.min(xs.length - 1, i + 1)
    return xs[i] + (xs[j] - xs[i]) * Math.max(0, Math.min(1, p - i))
  }
  const indexAt = (x: number) => {
    if (x <= xs[0]) return 0
    for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return i - 1 + (x - xs[i - 1]) / (xs[i] - xs[i - 1])
    return xs.length - 1
  }

  function draw() {
    if (!width || !thread.current) return
    const x = xAt(at.get())
    const dip = quiet ? 0 : holding ? 15 : 10
    // The bead's weight pulls the thread down, less and less further away.
    const yAt = (px: number) => TOP + dip * Math.exp(-(((px - x) / 58) ** 2))
    const points: Point[] = []
    for (let px = 0; px < width + 5; px += 5) points.push({ x: px, y: yAt(px), nx: 0, ny: 1 })
    thread.current.setAttribute('d', lineThrough(points))
    ply.current?.setAttribute('d', twist(points, 3, 1))
    knots.current.forEach((k, i) => k?.setAttribute('transform', `translate(${xs[i]?.toFixed(1)} ${yAt(xs[i]).toFixed(2)})`))
    bead.current?.setAttribute('transform', `translate(${x.toFixed(2)} ${yAt(x).toFixed(2)})`)
  }
  useMotionValueEvent(at, 'change', draw)
  useLayoutEffect(draw)

  const move = (e: PointerEvent) => at.set(indexAt(e.clientX - box.current!.getBoundingClientRect().left))
  const release = () => { if (holding) { setHolding(false); onGo(Math.round(at.get())) } }
  const keys = (e: KeyboardEvent) => {
    const to = { ArrowLeft: active - 1, ArrowDown: active - 1, ArrowRight: active + 1, ArrowUp: active + 1, Home: 0, End: stops.length - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    onHold()
    onGo(Math.max(0, Math.min(stops.length - 1, to)))
  }

  const now = stops[active]
  return (
    <div
      ref={box} className="time-line" data-quiet={quiet || undefined} data-holding={holding || undefined}
      role="slider" tabIndex={0} aria-label={say('Readers, oldest to newest')} aria-valuemin={1} aria-valuemax={stops.length}
      aria-valuenow={active + 1} aria-valuetext={`${now.who}, ${now.when}`} onKeyDown={keys}
      onPointerDown={(e) => { onHold(); e.currentTarget.setPointerCapture(e.pointerId); setHolding(true); move(e) }}
      onPointerMove={(e) => holding && move(e)} onPointerUp={release} onPointerCancel={release}
    >
      <svg width={width} height={62} aria-hidden="true">
        <path ref={thread} className="time-line-thread" />
        <path ref={ply} className="thread-ply" strokeWidth={0.8} />
        {stops.map((s, i) => (
          <g key={s.id} ref={(el) => { knots.current[i] = el }} className="time-line-knot" data-mine={i === stops.length - 1 || undefined} data-active={i === active || undefined}>
            <Knot x={0} y={0} r={i === stops.length - 1 ? 7.5 : 6.5} color={i === stops.length - 1 ? 'var(--turmeric)' : 'var(--indigo-100)'} />
          </g>
        ))}
        <g ref={bead} className="time-line-bead"><circle r={13} /></g>
      </svg>
      <div className="time-line-years" aria-hidden="true">
        {stops.map((s, i) => (
          <span key={s.id} style={{ left: xs[i] }} data-active={(!quiet && i === active) || undefined}
            data-end={(i === 0 && 'first') || (i === stops.length - 1 && 'last') || undefined}
            data-shown={quiet ? i === 0 || i === stops.length - 1 || undefined : i === active || ((i === 0 || i === stops.length - 1) && Math.abs(i - active) > 1) || undefined}>
            {s.when}
          </span>
        ))}
      </div>
    </div>
  )
}
