// The thread in the margin. It is drawn down to the line in hand, carries the reader's knots, and at the end leaves the
// margin and pulls the next step up.
// While the reader scrolls, the browser itself moves it with the page (a scroll timeline), so it cannot lag or shake.
// The bright thread lies still inside a window that slides; nothing is painted again.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { animate, useMotionValue, useMotionValueEvent, type AnimationPlaybackControls, type MotionValue } from 'motion/react'
import { Bead, Knot } from '../../thread'
import { twist, type Point as YarnPoint } from '../../thread/yarn'
import { eyeAt } from './eye'
import type { Places } from './usePlaces'
import { footOf, pluckPush, pointAt, stretch, swayX, tailShape, through } from './threadShape'
import { say } from '../../engine/words'

export type LineKnot = { lineId: string; note: boolean; marked: boolean }
export type Pluck = { lineId: string; times: number }

type Props = {
  places: Places
  lineId: string
  pinned: boolean // this line is in the reader's hand, so the thread stays on it even if the page moves
  within: MotionValue<number> // how far the voice is through the line; 0 when reading by eye
  moving: MotionValue<boolean> // the page is being scrolled
  speaking: boolean
  humming: boolean // the voice can be heard now
  atEnd: boolean
  knots: LineKnot[]
  pluck: Pluck | null
  still: boolean
  onKnot: (lineId: string) => void
}

const PIECE = 240 // the bright thread is cut in pieces this long, so a pluck or a hum redraws one or two and not the page
const HUM = 190 // how much of the thread hums, above the bead
const LOW = 20 // how far the button hangs below its place until the thread pulls it up

// The slanted lines of the yarn's twist.
function plies(line: { x: number; y: number }[]) {
  const points: YarnPoint[] = line.map((p, i) => {
    const q = line[i + 1] ?? p
    const run = Math.hypot(q.x - p.x, q.y - p.y) || 1
    return { x: p.x, y: p.y, nx: -(q.y - p.y) / run, ny: (q.x - p.x) / run }
  })
  return twist(points, 3, 1)
}
function draw(svg: SVGSVGElement | null | undefined, line: { x: number; y: number }[]) {
  if (!svg) return
  const [shade, yarn, ply] = svg.querySelectorAll('path')
  const d = line.length > 1 ? through(line) : ''
  shade.setAttribute('d', d)
  yarn.setAttribute('d', d)
  ply.setAttribute('d', d && plies(line))
}
const Yarn = () => (
  <g fill="none" strokeLinejoin="round">
    <path className="thread-shade" strokeWidth="3" transform="translate(.8 1.4)" />
    <path className="read-thread-yarn" strokeWidth="3" />
    <path className="thread-ply" strokeWidth=".8" strokeLinecap="round" />
  </g>
)

