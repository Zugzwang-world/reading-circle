// The line of books. They hang from one thread; drag it, flick it, use the arrow keys, or tap a book.
// React draws the books once. While they move, one loop writes their positions straight to the page.
import { useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react'
import type { CSSProperties, MouseEvent, PointerEvent, Ref } from 'react'
import { useReducedMotion } from 'motion/react'
import type { Book } from '../../engine/types'
import { routes } from '../../engine/router'
import { play } from '../../ui/sound'
import HangingBook from './HangingBook'
import { dropped, hangAt, threadPath } from './strandShape'
import type { Room } from './strandShape'
import './Strand.css'
import { say } from '../../engine/words'

export type StrandHandle = { glideTo: (index: number) => void; coverOf: (index: number) => HTMLElement | null }
type Props = {
  books: Book[]
  focus: number
  opening: boolean // first visit: the thread drops in and strings the books
  finished: Record<string, number>
  knots: (book: Book) => number | undefined // sections said something about, or undefined when never opened
  onFocus: (index: number) => void
  onOpen: (index: number) => void
  ref: Ref<StrandHandle>
}

const wrap = (i: number, n: number) => ((i % n) + n) % n
const LOOPS_FROM = 7 // with fewer books than this the line has two ends; with more it closes into a circle

export default function Strand({ books, focus, opening, finished, knots, onFocus, onOpen, ref }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const items = useRef<(HTMLLIElement | null)[]>([])
  const line = useRef<SVGPathElement>(null)
  const still = useReducedMotion()
  const n = books.length
  const loops = n >= LOOPS_FROM

  // Everything that changes on every frame lives here, outside React.
  const m = useRef({ at: focus, speed: 0, target: focus, swing: 0, swingSpeed: 0, holding: false, frame: 0, last: 0, openedAt: 0, focus, room: null as Room | null })
  const calls = useRef({ onFocus, onOpen })
  calls.current = { onFocus, onOpen }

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
    const seconds = s.openedAt ? (time - s.openedAt) / 1000 : Infinity
    const points: { x: number; y: number }[] = []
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
      const y = h.y + (down < 1 ? (down - 1) * room.height * 0.9 : (down - 1) * 60)
      const swing = s.swing * (1 - 0.35 * Math.min(away, 1))
      el.style.transform = `translate3d(${(h.x - room.book / 2).toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${swing.toFixed(3)}deg) scale(${h.scale.toFixed(4)})`
      el.style.opacity = String(shown)
      el.style.zIndex = String(100 - Math.round(away * 10))
      el.style.setProperty('--turn', `${h.turn.toFixed(2)}deg`)
      el.style.setProperty('--dim', String(Math.min(away, 1.6) * 0.3))
      if (!offPage && shown > 0.5) points.push({ x: h.x, y: down > 0.92 ? y : h.y - 24 })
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
      s.speed += (-95 * (s.at - s.target) - 17 * s.speed) * dt
      s.at += s.speed * dt
    }
    // The books hang, so they lag behind the thread and swing until they settle.
    const lean = Math.max(-9, Math.min(9, s.speed * 1.5))
    s.swingSpeed += (-90 * (s.swing - lean) - 6 * s.swingSpeed) * dt
    s.swing += s.swingSpeed * dt

    const middle = loops ? wrap(Math.round(s.at), n) : Math.max(0, Math.min(n - 1, Math.round(s.at)))
    if (middle !== s.focus) { s.focus = middle; calls.current.onFocus(middle) }
    if (s.openedAt && time - s.openedAt > 3000) s.openedAt = 0

    const atRest = !s.holding && !s.openedAt && Math.abs(s.at - s.target) < 0.0008 && Math.abs(s.speed) < 0.004 && Math.abs(s.swing) < 0.02 && Math.abs(s.swingSpeed) < 0.05
    if (atRest) { s.at = s.target; s.speed = 0; s.swing = 0; s.swingSpeed = 0 }
    draw(time)
    s.frame = atRest ? 0 : requestAnimationFrame(step)
  }
  const wake = () => {
    if (!m.current.frame) { m.current.last = performance.now(); m.current.frame = requestAnimationFrame(step) }
  }

  function moveTo(target: number) {
    const s = m.current
    s.target = loops ? target : Math.max(0, Math.min(n - 1, target))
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
  const grip = useRef({ id: -1, x: 0, at: 0, moved: false, lastX: 0, lastT: 0 })
  const perBook = () => (m.current.room?.book ?? 240) * 0.8

  function onPointerDown(e: PointerEvent) {
    if (e.button !== 0) return
    grip.current = { id: e.pointerId, x: e.clientX, at: m.current.at, moved: false, lastX: e.clientX, lastT: e.timeStamp }
  }
  function onPointerMove(e: PointerEvent) {
    const g = grip.current
    if (g.id !== e.pointerId) return
    const s = m.current
    if (!g.moved && Math.abs(e.clientX - g.x) < 7) return
    if (!g.moved) { g.moved = true; s.holding = true; box.current?.setPointerCapture(e.pointerId); box.current?.setAttribute('data-held', '') }
    let at = g.at - (e.clientX - g.x) / perBook()
    if (!loops) at = at < 0 ? at * 0.3 : at > n - 1 ? n - 1 + (at - n + 1) * 0.3 : at
    const dt = Math.max((e.timeStamp - g.lastT) / 1000, 0.004)
    s.speed = s.speed * 0.6 + (-(e.clientX - g.lastX) / perBook() / dt) * 0.4
    s.at = at
    g.lastX = e.clientX
    g.lastT = e.timeStamp
    wake()
  }
  function onPointerEnd(e: PointerEvent) {
    const g = grip.current
    if (g.id !== e.pointerId) return
    g.id = -1
    if (!g.moved) return
    const s = m.current
    s.holding = false
    box.current?.removeAttribute('data-held')
    if (e.timeStamp - g.lastT > 90) s.speed = 0 // held still before letting go
    // A flick carries on for a few books; a slow drag settles on the nearest one.
    const carry = Math.max(-4, Math.min(4, s.speed * 0.24))
    moveTo(Math.round(s.at + carry))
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
    if (grip.current.moved) { grip.current.moved = false; return }
    if (index === m.current.focus) onOpen(index)
    else { glideTo(index); play('pluck') }
  }

  return (
    <div ref={box} className="strand" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd}>
      <svg className="strand-thread" aria-hidden="true"><path ref={line} data-thread="" pathLength={1} /></svg>
      <ul className="strand-books" aria-label={say('Books. Use the left and right arrow keys to move, Enter to open.')}>
        {books.map((book, i) => (
          <li key={book.id} ref={(el) => { items.current[i] = el }} className="strand-item" data-kind={book.kind} data-focus={i === focus || undefined} style={{ '--turn': '0deg' } as CSSProperties}>
            <a href={`#${routes.book(book.id)}`} draggable={false} tabIndex={i === focus ? 0 : -1} onClick={(e) => onTap(e, i)} aria-label={say('{title}, by {author}', { title: say(book.title), author: say(book.author) })}>
              <HangingBook book={book} finished={!!finished[book.id]} knots={knots(book)} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
