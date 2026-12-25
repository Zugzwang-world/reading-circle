// The thread in the corner. It hangs still until something waits, then a knot slides down it and it swings.
// Pull it (tap, or drag it down) and a small cloth note unrolls.
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'
import type { Notice } from '../../engine/types'
import { readNotice } from '../../engine/store'
import { follow } from '../../engine/notices'
import { play } from '../sound'
import { Knot } from '../../thread'
import { along, hanging } from './tangle'
import ClothNote from './ClothNote'
import { say } from '../../engine/words'

const REST = 30 // how far it hangs with nothing on it
const TUGGED = 78 // and with a knot waiting
const TUCKED = 36 // on the reading page a waiting knot stays inside the top bar, clear of the words
const PULL = 34 // drag this much further and it opens
const swing = { type: 'spring', stiffness: 110, damping: 4.5, mass: 0.7 } as const
const drop = { type: 'spring', stiffness: 150, damping: 9, mass: 0.8 } as const

export default function HangingThread({ waiting, quiet }: { waiting: Notice[]; quiet: boolean }) {
  const still = useReducedMotion()
  const [open, setOpen] = useState(false)
  const first = waiting[0]
  const hangs = quiet ? TUCKED : TUGGED
  const held = useRef<{ x: number; y: number; moved: boolean } | null>(null)

  // The free end of the thread, measured from where it is tied. The middle trails behind, which is what makes it a thread.
  const x = useMotionValue(0)
  const y = useMotionValue(REST)
  const slide = useMotionValue(0)
  const shape = useTransform(() => hanging({ x: x.get(), y: y.get() }, 3))
  const line = useTransform(() => shape.get().line)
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
      play('tug')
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
    if (first && !open) animate(y, hangs, still ? { duration: 0 } : drop)
  }, [hangs])

  const letGo = (pulled: boolean) => {
    held.current = null
    animate(y, pulled ? TUGGED : hangs, still ? { duration: 0 } : drop)
    if (still) x.set(0)
    else animate(x, 0, { ...swing, velocity: 90 })
    if (pulled) { play('pluck'); setOpen(true) }
  }

  const close = () => {
    setOpen(false)
    animate(y, hangs, still ? { duration: 0 } : drop)
    if (!still) animate(x, 0, { ...swing, velocity: 120 })
  }

  return (
    <div className="hangingThread" data-quiet={quiet || undefined}>
      <svg className="hangingThread-line" width="1" height="1" aria-hidden>
        <motion.path d={line} className="hangingThread-strand" />
        <motion.path d={ply} className="hangingThread-ply" />
        {!first && <motion.path d={tassel} className="hangingThread-tassel" />}
        {waiting[2] && <Riding at={third} r={3.6} />}
        {waiting[1] && <Riding at={second} r={4.6} />}
        {first && <Riding at={knot} r={8.5} />}
      </svg>
      {first && !open && (
        <motion.button
          type="button"
          className="hangingThread-pull"
          style={{ x, y }}
          aria-label={waiting.length > 1 ? say('{n} things are waiting. Pull the thread', { n: waiting.length }) : say('Something is waiting. Pull the thread')}
          onClick={(e) => { if (e.detail === 0) letGo(true) }}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); held.current = { x: e.clientX, y: e.clientY, moved: false } }}
          onPointerMove={(e) => {
            const from = held.current
            if (!from) return
            const dy = e.clientY - from.y
            if (Math.abs(dy) > 5) from.moved = true
            // The further it is pulled, the harder it pulls back.
            x.set((e.clientX - from.x) * 0.55)
            y.set(hangs + (dy > 0 ? 90 * (1 - Math.exp(-dy / 90)) : dy * 0.3))
          }}
          onPointerUp={() => { const from = held.current; if (from) letGo(!from.moved || y.get() > hangs + PULL) }}
          onPointerCancel={() => letGo(false)}
        />
      )}
      <AnimatePresence>
        {first && open && (
          <ClothNote
            key={first.id}
            notice={first}
            more={waiting.length - 1}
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
function Riding({ at, r }: { at: MotionValue<{ x: number; y: number }>; r: number }) {
  const x = useTransform(() => at.get().x)
  const y = useTransform(() => at.get().y)
  return <motion.g style={{ x, y }}><Knot x={0} y={0} r={r} /></motion.g>
}