export function MarginThread({ places, lineId, pinned, within, moving, speaking, humming, atEnd, knots, pluck, still, onKnot }: Props) {
  const left = places.textLeft
  const foot = useMemo(() => footOf(places), [places])
  const tail = useMemo(() => tailShape(places), [places])
  const cuts = useMemo(() => Array.from({ length: Math.ceil(foot / PIECE) }, (_, i) => i * PIECE), [foot])
  const top = useMemo(() => Math.min(foot, ...Object.values(places.lines).map((l) => l.first)), [places, foot])

  const slide = useRef<HTMLDivElement>(null) // the window
  const back = useRef<HTMLDivElement>(null) // what is in it, moved the other way so it stays put on the page
  const bead = useRef<HTMLDivElement>(null)
  const pieces = useRef<(SVGSVGElement | null)[]>([])
  const tailYarn = useRef<SVGSVGElement>(null)
  const guide = useRef<SVGPathElement>(null)

  // Where the end of the thread is. By eye: how far it is from the reader's eye. Otherwise: how much thread is out.
  const at = useMotionValue(top)
  const byEye = useRef(false)
  const run = useRef<AnimationPlaybackControls | null>(null)
  const links = useRef<Animation[]>([])
  const low = useMotionValue(still ? 0 : LOW)
  const push = useMotionValue(0)
  const middle = useRef(0)
  const hum = useRef({ loud: 0, t: 0 })
  const [reach, setReach] = useState(0) // the furthest the reader has been; that much stays on the page, faintly

  const eye = (y = scrollY) => Math.min(foot - 12, Math.max(top, eyeAt(places, y)))
  const aside = (y: number) => {
    let x = pluckPush(y, middle.current, push.get())
    const u = byEye.current || !hum.current.loud ? -1 : (Math.min(at.get(), foot) - y) / HUM
    if (u > 0 && u < 1) x += hum.current.loud * 2.1 * Math.sin(u * Math.PI * 4) * (1 - u) * Math.cos(hum.current.t * 21)
    return x
  }
  const paint = (from: number, to: number) => cuts.forEach((y, i) => {
    if (y < to && y + PIECE > from) draw(pieces.current[i], stretch(left, y, Math.min(foot, y + PIECE), aside))
  })

  const put = () => {
    if (!slide.current || !back.current || !bead.current) return
    const v = at.get()
    guide.current?.setAttribute('stroke-dasharray', `${(byEye.current ? eye() + v : v).toFixed(1)} ${(foot + tail.length) * 2}`)
    if (byEye.current) {
      const y = eye()
      slide.current.style.translate = `0 ${v}px`
      back.current.style.translate = `0 ${-v}px`
      bead.current.style.translate = `${swayX(left, y + v) - swayX(left, y)}px ${v}px`
      return
    }
    const y = Math.min(v, foot)
    slide.current.style.translate = `0 ${y}px`
    back.current.style.translate = `0 ${-y}px`
    const shape = v > foot ? tailShape(places, low.get()) : null
    const spot = shape ? pointAt(shape, v - foot) : { x: swayX(left, v) + aside(v), y: v }
    bead.current.style.translate = `${spot.x}px ${spot.y}px`
    draw(tailYarn.current, shape ? [...shape.points.filter((p) => p.at < v - foot), spot] : [])
  }

  // Tie the thread to the scroll, or let it go. The browser then moves it without asking us.
  const tie = () => {
    links.current.forEach((a) => a.cancel())
    links.current = []
    const parts = [slide.current, back.current, bead.current]
    parts.forEach((el) => { if (el) el.style.transform = '' })
    if (!byEye.current) return
    const how = [(y: number) => `translate(0, ${y}px)`, (y: number) => `translate(0, ${-y}px)`, (y: number) => `translate(${swayX(left, y)}px, ${y}px)`]
    const now = eye()
    parts.forEach((el, i) => { if (el) el.style.transform = how[i](now) }) // holds until the browser has taken over, a frame later
    if ('ScrollTimeline' in window && places.room > 0) {
      const steps = Math.min(300, Math.ceil(places.room / 16))
      const eyes = Array.from({ length: steps + 1 }, (_, i) => eye((places.room * i) / steps))
      const timeline = new ScrollTimeline({ source: document.documentElement, axis: 'block' })
      links.current = parts.flatMap((el, i) => (el ? [el.animate(eyes.map((y) => ({ transform: how[i](y) })), { timeline, fill: 'both' })] : []))
    }
  }

  const go = (eyeNow: boolean, to: number) => {
    const speed = Math.max(-900, Math.min(900, at.getVelocity()))
    run.current?.stop()
    if (eyeNow && !byEye.current && at.get() > foot && !still) {
      // Back up the page from the end: the loop is wound in first.
      run.current = animate(at, foot, { duration: 0.22, ease: 'easeIn', onComplete: () => latest.current() })
      return
    }
    if (eyeNow !== byEye.current) {
      const y = byEye.current ? at.get() + eye() : Math.min(at.get(), foot)
      at.jump(eyeNow ? y - eye() : y)
      byEye.current = eyeNow
      tie()
      put()
    }
    if (still) at.jump(to)
    else if (to > foot && at.get() <= to) run.current = animate(at, to, { duration: Math.min(1.1, 0.5 + (to - at.get()) / 1400), ease: [0.25, 0, 0.2, 1], onComplete: () => setReach(to) })
    else run.current = animate(at, to, { type: 'spring', stiffness: 260, damping: 30, velocity: speed, restDelta: 0.2 })
  }
  const spoken = () => {
    const line = places.lines[lineId]
    return line ? line.first + (line.last - line.first) * within.get() : at.get()
  }
  const aim = () => {
    const line = places.lines[lineId]
    if (speaking) return go(false, spoken())
    if (pinned && line) return go(false, line.first)
    if (atEnd) return go(false, foot + tail.length)
    if (moving.get()) return go(true, 0)
    // At rest it settles beside the nearest row of words: a small move, so stopping to read never looks like a jump.
    const y = eye()
    const near = Object.values(places.lines).filter((l) => l.first <= y + 14).pop()
    if (!near) return go(true, 0)
    const row = (near.last - near.first) / Math.max(1, near.rows - 1)
    go(true, near.first + (row && Math.min(near.rows - 1, Math.max(0, Math.round((y - near.first) / row))) * row) - y)
  }
  const latest = useRef(aim)
  latest.current = aim

  useLayoutEffect(() => { paint(0, foot); tie(); put() }, [places])
  useEffect(() => {
    aim()
    const y = atEnd ? foot : places.lines[lineId]?.first ?? 0
    setReach((r) => Math.max(r, y))
  }, [places, lineId, pinned, atEnd, speaking])
  useMotionValueEvent(moving, 'change', () => { if (!speaking && !pinned && !atEnd) aim() })
  useMotionValueEvent(at, 'change', put)
  useEffect(() => () => run.current?.stop(), [])
  // Browsers without scroll timelines: the same move, one frame behind.
  useEffect(() => {
    if ('ScrollTimeline' in window) return
    const follow = () => { if (byEye.current) tie() }
    addEventListener('scroll', follow, { passive: true })
    return () => removeEventListener('scroll', follow)
  })

  // The voice: the thread goes along with it and hums softly while it can be heard.
  useEffect(() => {
    if (!speaking || still) return
    run.current?.stop()
    let last = performance.now()
    let frame = requestAnimationFrame(function step(now) {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      hum.current.t = now / 1000
      hum.current.loud += ((humming ? 1 : 0) - hum.current.loud) * Math.min(1, dt * 5)
      const gap = spoken() - at.get()
      at.set(at.get() + gap * (1 - Math.exp(-dt * 8)))
      paint(at.get() - HUM - 20, at.get() + 20)
      if (humming || Math.abs(gap) > 0.4 || hum.current.loud > 0.02) frame = requestAnimationFrame(step)
    })
    return () => {
      cancelAnimationFrame(frame)
      if (!humming) return
      const y = at.get()
      hum.current.loud *= 0.6
      requestAnimationFrame(() => { if (!speaking) hum.current.loud = 0; paint(y - HUM - 20, y + 20) })
    }
  }, [speaking, humming, lineId, places])
  useEffect(() => { if (!speaking) { hum.current.loud = 0; paint(0, foot) } }, [speaking])

  // The thread arrives at the button and pulls it up into its place.
  const arrived = atEnd && !speaking && !pinned
  useEffect(() => {
    if (still) return
    const lift = animate(low, arrived ? 0 : LOW, arrived ? { type: 'spring', stiffness: 300, damping: 13, mass: 0.8, delay: 0.72 } : { duration: 0.2 })
    return () => lift.stop()
  }, [arrived])
  useMotionValueEvent(low, 'change', (v) => {
    const button = slide.current?.closest('.read-sheet')?.querySelector<HTMLElement>('.read-end-next')
    if (button) button.style.translate = `0 ${v}px`
    if (!byEye.current && at.get() > foot) put()
  })

  // One pluck: pulled aside, let go, and settled within a second.
  const plucked = pluck && places.lines[pluck.lineId]
  useMotionValueEvent(push, 'change', () => { paint(middle.current - 124, middle.current + 124); if (!byEye.current) put() })
  useEffect(() => {
    if (!plucked || still) return
    middle.current = plucked.first - 40
    push.set(11)
    const settle = animate(push, 0, { type: 'spring', stiffness: 620, damping: 7, mass: 0.7, restDelta: 0.1 })
    return () => { settle.stop(); push.set(0) }
  }, [pluck?.times ?? 0])

  // A knot further down is still on the same thread, so the faint part always runs as far as the last one.
  const lastKnot = Math.max(0, ...knots.map((k) => places.lines[k.lineId]?.first ?? 0))
  const whole = useMemo(() => through([...stretch(left, 0, foot), ...tail.points]), [left, foot, tail])

  return (
    <div className="read-thread">
      <svg width={places.width} height={places.height} aria-hidden="true">
        <path className="read-thread-been" d={whole} strokeDasharray={`${Math.max(reach, lastKnot)} ${(foot + tail.length) * 2}`} />
        {/* The whole thread, never painted: it tells the layer that carries the thread between stages where this one runs. */}
        <path ref={guide} data-thread="" className="read-thread-guide" d={whole} strokeWidth="3" />
      </svg>
      <div className="read-thread-window" ref={slide} style={{ top: -foot, height: foot, width: left }} aria-hidden="true">
        <div ref={back} style={{ position: 'absolute', top: foot, left: 0, width: left, height: foot }}>
          {cuts.map((y, i) => <svg key={y} ref={(el) => { pieces.current[i] = el }} width={left} height={PIECE} viewBox={`0 ${y} ${left} ${PIECE}`} style={{ top: y }}><Yarn /></svg>)}
        </div>
      </div>
      <svg ref={tailYarn} className="read-thread-tail" width={places.width} height={places.height - foot} viewBox={`0 ${foot} ${places.width} ${places.height - foot}`} style={{ top: foot }} aria-hidden="true"><Yarn /></svg>
      <svg width={left} height={places.height} aria-hidden="true">
        {knots.map((k) => {
          const y = places.lines[k.lineId]?.first
          return y !== undefined && <TiedKnot key={k.lineId} x={swayX(left, y)} y={y} color={k.note ? 'var(--turmeric)' : 'var(--dye)'} />
        })}
      </svg>
      <div className={`read-bead${arrived ? ' read-bead-home' : ''}`} ref={bead}>
        <Bead state={speaking ? 'speaking' : 'idle'} size={32} />
      </div>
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
