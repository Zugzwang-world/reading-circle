// The line of books. They hang from one thread; drag it, flick it, use the arrow keys, or tap a book.
// React draws the books once. While they move, one loop writes their positions straight to the page.
import { useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react'
import type { MouseEvent, PointerEvent, Ref } from 'react'
import { useReducedMotion } from 'motion/react'
import type { Book } from '../../engine/types'
import { routes } from '../../engine/router'
import { play } from '../../ui/sound'
import HangingBook from './HangingBook'
import { dyeBetween, dyeRoom } from './room'
import { dropped, hangAt, threadPath } from './strandShape'
import type { Room } from './strandShape'
import './Strand.css'
import { say, wordsLang } from '../../engine/words'

export type StrandHandle = { glideTo: (index: number) => void; coverOf: (index: number) => HTMLElement | null }
type Props = {
  books: Book[]
  focus: number
  opening: boolean // first visit: the thread drops in and strings the books
  finished: Record<string, number>
  knots: (book: Book) => number | undefined // sections said something about, or undefined when never opened
  onFocus: (index: number) => void
  onOpen: (index: number) => void
  onTravel?: (at: number) => void // where the line is, on every frame it moves
  ref: Ref<StrandHandle>
}

const wrap = (i: number, n: number) => ((i % n) + n) % n
// How much of the front book's weight is on the line: all of it at the middle, none halfway between two books.
const weightAt = (at: number) => { const off = 2 * Math.abs(at - Math.round(at)); return 1 - off * off }
const LOOPS_FROM = 7 // with fewer books than this the line has two ends; with more it closes into a circle

export default function Strand({ books, focus, opening, finished, knots, onFocus, onOpen, onTravel, ref }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const items = useRef<(HTMLLIElement | null)[]>([])
  const turners = useRef<(HTMLElement | null | undefined)[]>([]) // the part of each book that turns, and the shade over its cover
  const dims = useRef<(HTMLElement | null | undefined)[]>([])
  const line = useRef<SVGPathElement>(null)
  const still = useReducedMotion()
  const n = books.length
  const loops = n >= LOOPS_FROM

  // Everything that changes on every frame lives here, outside React.
  const m = useRef({ at: focus, speed: 0, target: focus, pull: 95, swing: 0, swingSpeed: 0, weight: 1, weightSpeed: 0, holding: false, frame: 0, last: 0, openedAt: 0, focus, told: focus, room: null as Room | null })
  const calls = useRef({ onFocus, onOpen, onTravel })
  calls.current = { onFocus, onOpen, onTravel }

  const offsetOf = (i: number) => {
    const raw = i - m.current.at
    return loops ? wrap(raw + n / 2, n) - n / 2 : raw
  }

  function measure() {
    const el = box.current
    const first = items.current[0]
    if (!el || !first) return
    const wide = el.clientWidth >= 900
    const style = getComputedStyle(el)
    m.current.room = {
      width: el.clientWidth, height: el.clientHeight, book: first.offsetWidth, wide,
      column: wide ? parseFloat(style.getPropertyValue('--strand-column')) * el.clientWidth : 0,
      margin: parseFloat(style.getPropertyValue('--strand-margin')) || 0,
    }
  }

  function draw(time: number) {
    const s = m.current
    const room = s.room
    if (!room) return
    calls.current.onTravel?.(s.at)
    const seconds = s.openedAt ? (time - s.openedAt) / 1000 : Infinity
    // The room takes the dye of the book coming to the front. On a long glide it goes straight to the last one.
    const a = Math.floor(s.at), near = (i: number) => books[loops ? wrap(i, n) : Math.max(0, Math.min(n - 1, i))].kind
    if (!s.holding && Math.abs(s.target - s.at) > 1.2) dyeRoom(near(Math.round(s.target)))
    else dyeBetween(near(a), near(a + 1), s.at - a)
    const points: { x: number; y: number }[] = []
    const heavy = (s.weight - weightAt(s.at)) * room.book * 0.13
    items.current.forEach((el, i) => {
      if (!el) return
      const offset = offsetOf(i)
      const away = Math.abs(offset)
      const h = hangAt(offset, room)
      // Where the circle closes, far from the middle, a book fades out on one side and in on the other.
      const seam = loops ? Math.min(1, Math.max(0, n / 2 - away)) : 1
      const shown = h.opacity * seam
      const offPage = h.x < -room.book || h.x > room.width + room.book
      el.style.visibility = shown < 0.01 || offPage ? 'hidden' : 'visible'
      if (shown < 0.01) return
      const down = seconds === Infinity ? 1 : dropped(seconds, Math.max(0, offset + 2))
      const y = h.y + heavy * Math.max(0, 1 - away * away) + (down < 1 ? (down - 1) * room.height * 0.9 : (down - 1) * 60)
      const swing = s.swing * (1 - 0.35 * Math.min(away, 1))
      el.style.transform = `translate3d(${(h.x - room.book / 2).toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${swing.toFixed(3)}deg) scale(${h.scale.toFixed(4)})`
      el.style.opacity = String(shown)
      el.style.zIndex = String(100 - Math.round(away * 10))
      // Written on the two elements that use them: a variable up here would restyle everything inside the book, every frame.
      const turning = turners.current[i], dim = dims.current[i]
      if (turning) turning.style.transform = `perspective(1150px) rotateY(${h.turn.toFixed(2)}deg)`
      if (dim) dim.style.opacity = (Math.min(away, 1.6) * 0.3).toFixed(3)
      if (!offPage && shown > 0.5 && h.x > room.column - 20) points.push({ x: h.x, y: down > 0.92 ? y : h.y - 24 })
    })
    points.sort((a, b) => a.x - b.x)
    const path = line.current
    if (path) {
      path.setAttribute('d', threadPath(points, room))
      const drawn = seconds >= 0.9 ? 1 : 1 - Math.pow(1 - seconds / 0.9, 3)
      path.style.strokeDasharray = drawn < 1 ? '1 1' : 'none'
      path.style.strokeDashoffset = String(1 - drawn)
    }
  }

  function step(time: number) {
    const s = m.current
    const dt = Math.min((time - s.last) / 1000 || 0.016, 0.032)
    s.last = time
    if (!s.holding) {
      // A spring pulls the nearest book to the middle.
      s.speed += (-s.pull * (s.at - s.target) - 1.76 * Math.sqrt(s.pull) * s.speed) * dt
      s.at += s.speed * dt
    }
    // The front book is the heavy one: the line gives when it arrives, bounces once or twice, and goes slack between two books.
    s.weightSpeed += (230 * (weightAt(s.at) - s.weight) - 11 * s.weightSpeed) * dt
    s.weight += s.weightSpeed * dt
    // The books hang, so they lag behind the thread and swing until they settle.
    const lean = Math.max(-9, Math.min(9, s.speed * 1.5))
    s.swingSpeed += (-90 * (s.swing - lean) - 6 * s.swingSpeed) * dt
    s.swing += s.swingSpeed * dt

    const middle = loops ? wrap(Math.round(s.at), n) : Math.max(0, Math.min(n - 1, Math.round(s.at)))
    if (middle !== s.focus) { s.focus = middle; if (s.holding) navigator.vibrate?.(6) } // a tick under the finger as each book comes to the front
    if (s.holding && Math.abs(s.speed) < 2.5) tell(s.focus) // a fast drag does not flash every book's words on the way past
    if (s.openedAt && time - s.openedAt > 3000) s.openedAt = 0

    const atRest = !s.holding && !s.openedAt && Math.abs(s.at - s.target) < 0.0008 && Math.abs(s.speed) < 0.004 && Math.abs(s.swing) < 0.02 && Math.abs(s.swingSpeed) < 0.05 && Math.abs(s.weight - 1) < 0.004 && Math.abs(s.weightSpeed) < 0.02
    if (atRest) { s.at = s.target; s.speed = 0; s.swing = 0; s.swingSpeed = 0; s.weight = 1; s.weightSpeed = 0 }
    draw(time)
    s.frame = atRest ? 0 : requestAnimationFrame(step)
  }
  const wake = () => {
    if (!m.current.frame) { m.current.last = performance.now(); m.current.frame = requestAnimationFrame(step) }
  }

  // The words and buttons below change once, as soon as it is known which book will stop at the front.
  function tell(index: number) {
    if (index !== m.current.told) { m.current.told = index; calls.current.onFocus(index) }
  }
  function moveTo(target: number, pull = 95) {
    const s = m.current
    s.pull = pull
    s.target = loops ? target : Math.max(0, Math.min(n - 1, target))
    tell(loops ? wrap(s.target, n) : s.target)
    if (still) { s.at = s.target; s.speed = 0 }
    wake()
  }
  const glideTo = (index: number) => moveTo(Math.round(m.current.at) + Math.round(offsetFrom(Math.round(m.current.at), index)))
  const offsetFrom = (from: number, index: number) => {
    const raw = index - (loops ? wrap(from, n) : from)
    return loops ? wrap(raw + Math.floor(n / 2), n) - Math.floor(n / 2) : raw
  }
  useImperativeHandle(ref, () => ({ glideTo, coverOf: (i) => items.current[i]?.querySelector<HTMLElement>('.bookcover') ?? null }))

  useLayoutEffect(() => {
    const s = m.current
    if (opening && !still && !s.openedAt) s.openedAt = performance.now()
    const refit = () => { measure(); draw(performance.now()) }
    refit()
    if (s.openedAt) wake()
    const watch = new ResizeObserver(refit)
    watch.observe(box.current!)
    return () => { watch.disconnect(); cancelAnimationFrame(s.frame); s.frame = 0 }
  }, [n])

  // Arrow keys work from anywhere on the shelf, as long as nobody is typing or in a dialog.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const on = e.target as HTMLElement
      if (e.metaKey || e.ctrlKey || e.altKey || on.closest('input, textarea, select, [role=listbox], [role=menu]') || document.querySelector('[role=dialog]')) return
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault()
        moveTo(Math.round(m.current.target) + (e.key === 'ArrowRight' ? 1 : -1))
        play('pluck')
      }
      if (e.key === 'Enter' && on === document.body) calls.current.onOpen(m.current.focus)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  // If the reader is on a book with the keyboard, the focus follows the book in the middle.
  useEffect(() => {
    if (box.current?.contains(document.activeElement)) items.current[focus]?.querySelector('a')?.focus({ preventScroll: true })
  }, [focus])

  // Dragging. `grip` remembers the press so a drag is never mistaken for a tap.
  const grip = useRef({ id: -1, x: 0, at: 0, moved: false, caught: false, trail: [] as { x: number; t: number }[] })
  const perBook = () => (m.current.room?.book ?? 240) * 0.8

  const speedOf = (trail: { x: number; t: number }[]) => { const a = trail[0], b = trail.at(-1)!; return -(b.x - a.x) / perBook() / Math.max((b.t - a.t) / 1000, 0.008) }

  function onPointerDown(e: PointerEvent) {
    if (e.button !== 0 || !e.isPrimary) return
    grip.current.moved = false
    // The outer edge belongs to the phone's own back swipe.
    if (e.pointerType === 'touch' && (e.clientX < 14 || e.clientX > innerWidth - 14)) return
    const s = m.current
    grip.current = { id: e.pointerId, x: e.clientX, at: s.at, moved: false, caught: Math.abs(s.speed) > 0.6 || Math.abs(s.at - s.target) > 0.06, trail: [{ x: e.clientX, t: e.timeStamp }] }
    if (grip.current.caught) { s.holding = true; s.speed = 0 } // a line in flight stops dead under the finger
    if (!still) s.weightSpeed += 2.2 // and it gives a little at every touch
    wake()
  }
  function onPointerMove(e: PointerEvent) {
    const g = grip.current
    if (g.id !== e.pointerId) return
    const s = m.current
    if (!g.moved && Math.abs(e.clientX - g.x) < (g.caught ? 2 : 6)) return
    if (!g.moved) { g.moved = true; g.x = e.clientX; g.at = s.at; s.holding = true; box.current?.setPointerCapture(e.pointerId); box.current?.setAttribute('data-held', '') }
    let at = g.at - (e.clientX - g.x) / perBook()
    if (!loops) at = at < 0 ? at * 0.3 : at > n - 1 ? n - 1 + (at - n + 1) * 0.3 : at
    g.trail.push({ x: e.clientX, t: e.timeStamp })
    while (g.trail.length > 2 && e.timeStamp - g.trail[0].t > 80) g.trail.shift()
    s.speed = speedOf(g.trail)
    s.at = at
    wake()
  }
  function onPointerEnd(e: PointerEvent) {
    const g = grip.current
    if (g.id !== e.pointerId) return
    g.id = -1
    const s = m.current
    s.holding = false
    if (!g.moved) { if (g.caught) { g.moved = true; moveTo(Math.round(s.at)) } return } // caught and let go: it settles here, and nothing opens
    box.current?.removeAttribute('data-held')
    if (e.timeStamp - g.trail.at(-1)!.t > 90) s.speed = 0 // held still before letting go
    // A flick keeps the finger's speed and runs down over a few books, always at least one. A slow drag settles on the nearest.
    const thrown = Math.abs(s.speed) > 0.9
    let to = Math.round(s.at + Math.max(-4, Math.min(4, s.speed * 0.26)))
    if (thrown && Math.sign(to - s.at) !== Math.sign(s.speed)) to += Math.sign(s.speed)
    moveTo(to, thrown ? 52 : 95)
    play('pluck')
  }

  // Sideways scrolling on a trackpad moves the line too, and settles when the fingers stop.
  useEffect(() => {
    const el = box.current!
    let settle: ReturnType<typeof setTimeout> | undefined
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      const s = m.current
      s.target += e.deltaX / perBook()
      if (!loops) s.target = Math.max(0, Math.min(n - 1, s.target))
      clearTimeout(settle)
      settle = setTimeout(() => moveTo(Math.round(s.target)), 140)
      wake()
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => { el.removeEventListener('wheel', onWheel); clearTimeout(settle) }
  }, [n])

  function onTap(e: MouseEvent, index: number) {
    if (e.metaKey || e.ctrlKey) return
    e.preventDefault()
    if (grip.current.moved && e.detail) { grip.current.moved = false; return }
    if (index === m.current.focus) onOpen(index)
    else { glideTo(index); play('pluck') }
  }

  return (
    <div ref={box} className="strand" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd}>
      <svg className="strand-thread" aria-hidden="true"><path ref={line} data-thread="" pathLength={1} /></svg>
      <ul className="strand-books" aria-label={say('Books. Use the left and right arrow keys to move, Enter to open.')}>
        {books.map((book, i) => (
          <li key={book.id} ref={(el) => { items.current[i] = el; turners.current[i] = el?.querySelector<HTMLElement>('.hangbook'); dims.current[i] = el?.querySelector<HTMLElement>('.hangbook-dim') }} className="strand-item" data-kind={book.kind} data-focus={i === focus || undefined}>
            <a href={`#${routes.book(book.id)}`} draggable={false} tabIndex={i === focus ? 0 : -1} onClick={(e) => onTap(e, i)} aria-label={`${say(book.title)}. ${say(book.author)}`}>
              <HangingBook book={book} finished={!!finished[book.id]} knots={knots(book)} title={say(book.title)} lang={wordsLang()} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
