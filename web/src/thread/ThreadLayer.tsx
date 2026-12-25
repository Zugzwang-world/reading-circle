// The thread is never cut. While one screen gives way to the next, this layer takes the thread from the first,
// carries it over as a loose rope, and lays it exactly where the next screen draws its own. Then it steps aside.
// A screen that marks no thread (see ends.ts) simply fades, and nothing here ever waits for or blocks a touch.
import { useEffect, useId, useLayoutEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { BEAD, BeadBody, BeadPaint } from './Bead'
import { beadsOn, hiddenBehind, lengthOf, measure, riderOn, solid, threadOf, type Ends, type Rider, type Round } from './ends'
import { Rope } from './rope'
import { lineThrough, twist, walk, type Point } from './yarn'

type Level = 'screen' | 'stage' // whole screens, and the stages inside the reading room
let take: ((level: Level) => void) | undefined

const LONGEST = 0.7 // seconds, from the touch to the thread at rest
const TRAVEL = 0.4 // and never less than this from the moment the next screen's thread is known
const LET_GO = 0.25 // a screen that has shown no thread for this long has none
const EMPTY = 1.2 // the next screen's file never came
const FADE = 0.09
const COME_OUT = 0.2 // a thread that hung behind something is drawn out from both its sides in this time

// Say that `name` changed. The element that fades carries data-screen with the same level.
export function useCarriedThread(level: Level, name: string) {
  const before = useRef(name)
  // Before the browser paints and before the page scrolls to its top, so the thread is still where it was seen.
  useLayoutEffect(() => {
    if (before.current === name) return
    before.current = name
    take?.(level)
  }, [level, name])
}

// The parts of the line that nothing covers.
function outside(line: Point[], covered: (p: Point) => boolean): Point[][] {
  const lengths: Point[][] = [[]]
  for (const p of line) {
    if (covered(p)) { if (lengths[lengths.length - 1].length) lengths.push([]) }
    else lengths[lengths.length - 1].push(p)
  }
  return lengths.filter((part) => part.length > 1)
}

export function ThreadLayer() {
  const still = useReducedMotion()
  const layer = useRef<SVGSVGElement>(null)
  const bead = useRef<SVGGElement>(null)
  const paint = `carried${useId().replace(/[^a-zA-Z0-9]/g, '')}`

  useEffect(() => {
    const svg = layer.current
    if (!svg) return
    const [shade, yarn, ply] = svg.querySelectorAll<SVGPathElement>(':scope > path')
    const held = new Set<Element>() // threads this layer is standing in for
    let rope: Rope | null = null
    let frame = 0, began = 0, last = 0, landing = 0, leaving = 0, shown = 0, width = 3, length = 0
    let from: Element | undefined, level: Level = 'screen', next: Ends | null = null, behind: DOMRect | null = null
    let rider: Rider | null = null, size = 0 // the companion, when it rides along on the thread

    const hold = (el: Element) => { el.setAttribute('data-thread-held', ''); held.add(el) }
    const release = () => { held.forEach((el) => el.removeAttribute('data-thread-held')); held.clear() }
    const stop = () => {
      cancelAnimationFrame(frame)
      release()
      frame = 0; rope = null; next = null; rider = null; from = undefined
      svg.removeAttribute('data-carrying')
    }

    const draw = (opacity: number, beads: Round[] = [], cover: DOMRect | null = null, share = 0) => {
      const under = (p: Point) => !!cover && p.y > cover.top && p.y < cover.bottom && Math.abs(p.x - cover.left - cover.width / 2) < (cover.width / 2) * share
      const covered = (p: Point) => under(p) || beads.some((b) => Math.hypot(p.x - b.x, p.y - b.y) < b.r)
      const lengths = outside(walk(rope!.path(), Math.max(3, width * 1.5)).points, covered)
      const d = lengths.map(lineThrough).join('')
      shade.setAttribute('d', d)
      yarn.setAttribute('d', d)
      ply.setAttribute('d', lengths.map((line) => twist(line, width, 1)).join(''))
      shade.setAttribute('transform', `translate(${width * 0.22} ${width * 0.42})`)
      for (const path of [shade, yarn]) path.setAttribute('stroke-width', width.toFixed(2))
      ply.setAttribute('stroke-width', Math.max(0.6, width * 0.26).toFixed(2))
      svg.style.opacity = opacity.toFixed(3)
    }

    // The bead keeps its place on the thread, then slides to where the next screen's own bead sits, and grows to its size.
    const ride = (done: number, dt: number) => {
      const screen = next?.el.closest('[data-screen]')
      const to = next && screen && riderOn(next.line, screen)
      if (to && !leaving && !held.has(to.el)) hold(to.el)
      const slide = 1 - (1 - Math.min(1, done / 0.8)) ** 3
      const end = to ? (rope!.isTurned ? 1 - to.share : to.share) : rider!.share
      const on = rope!.along(rider!.share + (end - rider!.share) * slide)
      const home = to ? Math.max(0, (done - 0.6) / 0.4) ** 2 : 0
      const x = on.x + ((to?.x ?? on.x) - on.x) * home, y = on.y + ((to?.y ?? on.y) - on.y) * home
      size += ((next ? to?.r ?? 0 : rider!.r) - size) * Math.min(1, dt * 11)
      if (done === 1 && to) size = to.r
      bead.current!.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(size / BEAD).toFixed(3)})`)
    }

    const step = (now: number) => {
      frame = requestAnimationFrame(step)
      const age = (now - began) / 1000, dt = Math.max(0, now - last) / 1000
      last = now
      const screen = [...document.querySelectorAll(`[data-screen=${level}]`)].find((el) => el !== from)

      if (!shown && screen?.firstElementChild) shown = now
      const waited = shown ? (now - shown) / 1000 : 0
      const travelled = landing ? (now - landing) / 1000 : 0
      const whole = Math.max(LONGEST - (landing - began) / 1000, TRAVEL)
      const done = Math.min(1, travelled / whole)

      const more = { length, share: leaving ? 0 : (1 - Math.min(1, done * 1.25)) ** 2 }
      next = next?.el.isConnected ? measure(next.el, more) : screen && !leaving ? threadOf(screen, more) : null
      // The companion's short thread is often replaced at once by a long one, so give that a moment.
      if (next && !landing && waited < 0.16 && next.el.getAttribute('data-thread') === 'bead') next = null
      if (next && !leaving) {
        // A thread that was swapped for another on the way is a new journey.
        if (!held.has(next.el)) { hold(next.el); landing = now }
      } else if (!leaving && (waited > LET_GO || age > EMPTY)) {
        release()
        leaving = now
        rope!.letGo({ x: innerWidth / 2, y: innerHeight * 1.6 }, innerWidth) // it drops away
      }

      // In the last moments the springs give way to the exact place, so the two threads are one when they swap.
      const sure = Math.max(0, (done - 0.62) / 0.38) ** 2
      const gap = rope!.move(dt, next?.line ?? null, leaving && next ? 1 : sure)
      if (next) width += (next.width - width) * Math.min(1, dt * 12)

      if (!leaving && next && screen && gap < 0.6 && (done === 1 || solid(next.el, screen) > 0.98)) { release(); leaving = now; width = next.width }
      const gone = leaving ? (now - leaving) / 1000 / (next ? FADE : FADE * 2.5) : 0
      if (gone >= 1) return stop()
      if (rider) ride(done, dt)
      const goingIn = Math.min(1, Math.max(0, (done - 0.55) / 0.35))
      const [cover, share] = next && goingIn ? [hiddenBehind(next.el), goingIn] : [behind, Math.max(0, 1 - age / COME_OUT)]
      draw(1 - gone, screen ? beadsOn(screen) : [], cover, share)
    }

    take = (which) => {
      const screen = document.querySelector(`[data-screen=${which}]`)
      const seen = screen && threadOf(screen)
      if (!screen || (!rope && (!seen || solid(seen.el, screen) < 0.5))) return
      // Another touch while the thread is still in the air: it goes on from wherever it is.
      release()
      if (!rope) { rope = new Rope(seen!.line); width = seen!.width }
      if (seen) hold(seen.el)
      if (!rider && seen) { rider = riderOn(seen.line, screen); size = rider?.r ?? 0 }
      if (rider) { hold(rider.el); bead.current!.setAttribute('transform', `translate(${rider.x} ${rider.y}) scale(${size / BEAD})`) }
      bead.current!.style.display = rider ? '' : 'none'
      from = screen; level = which; next = null; landing = leaving = shown = 0
      length = lengthOf(rope.at)
      behind = seen && hiddenBehind(seen.el)
      rope.letGo({ x: innerWidth / 2, y: innerHeight * 0.55 }, innerWidth)
      began = last = performance.now()
      svg.setAttribute('data-carrying', '')
      draw(1, [], behind, 1)
      if (!frame) frame = requestAnimationFrame(step)
    }
    return () => { take = undefined; stop() }
  }, [still])

  if (still) return null
  return (
    <svg ref={layer} className="thread-layer" aria-hidden="true">
      <path className="thread-shade" /><path className="thread-layer-yarn" /><path className="thread-ply thread-layer-ply" />
      <BeadPaint id={paint} />
      <g ref={bead}><BeadBody paint={paint} /></g>
    </svg>
  )
}
