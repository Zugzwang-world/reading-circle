// Scraps of cotton hanging by threads from one line, the way small washing hangs. They swing when a finger passes,
// and the one that is picked glides to the middle while the others drop away.
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { useMotionValueEvent, useReducedMotion, type MotionValue } from 'motion/react'
import { Knot } from '../../thread'
import { lineThrough, twist, type Point } from '../../thread/yarn'

export type Scrap = { id: string; words: ReactNode; label: string }
type Props = { scraps: Scrap[]; picked?: string; short?: boolean; tied?: boolean; wind: MotionValue<number>; onPick?: (id: string) => void }
// Where a scrap is: its place along the line, the length of its thread, its angle, and how far it has dropped.
type Body = { x: number; xSpeed: number; long: number; longSpeed: number; angle: number; turn: number; drop: number; dropSpeed: number }

const LINE = 22 // how far down the line itself runs
const narrow = [{ at: 0.4, long: 34 }, { at: 0.62, long: 146 }, { at: 0.31, long: 260 }, { at: 0.69, long: 372 }]
const wide = [{ at: 0.135, long: 96 }, { at: 0.38, long: 190 }, { at: 0.625, long: 70 }, { at: 0.865, long: 168 }]

export default function Line({ scraps, picked, short = false, tied = false, wind, onPick }: Props) {
  const still = useReducedMotion() ?? false
  const box = useRef<HTMLDivElement>(null)
  const line = useRef<SVGPathElement>(null)
  const linePly = useRef<SVGPathElement>(null)
  const turns = useRef<SVGPathElement>(null)
  const threads = useRef<Record<string, SVGPathElement | null>>({})
  const plies = useRef<Record<string, SVGPathElement | null>>({})
  const cards = useRef<Record<string, HTMLElement | null>>({})
  const bodies = useRef<Record<string, Body>>({})
  const wake = useRef(() => {})
  const lastX = useRef<number>(undefined)
  const [width, setWidth] = useState(0)
  const isWide = width >= 720

  useLayoutEffect(() => {
    const watch = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    watch.observe(box.current!)
    return () => watch.disconnect()
  }, [])

  const home = (i: number, id: string) => {
    if (picked === id) return { x: width / 2, long: tied ? 16 : short ? 46 : 92 }
    const spot = (isWide ? wide : narrow)[i % 4]
    return { x: spot.at * width, long: spot.long }
  }
  const lineAt = (x: number) => LINE + 14 * Math.sin((Math.PI * x) / Math.max(1, width))

  function draw() {
    const points: Point[] = []
    for (let x = 0; x < width + 6; x += 6) points.push({ x, y: lineAt(x), nx: 0, ny: 1 })
    line.current?.setAttribute('d', lineThrough(points))
    linePly.current?.setAttribute('d', twist(points, 3.4, 1))
    // While a time is held down, the thread goes round and round the line.
    const w = wind.get(), mid = width / 2
    let coil = ''
    if (w > 0.01) {
      const steps = Math.ceil(w * 36)
      for (let i = 0; i <= steps; i++) {
        const t = Math.min(w, i / 36), a = t * Math.PI * 7
        coil += `${i ? 'L' : 'M'}${(mid - 13 + t * 26 + Math.cos(a) * 2.5).toFixed(1)} ${(lineAt(mid) + Math.sin(a) * 9).toFixed(1)}`
      }
    }
    turns.current?.setAttribute('d', coil)
    for (const { id } of scraps) {
      const b = bodies.current[id]
      if (!b) continue
      const top = lineAt(b.x) + b.drop
      const end = { x: b.x + Math.sin(b.angle) * b.long, y: top + Math.cos(b.angle) * b.long }
      // The thread bends a little against the swing.
      const bow = -b.turn * 7
      const hanging: Point[] = Array.from({ length: 19 }, (_, i) => {
        const t = i / 18
        return { x: b.x + (end.x - b.x) * t + bow * Math.sin(Math.PI * t), y: top + (end.y - top) * t, nx: 1, ny: 0 }
      })
      threads.current[id]?.setAttribute('d', lineThrough(hanging))
      plies.current[id]?.setAttribute('d', twist(hanging, 2.6, 1))
      const seen = String(Math.max(0, 1 - b.drop / 260))
      threads.current[id]?.parentElement?.style.setProperty('opacity', seen)
      const card = cards.current[id]
      if (card) {
        card.style.transform = `translate(${end.x.toFixed(2)}px, ${end.y.toFixed(2)}px) translateX(-50%) rotate(${(-b.angle * 0.8).toFixed(4)}rad)`
        card.style.opacity = seen
        card.style.visibility = seen === '0' ? 'hidden' : 'visible'
      }
    }
  }

  useEffect(() => {
    if (!width) return
    scraps.forEach(({ id }, i) => {
      if (bodies.current[id]) return
      const h = home(i, id)
      bodies.current[id] = { x: h.x, xSpeed: 0, long: still ? h.long : 0, longSpeed: 0, angle: still ? 0 : (i % 2 ? -0.16 : 0.2), turn: 0, drop: 0, dropSpeed: 0 }
    })
    let frame = 0
    let last = performance.now()
    const step = (t: number) => {
      const dt = Math.min(0.03, Math.max(0.001, (t - last) / 1000))
      last = t
      let moving = false
      scraps.forEach(({ id }, i) => {
        const b = bodies.current[id]
        const h = home(i, id)
        const falls = picked !== undefined && picked !== id
        if (still) { Object.assign(b, { x: h.x, long: h.long, angle: 0, turn: 0, drop: falls ? 400 : 0 }); return }
        if (falls) { if (b.drop < 400) { b.dropSpeed += 1500 * dt; b.drop += b.dropSpeed * dt; moving = true } }
        else { b.drop = 0; b.dropSpeed = 0 }
        const wound = picked === id ? wind.get() : 0
        h.long -= wound * wound * 44 // hauled up, slowly and then faster
        const push = (h.x - b.x) * 60 - b.xSpeed * 13
        b.xSpeed += push * dt
        b.x += b.xSpeed * dt
        b.longSpeed += ((h.long - b.long) * 85 - b.longSpeed * 12) * dt
        b.long += b.longSpeed * dt
        // A pendulum: it swings back to straight down, and lags behind when its thread is moved.
        b.turn += (-Math.sin(b.angle) * 26 - b.turn * 1.7 - push * 0.0035) * dt
        b.angle += b.turn * dt
        if (wound) { b.turn += Math.sin(t / 34) * wound * 0.16; moving = true } // it trembles as the thread tightens
        if (Math.abs(b.turn) + Math.abs(b.angle) > 0.004 || Math.abs(b.longSpeed) + Math.abs(b.xSpeed) > 0.3) moving = true
      })
      draw()
      frame = moving ? requestAnimationFrame(step) : 0
    }
    wake.current = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(step) } }
    wake.current()
    return () => { cancelAnimationFrame(frame); wake.current = () => {} }
  }, [scraps, picked, short, tied, width, still])

  useMotionValueEvent(wind, 'change', () => wake.current())

  // A finger or a pointer passing by moves the air.
  function pass(e: PointerEvent) {
    if (still) return
    const at = e.clientX - box.current!.getBoundingClientRect().left
    const moved = at - (lastX.current ?? at)
    lastX.current = at
    for (const b of Object.values(bodies.current)) {
      const near = Math.exp(-(((b.x - at) / 90) ** 2))
      b.turn += Math.max(-0.5, Math.min(0.5, moved * 0.012)) * near
    }
    wake.current()
  }

  return (
    <div className="hang-line" ref={box} data-picked={picked !== undefined || undefined} data-short={short || undefined} onPointerMove={pass} onPointerLeave={() => { lastX.current = undefined }}>
      <svg className="hang-line-threads" aria-hidden="true">
        <path ref={line} data-thread="" className="hang-line-rope" />
        <path ref={linePly} className="thread-ply" strokeWidth={0.9} />
        {scraps.map(({ id }) => (
          <g key={id}>
            <path ref={(el) => { threads.current[id] = el }} className="hang-line-thread" />
            <path ref={(el) => { plies.current[id] = el }} className="thread-ply" strokeWidth={0.7} />
          </g>
        ))}
        <path ref={turns} className="hang-line-thread" />
        {picked !== undefined && width > 0 && <Knot x={width / 2} y={lineAt(width / 2)} r={9} tied={tied} />}
      </svg>
      {scraps.map(({ id, words, label }) => {
        const shared = { className: 'hang-scrap', 'data-own': id === 'own' || undefined, 'data-picked': picked === id || undefined }
        return onPick && picked === undefined
          ? <button key={id} type="button" aria-label={label} ref={(el) => { cards.current[id] = el }} onClick={() => onPick(id)} {...shared}>{words}</button>
          : <div key={id} aria-hidden={picked !== id || undefined} ref={(el) => { cards.current[id] = el }} {...shared}>{words}</div>
      })}
    </div>
  )
}
