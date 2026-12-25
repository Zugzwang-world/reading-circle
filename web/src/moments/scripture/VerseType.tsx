// The verse as moving type. Each phrase has a "lean": the words a reader leans on grow heavier, wider and warm,
// and the rest step back. A thread down the margin bends in to touch the words that are leaned on.
// Each row is set five times, from stepped back to leaned on, and while it moves two neighbours are only scaled and faded
// over one another, so no letter is laid out again. At rest one of them takes the exact weight and the rest are hidden.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useReducedMotion, type MotionValue } from 'motion/react'
import { LEANED, between, type Reading } from './lean'
import { rowsFor } from './rows'
import { lineThrough, twist, type Point } from '../../thread/yarn'

type Props = {
  phrases: { id: string; text: string }[]
  readings: Reading[] // the readings the verse can move between
  at: MotionValue<number> // where we are among them; 1.5 is halfway from the second to the third
  held?: MotionValue<number> // 1 while a finger is on the line of readers: the verse then keeps up with it
  waiting?: boolean // a slow wave runs through the words while Sarvam reads
  hidden?: boolean // before the verse has arrived
  woven?: Reading[] // when given, every reader's thread is drawn, the last one being the reader's own
}

const DRAWN = 100 // rows are set at 100px and scaled, so one measurement serves every size
const LATIN_LEADING = 1.06
const INDIC_LEADING = 1.24 // vowel signs stand above and below the letters, so these rows need more air
const STEPS = 4 // the settings of a row are at 0, 1/4, 1/2, 3/4 and 1
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const over = (t: number) => t * t * (3 - 2 * t)
const hold = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v))

type Fit = { width: number; height: number; even: number; big: number[] }

