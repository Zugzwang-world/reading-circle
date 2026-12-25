// The line of readers: one knot for each, oldest on the left, the person holding the phone last.
// Drag along it, tap a knot, or use the arrow keys. The thread gives under the finger like a real one.
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { animate, useMotionValueEvent, type AnimationPlaybackControls, type MotionValue } from 'motion/react'
import { Knot } from '../../thread'
import { lineThrough, twist, type Point } from '../../thread/yarn'
import { say } from '../../engine/words'

export type Stop = { id: string; who: string; when: string; year: number }
type Props = { stops: Stop[]; at: MotionValue<number>; held: MotionValue<number>; active: number; onGo: (index: number) => void; onHold: () => void; quiet?: boolean }

const TOP = 26 // where the thread rests
const END = 24
const EDGE = 34 // on a phone the last knot stays clear of the edge, where a swipe means go back

// Longer gaps in time get longer gaps on the line, but never so long that the newer readers crowd together.
function places(stops: Stop[], width: number): number[] {
  const start = width < 560 ? 64 : END // on a phone, the tab for what Sarvam did sits at the left edge
  const end = width < 560 ? EDGE : END
  const steps = stops.map((s, i) => (i ? 1 + Math.min(1.2, Math.max(0, s.year - stops[i - 1].year) / 500) : 0))
  const total = steps.reduce((a, b) => a + b, 0) || 1
  let sum = 0
  return steps.map((s) => { sum += s; return start + (sum / total) * (width - start - end) })
}

export default function TimeLine({ stops, at, held, active, onGo, onHold, quiet }: Props) {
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
  useLayoutEffect(() => { if (holding) navigator.vibrate?.(6) }, [active]) // a small click as the ring passes a knot
  useLayoutEffect(draw)

  // The ring is picked up where it is. If the finger landed further along, it catches up instead of jumping there.
  const grip = useRef<{ x: number; y: number; finger: number; behind: number; moved: boolean; catching?: AnimationPlaybackControls } | null>(null)
  // Each knot holds the ring for a moment, so a reader's verse can be read while the finger passes.
  const slide = () => {
    const p = indexAt(grip.current!.finger + grip.current!.behind), part = p - Math.floor(p)
    at.set(p - Math.sin(part * Math.PI * 2) * 0.075)
  }
  const take = (e: PointerEvent) => {
    if (!e.isPrimary || e.button) return
    onHold()
    const finger = e.clientX - box.current!.getBoundingClientRect().left
    grip.current = { x: e.clientX, y: e.clientY, finger, behind: xAt(at.get()) - finger, moved: false }
    setHolding(true)
  }
  const move = (e: PointerEvent<HTMLElement>) => {
    const g = grip.current
    if (!g) return
    const dx = e.clientX - g.x
    if (!g.moved) {
      if (Math.abs(dx) < 4 || Math.abs(dx) < Math.abs(e.clientY - g.y)) return // up or down is the page scrolling
      g.moved = true
      held.set(1)
      e.currentTarget.setPointerCapture(e.pointerId)
      g.catching = animate(g.behind, 0, { duration: 0.32, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => { g.behind = v; if (grip.current === g) slide() } })
    }
    g.finger = e.clientX - box.current!.getBoundingClientRect().left
    slide()
  }
  const release = (kept: boolean) => {
    const g = grip.current
    if (!g) return
    grip.current = null
    g.catching?.stop()
    held.set(0)
    setHolding(false)
    // A tap goes to the knot under the finger. A slide goes on the way it was thrown, one reader further at most.
    const on = Math.max(-0.7, Math.min(0.7, at.getVelocity() * 0.12))
    const to = !kept ? at.get() : g.moved ? at.get() + on : indexAt(g.finger)
    onGo(Math.max(0, Math.min(stops.length - 1, Math.round(to))))
  }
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
      aria-valuenow={active + 1} aria-valuetext={`${say(now.who)}, ${say(now.when)}`} onKeyDown={keys}
      onPointerDown={take} onPointerMove={move} onPointerUp={() => release(true)} onPointerCancel={() => release(false)}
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
            {say(s.when)}
          </span>
        ))}
      </div>
    </div>
  )
}
