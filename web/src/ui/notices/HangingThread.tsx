// The thread in the corner. It hangs still until something waits, then a knot slides down it and it swings.
// Pull it (tap, or drag it down) and it stretches, gives, and a small folded cloth comes undone under your finger.
import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'
import type { Notice } from '../../engine/types'
import { readNotice } from '../../engine/store'
import { follow } from '../../engine/notices'
import { play } from '../sound'
import { Knot } from '../../thread'
import { along, hanging } from './tangle'
import ClothNote from './ClothNote'
import { say } from '../../engine/words'
import { buzz, stretch } from './feel'

const REST = 30 // how far it hangs with nothing on it
const TUGGED = 78 // and with a knot waiting
const TUCKED = 36 // on the reading page a waiting knot stays inside the top bar, clear of the words
const GIVES = 62 // stretched this much further, it gives and the note opens
const PULL = 26 // let go after this much and it opens too
const FLICK = 420 // pixels a second
const swing = { type: 'spring', stiffness: 110, damping: 4.5, mass: 0.7 } as const
const drop = { type: 'spring', stiffness: 150, damping: 9, mass: 0.8 } as const

export default function HangingThread({ waiting, quiet }: { waiting: Notice[]; quiet: boolean }) {
  const still = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [out, setOut] = useState(false) // the cloth is off its knot until it has folded up again
  const first = waiting[0]
  const hangs = quiet ? TUCKED : TUGGED
  // from: where the finger would be if the thread had not moved, so a thread caught in mid swing does not jump.
  const held = useRef<{ id: number; fromX: number; fromY: number; downX: number; downY: number; moved: boolean; opened: boolean } | null>(null)

  // The free end of the thread, measured from where it is tied. The middle trails behind, which is what makes it a thread.
  const x = useMotionValue(0)
  const y = useMotionValue(REST)
  const slide = useMotionValue(0)
  const shape = useTransform(() => hanging({ x: x.get(), y: y.get() }, 3))
  const line = useTransform(() => shape.get().line)
  const thin = useTransform(y, [TUGGED, TUGGED + 110], [3, 1.9]) // stretched thread is thinner
  const grip = useMotionValue(1)
  // What hangs from it swings after it, on its own time.
  const lean = useTransform(x, (v) => Math.max(-34, Math.min(34, v * 0.55)))
  const turn = useSpring(lean, { stiffness: 130, damping: 6, mass: 0.9 })
  const ply = useTransform(() => shape.get().ply)
  const knot = useTransform(() => along({ x: x.get(), y: y.get() }, slide.get()))
  const second = useTransform(() => along({ x: x.get(), y: y.get() }, slide.get() * 0.78))
  const third = useTransform(() => along({ x: x.get(), y: y.get() }, slide.get() * 0.62))

  // A few loose ends below the thread, always hanging the way the thread hangs.
  const tassel = useTransform(() => [-3.4, -1.2, 1.2, 3.4].map((s) => `M${x.get()} ${y.get()} q${s * 0.4} 5 ${s} 11`).join(' '))

  useEffect(() => {
    if (!first) {
      setOpen(false)
      if (still) { y.set(REST); slide.set(0); return }
      animate(y, REST, drop)
      animate(slide, 0, { duration: 0.3 })
      return
    }
    if (still) { y.set(hangs); slide.set(1); return }
    // A moment for the screen to arrive, then the tug.
    const later = setTimeout(() => {
      if (held.current) return
      play('tug')
      buzz(8)
      animate(slide, 1, { duration: 0.55, ease: [0.5, 0, 0.9, 0.6] })
      animate(y, hangs, { ...drop, delay: 0.42, velocity: 420 })
      animate(x, 0, { ...swing, delay: 0.42, velocity: 210 })
    }, 1100)
    return () => clearTimeout(later)
  }, [first?.id, still])

  // Moving to another page changes how far it hangs, without tugging again.
  const settled = useRef(hangs)
  useEffect(() => {
    if (settled.current === hangs) return
    settled.current = hangs
    if (first && !open && !held.current) animate(y, hangs, still ? { duration: 0 } : drop)
  }, [hangs])

  // The springs start at the speed the finger left them with.
  const swingBack = (to: number) => {
    animate(y, to, still ? { duration: 0 } : drop)
    animate(x, 0, still ? { duration: 0 } : swing)
    grip.set(1)
  }
  const undo = () => { play('pluck'); buzz([8, 30, 14]); setOut(true); setOpen(true) }
  const close = () => { held.current = null; setOpen(false); swingBack(hangs) }

  // The knot and the open note are held the same way.
  const hold = {
    onPointerDown: (e: PointerEvent) => {
      if (held.current || (e.target as Element).closest('.kit-button')) return
      e.currentTarget.setPointerCapture(e.pointerId)
      x.stop(); y.stop()
      grip.set(1.16)
      buzz(6)
      held.current = { id: e.pointerId, fromX: e.clientX - x.get(), fromY: e.clientY - y.get(), downX: e.clientX, downY: e.clientY, moved: false, opened: open }
    },
    onPointerMove: (e: PointerEvent) => {
      const h = held.current
      if (h?.id !== e.pointerId) return
      if (Math.hypot(e.clientX - h.downX, e.clientY - h.downY) > 6) h.moved = true
      const rest = h.opened ? TUGGED : hangs, down = e.clientY - h.fromY - rest
      x.set(stretch(e.clientX - h.fromX, 150))
      y.set(rest + (down > 0 ? stretch(down, 190) : Math.max(-rest + 6, down))) // up is slack, so it only follows
      if (!open && y.get() > rest + GIVES) undo()
    },
    onPointerUp: (e: PointerEvent) => {
      const h = held.current
      if (h?.id !== e.pointerId) return
      held.current = null
      const up = y.getVelocity() < -FLICK || y.get() < TUGGED - 44, aside = x.getVelocity() > FLICK * 1.4 || x.get() > 70
      // The open note goes away with a flick up, or off the near edge.
      if (h.opened) return h.moved && (up || aside) ? close() : swingBack(TUGGED)
      const opens = open || !h.moved || y.get() > hangs + PULL
      swingBack(opens ? TUGGED : hangs)
      if (opens && !open) undo()
    },
    onPointerCancel: () => { if (held.current) { held.current = null; swingBack(open ? TUGGED : hangs) } },
  }

  return (
    <div className="hangingThread" data-quiet={quiet || undefined}>
      <svg className="hangingThread-line" width="1" height="1" aria-hidden>
        <motion.path d={line} className="hangingThread-strand" style={{ strokeWidth: thin }} />
        <motion.path d={ply} className="hangingThread-ply" />
        {!first && <motion.path d={tassel} className="hangingThread-tassel" />}
        {waiting[2] && <Riding at={third} r={3.6} />}
        {waiting[1] && <Riding at={second} r={4.6} />}
        {first && <Riding at={knot} r={8.5} grip={grip} />}
      </svg>
      {first && !out && !quiet && <motion.span className="hangingThread-tag" aria-hidden style={{ x, y, rotate: turn, scale: grip, opacity: slide }} />}
      {first && (
        <motion.button
          type="button"
          className="hangingThread-pull"
          style={{ x, y }}
          tabIndex={open ? -1 : 0}
          aria-hidden={open}
          aria-label={waiting.length > 1 ? say('{n} things are waiting. Pull the thread', { n: waiting.length }) : say('Something is waiting. Pull the thread')}
          onClick={(e) => { if (e.detail === 0 && !open) { swingBack(TUGGED); undo() } }}
          {...hold}
        />
      )}
      <AnimatePresence onExitComplete={() => setOut(false)}>
        {first && open && (
          <ClothNote
            key={first.id}
            notice={first}
            more={waiting.length - 1}
            hang={{ x, y, turn }}
            hold={hold}
            onGo={() => { readNotice(first.id); setOpen(false); follow(first.to) }}
            onLater={() => { readNotice(first.id); close() }}
            onClose={close}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

// A knot that stays on the thread wherever the thread swings.
function Riding({ at, r, grip }: { at: MotionValue<{ x: number; y: number }>; r: number; grip?: MotionValue<number> }) {
  const x = useTransform(() => at.get().x)
  const y = useTransform(() => at.get().y)
  return <motion.g style={{ x, y, scale: grip }}><Knot x={0} y={0} r={r} /></motion.g>
}