export default function VerseType({ phrases, readings, at, held, waiting = false, hidden = false, woven }: Props) {
  const still = useReducedMotion() ?? false
  const LEADING = /[\u0900-\u0dff]/.test(phrases[0].text) ? INDIC_LEADING : LATIN_LEADING
  const box = useRef<HTMLDivElement>(null)
  const rowEls = useRef<(HTMLSpanElement | null)[]>([])
  const widths = useRef<number[][]>([]) // each row at each of its settings
  const threadEls = useRef<(SVGPathElement | null)[]>([])
  const ply = useRef<SVGPathElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0, tallest: 0 })
  const [fontsReady, setFontsReady] = useState(0)
  // The rows are cut for the tallest the verse gets, so they stay the same rows when it makes room for other things.
  const rows = useMemo(() => rowsFor(phrases, size.width - 30, size.tallest, LEADING), [phrases, size.width, size.tallest])
  const fit = useRef<Fit | null>(null) // the sizes we are heading for
  // What moves between frames: the sizes in use, the lean of each row, and how far the loom has opened.
  const spring = useRef({ fit: null as Fit | null, lean: [] as number[], speed: [] as number[], open: 0, openSpeed: 0, shownAt: 0 })
  const letters = phrases.reduce((sum, p) => sum + p.text.length, 0) // a longer verse gets a taller place
  const lanes = woven?.length ?? 1
  const laneGap = size.width < 560 ? 9 : 16
  const wantOpen = woven ? 1 : 0

  useLayoutEffect(() => {
    const el = box.current!
    const watch = new ResizeObserver(() => setSize((old) => {
      const [width, height] = [el.clientWidth, el.clientHeight]
      return { width, height, tallest: old.width === width ? Math.max(old.tallest, height) : height }
    }))
    watch.observe(el)
    void document.fonts.ready.then(() => setFontsReady((n) => n + 1))
    return () => watch.disconnect()
  }, [])

  // Measure every row once at its even and at its heaviest setting, so no setting can run off the screen.
  useLayoutEffect(() => {
    if (!size.width) return
    widths.current = rowEls.current.slice(0, rows.length).map((el) => {
      const settings = [...el!.children] as HTMLElement[]
      settings.forEach((s, k) => s.style.setProperty('--lean', String(k / STEPS)))
      return settings.map((s) => s.offsetWidth || 1)
    })
    const evenWidths = widths.current.map((w) => w[STEPS / 2])
    const heavyWidths = widths.current.map((w) => w[STEPS])
    const room = size.width - gutter(wantOpen)
    const even = Math.min(
      size.width < 560 ? 40 : 84,
      ...evenWidths.map((w) => (room / w) * DRAWN),
      size.height / (rows.length * LEADING),
    )
    const widest = heavyWidths.map((w) => Math.min((room / w) * DRAWN, even * 1.95))
    // Rows of one phrase stay close in size, so the phrase still reads as one.
    const big = widest.map((b, r) => Math.min(b, 1.3 * Math.min(...widest.filter((_, o) => rows[o].phrase === rows[r].phrase))))
    fit.current = { ...size, even, big }
    const s = spring.current
    if (s.lean.length !== rows.length) { s.lean = rows.map(() => (still ? 0.5 : 0)); s.speed = rows.map(() => 0) }
    if (still || s.fit?.big.length !== rows.length) s.fit = { ...fit.current, big: [...big] }
    draw(true)
  }, [rows, size, fontsReady, wantOpen, lanes])

  function gutter(open: number) {
    return mix(size.width < 560 ? 20 : 34, 20 + lanes * laneGap, open)
  }

  // Eases the sizes in use toward the ones we want. True while there is still some way to go.
  function easeFit(share: number) {
    const [now, want] = [spring.current.fit, fit.current]
    if (!now || !want) return false
    const near = (a: number, b: number) => (Math.abs(b - a) < 0.05 ? b : mix(a, b, share))
    now.height = near(now.height, want.height)
    now.even = near(now.even, want.even)
    now.big = now.big.map((b, r) => near(b, want.big[r]))
    return now.height !== want.height || now.even !== want.even || now.big.some((b, r) => b !== want.big[r])
  }

  function draw(atRest: boolean) {
    const { fit: f, lean, open } = spring.current
    if (!f || lean.length !== rows.length) return
    const sizes = rows.map((_, r) => {
      const l = hold(lean[r], -0.03, 1.04)
      return l <= 0.5 ? mix(f.even * 0.78, f.even, l * 2) : mix(f.even, f.big[r], l * 2 - 1)
    })
    // When a few heavy words leave room, the light ones take it, so they stay easy to read.
    const light = rows.map((_, r) => Math.max(0, 1 - 2 * lean[r]))
    const spare = f.height - sizes.reduce((sum, s) => sum + s * LEADING, 0)
    const lightHeight = sizes.reduce((sum, s, r) => sum + s * LEADING * light[r], 0)
    const grow = lightHeight > 1 ? hold(spare / lightHeight, 0, 0.35) : 0
    sizes.forEach((s, r) => { sizes[r] = s * (1 + grow * light[r]) })
    // When many words are heavy, they give up size first, so the light ones never become too small to read.
    const total = sizes.reduce((sum, s) => sum + s * LEADING, 0)
    if (total > f.height) {
      const room = f.height / LEADING
      const small = Math.min(13.5, (room * 0.85) / rows.length)
      const share = (room - small * rows.length) / Math.max(1, total / LEADING - small * rows.length)
      sizes.forEach((s, r) => { sizes[r] = small + (s - small) * share })
    }
    const used = sizes.reduce((sum, s) => sum + s * LEADING, 0)
    const left = gutter(open)
    box.current!.toggleAttribute('data-moving', !atRest)
    let y = Math.max(0, (f.height - used) / 2)
    const middles: number[] = []
    rows.forEach((_, r) => {
      const el = rowEls.current[r]
      const drawn = sizes[r]
      if (el) {
        const l = hold(lean[r], 0, 1), scale = drawn / DRAWN, own = widths.current[r]
        el.style.transform = `translate(${left.toFixed(2)}px, ${y.toFixed(2)}px)`
        el.style.opacity = hold(0.68 + l * 0.9, 0.68, 1).toFixed(3)
        const settings = el.children as HTMLCollectionOf<HTMLElement>
        const side = Math.min(STEPS - 1, Math.floor(l * STEPS)), part = l * STEPS - side // between which two settings, and how far
        const wide = mix(own[side], own[side + 1], part), nearest = Math.round(l * STEPS)
        for (let k = 0; k <= STEPS; k++) {
          const s = settings[k].style
          // The heavier setting comes in over the lighter one, which leaves only once it is covered.
          const seen = atRest ? Number(k === nearest) : k === side + 1 ? over(part) : k === side ? hold(2 - part * 2, 0, 1) : 0
          const shown = seen > 0.004 ? 'visible' : 'hidden', set = String(atRest && k === nearest ? Number(l.toFixed(3)) : k / STEPS)
          if (s.visibility !== shown) s.visibility = shown
          if (s.getPropertyValue('--lean') !== set) s.setProperty('--lean', set)
          if (shown === 'hidden') continue
          s.opacity = seen.toFixed(3)
          s.transform = `scale(${(atRest ? scale : (scale * wide) / own[k]).toFixed(4)}, ${scale.toFixed(4)})`
        }
      }
      middles.push(y + (drawn * LEADING) / 2)
      y += drawn * LEADING
    })
    const threads = woven ?? [[]]
    threads.forEach((reading, t) => {
      const path = threadEls.current[t]
      if (!path) return
      const mine = t === threads.length - 1
      const rest = mix(3, 6 + t * laneGap, open)
      const touch = left - 7 - (threads.length - 1 - t) * 1.6 * open
      const bends = rows.map((row, r) => {
        const own = woven && reading[row.phrase] >= LEANED ? 1 : 0
        const now = hold((lean[r] - 0.5) * 2, 0, 1)
        return mix(rest, touch, woven ? mix(mine ? now : 0, own, open) : now)
      })
      const points = threadThrough(bends, middles, rest, f.height)
      path.setAttribute('d', lineThrough(points))
      if (mine) ply.current?.setAttribute('d', twist(points, 3, 1))
      path.style.opacity = String(mine ? 1 : open * 0.75)
    })
  }

  // One small spring per row. The frames stop as soon as everything has settled.
  useEffect(() => {
    if (hidden) return
    let frame = 0
    let last = performance.now()
    let settle = 0
    const goalFor = (t: number): Reading => waiting
      ? phrases.map((_, i) => 0.42 + 0.3 * Math.max(0, Math.sin(t / 330 - i * 0.9)))
      : between(readings, at.get())
    const step = (t: number) => {
      const s = spring.current
      const goal = goalFor(t)
      s.shownAt ||= t
      const dt = Math.min(0.032, Math.max(0.001, (t - last) / 1000))
      last = t
      let moving = waiting
      rows.forEach((row, r) => {
        const target = goal[row.phrase]
        if (still) { s.lean[r] = target; return }
        // When the verse first arrives, it fills in row by row from the top.
        if (t - s.shownAt < r * 80) { moving = true; return }
        if (held?.get()) {
          const was = s.lean[r]
          s.lean[r] = mix(was, target, 1 - Math.exp(-dt * 26))
          s.speed[r] = (s.lean[r] - was) / dt // so it goes on at the same speed when the finger lets go
          if (Math.abs(target - s.lean[r]) > 0.001) moving = true
          return
        }
        s.speed[r] += ((target - s.lean[r]) * (120 - r * 4) - s.speed[r] * 15) * dt
        s.lean[r] += s.speed[r] * dt
        if (Math.abs(s.speed[r]) > 0.002 || Math.abs(target - s.lean[r]) > 0.001) moving = true
      })
      if (easeFit(1 - Math.exp(-dt * 7))) moving = true
      if (still) s.open = wantOpen
      else {
        s.openSpeed += ((wantOpen - s.open) * 70 - s.openSpeed * 14) * dt
        s.open += s.openSpeed * dt
        if (Math.abs(s.openSpeed) > 0.002 || Math.abs(wantOpen - s.open) > 0.001) moving = true
      }
      draw(still)
      frame = moving && !(still && !waiting) ? requestAnimationFrame(step) : 0
      if (!frame) settle = window.setTimeout(() => draw(true), 120)
    }
    const wake = () => { clearTimeout(settle); if (!frame) { last = performance.now(); frame = requestAnimationFrame(step) } }
    wake()
    const stop = at.on('change', wake)
    return () => { stop(); clearTimeout(settle); cancelAnimationFrame(frame) }
  }, [rows, readings, at, held, waiting, hidden, woven, still, size, fontsReady])

  return (
    <div className="verse-type" ref={box} data-hidden={hidden || undefined} style={{ '--letters': letters } as CSSProperties}>
      <p className="sr-only">{phrases.map((p) => p.text).join(' ')}</p>
      <svg className="verse-type-threads" aria-hidden="true" width={size.width} height={size.height}>
        {(woven ?? [[]]).map((_, t, all) => (
          <path key={all.length - t} ref={(el) => { threadEls.current[t] = el }} data-mine={t === all.length - 1 || undefined} />
        ))}
        <path ref={ply} className="thread-ply" data-ply />
      </svg>
      {rows.map((row, r) => (
        <span key={`${row.phrase}-${row.text}`} ref={(el) => { rowEls.current[r] = el }} className="verse-type-row" aria-hidden="true">
          {Array.from({ length: STEPS + 1 }, (_, k) => <span key={k} style={{ lineHeight: LEADING }}>{row.text}</span>)}
        </span>
      ))}
    </div>
  )
}

// A smooth line from the top of the verse to the bottom that passes each row at its own distance from the words.
function threadThrough(xs: number[], ys: number[], rest: number, height: number): Point[] {
  const stops = [{ x: rest, y: -6 }, ...xs.map((x, i) => ({ x, y: ys[i] })), { x: rest, y: height + 6 }]
  const points: Point[] = []
  for (let i = 1; i < stops.length; i++) {
    const [from, to] = [stops[i - 1], stops[i]]
    const steps = Math.max(2, Math.round((to.y - from.y) / 5))
    for (let k = i === 1 ? 0 : 1; k <= steps; k++) {
      const t = k / steps
      points.push({ x: mix(from.x, to.x, t * t * (3 - 2 * t)), y: mix(from.y, to.y, t), nx: 1, ny: 0 })
    }
  }
  return points
}
