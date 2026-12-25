// Where the glass tube is, and whether its end is in the dark middle of the flame. Distances are in the scene's units.
import { useEffect, useRef, useState } from 'react'
import { animate, useMotionValue, useReducedMotion } from 'motion/react'
import { play } from '../../../ui/sound'
import { WIDE } from '../route'

// The tube as it sits when its end is in the dark middle, its far end, and the place a hand holds it.
export const TUBE = { path: 'M150 292L234 222Q244 213 258 213H284Q300 213 300 197V150', far: { x: 300, y: 150 }, grip: { x: 262, y: 213 } }
const REST = { x: 42, y: -76 } // how far away it waits
const CLOSE = 24 // near enough for the end to slip into the dark part
const LIGHTS_AFTER = 1100 // the vapour has to reach the far end first
const LOOK = 2600 // then the two flames have the dark room to themselves for a moment

export function useTube() {
  const scene = useRef<SVGGElement>(null)
  const x = useMotionValue(REST.x), y = useMotionValue(REST.y)
  const [inPlace, setInPlace] = useState(false)
  const [inHand, setInHand] = useState(false)
  const [justLit, setJustLit] = useState(false)
  const still = !!useReducedMotion()
  const dragged = useRef(false)

  const letGo = (near: boolean) => {
    const to = near ? { x: 0, y: 0 } : REST
    const how = still ? { duration: 0 } : { type: 'spring' as const, stiffness: 260, damping: 20 }
    animate(x, to.x, how)
    animate(y, to.y, how)
    setInPlace(near)
    setInHand(false)
  }

  // In the dark middle: the vapour sets off along the tube, the far end lights, and a little later the labels come back.
  useEffect(() => {
    if (!inPlace) return
    setJustLit(true)
    play('pluck')
    const lit = setTimeout(() => play('right'), still ? 0 : LIGHTS_AFTER)
    const back = setTimeout(() => setJustLit(false), LIGHTS_AFTER + LOOK)
    return () => { clearTimeout(lit); clearTimeout(back); setJustLit(false) }
  }, [inPlace, still])

  // The tube dips towards the flame once and comes back, to show that it can be moved.
  useEffect(() => {
    if (still) return
    const nudge = animate(x, [REST.x, REST.x - 26, REST.x], { duration: 1.1, delay: 1.4, ease: 'easeInOut' })
    return () => nudge.stop()
  }, [still, x])

  const hold = (down: React.PointerEvent) => {
    down.preventDefault()
    const cloth = scene.current?.closest('.textbook-map')?.clientWidth ?? WIDE
    const unit = WIDE / cloth
    const from = { x: x.get(), y: y.get() }, start = { x: down.clientX, y: down.clientY }
    dragged.current = false
    x.stop(); y.stop()
    const near = () => Math.hypot(x.get(), y.get()) < CLOSE
    const move = (e: PointerEvent) => {
      const by = { x: (e.clientX - start.x) * unit, y: (e.clientY - start.y) * unit }
      if (Math.hypot(by.x, by.y) > 6 && !dragged.current) { dragged.current = true; setInHand(true) }
      x.set(Math.max(-90, Math.min(88, from.x + by.x)))
      y.set(Math.max(-120, Math.min(120, from.y + by.y)))
      setInPlace(near())
    }
    const stop = () => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop)
      if (dragged.current) letGo(near())
    }
    addEventListener('pointermove', move); addEventListener('pointerup', stop); addEventListener('pointercancel', stop)
  }
  // A plain tap or the Enter key does the same as dragging. The click that ends a drag is not a tap; a click from the
  // keyboard has no presses to count, so its detail is 0.
  const tap = (click: React.MouseEvent) => { if (click.detail === 0 || !dragged.current) letGo(!inPlace) }

  // While the experiment is going on, the labels and threads step back.
  return { scene, x, y, inPlace, alone: inHand || justLit, still, hold, tap }
}
