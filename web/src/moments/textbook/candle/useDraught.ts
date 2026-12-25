// A finger or a pointer passing the flame pushes the air, and the flame leans and settles, as a real one does.
import { useEffect, useRef } from 'react'
import { useReducedMotion, useSpring } from 'motion/react'

const MOST = 9 // degrees

export function useDraught<T extends SVGElement>() {
  const flame = useRef<T>(null)
  const still = useReducedMotion()
  const lean = useSpring(0, { stiffness: 70, damping: 5, mass: 0.6 })
  useEffect(() => {
    const cloth = flame.current?.closest<HTMLElement>('.textbook-map')
    if (!cloth || still) return
    let last = 0, calm = 0
    const blow = (e: PointerEvent) => {
      const push = last ? e.clientX - last : 0
      last = e.clientX
      const at = flame.current!.getBoundingClientRect()
      const near = Math.abs(e.clientX - at.left - at.width / 2) < at.width * 1.4 && e.clientY > at.top - 40 && e.clientY < at.bottom + 40
      if (!near || !push) return
      lean.set(Math.max(-MOST, Math.min(MOST, -push * 0.9)))
      clearTimeout(calm)
      calm = window.setTimeout(() => { last = 0; lean.set(0) }, 110)
    }
    cloth.addEventListener('pointermove', blow)
    const stop = lean.on('change', (degrees) => { if (flame.current) flame.current.style.transform = `skewX(${degrees.toFixed(2)}deg)` })
    return () => { cloth.removeEventListener('pointermove', blow); stop(); clearTimeout(calm) }
  }, [still, lean])
  return flame
}
