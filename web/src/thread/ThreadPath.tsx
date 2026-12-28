// A length of twisted yarn, drawn inside a parent <svg>.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { animate, motionValue, useMotionValueEvent, useReducedMotion, useSpring, type MotionValue } from 'motion/react'
import { lineThrough, loosen, twist, walk } from './yarn'

type Props = {
  d: string
  progress?: number | MotionValue<number> // how much is drawn, 0 to 1. A big step in a plain number is drawn over time
  slack?: number // 0 is taut, 1 hangs loose; changes settle like a real thread
  width?: number
  color?: string
  shiver?: () => number // how loud the voice on this thread is, 0 to 1, while there is one
}

export function ThreadPath({ d, progress = 1, slack = 0, width = 3, color = 'var(--turmeric)', shiver }: Props) {
  const still = useReducedMotion()
  const shade = useRef<SVGPathElement>(null)
  const yarn = useRef<SVGPathElement>(null)
  const ply = useRef<SVGPathElement>(null)
  const { points, length } = useMemo(() => walk(d, Math.max(3, width * 1.5)), [d, width])

  const moving = typeof progress === 'number' ? undefined : progress
  const fixed = useMemo(() => motionValue(typeof progress === 'number' ? progress : 1), [])
  const drawn = moving ?? fixed
  const settle = useSpring(slack, { stiffness: 120, damping: 9, mass: 0.7 })
  const trembling = useRef({ loud: 0, at: 0 })

  const paint = useCallback(() => {
    const upTo = Math.min(1, Math.max(0, drawn.get()))
    const loose = Math.max(-0.4, settle.get())
    const resting = Math.abs(loose) < 0.004 ? points : loosen(points, length, Math.abs(loose))
    const { loud, at } = trembling.current
    const hanging = loud < 0.01 ? resting : resting.map((p, i) => {
      const along = i / (resting.length - 1)
      const off = loud * 7 * Math.max(0, Math.sin(Math.PI * along)) ** 0.5 * Math.sin(along * length * 0.07 - at * 24) * (0.65 + 0.35 * Math.sin(along * length * 0.021 + at * 3))
      return { ...p, x: p.x + p.nx * off, y: p.y + p.ny * off }
    })
    const line = hanging === points ? d : lineThrough(hanging)
    // The dash is a little longer than the path, because a loose thread is longer than a taut one.
    const dash = upTo >= 1 ? 'none' : `${length * upTo} ${length * 3}`
    for (const path of [shade.current, yarn.current]) {
      path?.setAttribute('d', line)
      path?.setAttribute('stroke-dasharray', dash)
      path?.setAttribute('visibility', upTo > 0.001 ? 'visible' : 'hidden')
    }
    ply.current?.setAttribute('d', upTo > 0.001 ? twist(hanging, width, upTo) : '')
  }, [d, points, length, width, drawn, settle])

  useLayoutEffect(paint, [paint])
  useEffect(() => {
    if (typeof progress !== 'number') return
    if (still || Math.abs(progress - fixed.get()) < 0.12) { fixed.set(progress); return }
    const drawing = animate(fixed, progress, { duration: 0.9, ease: [0.65, 0, 0.35, 1] })
    return () => drawing.stop()
  }, [progress, fixed, still])
  useLayoutEffect(() => { if (still) settle.jump(slack); else settle.set(slack) }, [slack, still, settle])
  useMotionValueEvent(settle, 'change', paint)
  useMotionValueEvent(drawn, 'change', paint)
  useEffect(() => {
    if (!shiver || still) return
    let frame = 0
    const step = (time: number) => {
      const heard = shiver(), was = trembling.current.loud
      trembling.current = { loud: was + (heard - was) * (heard > was ? 0.5 : 0.12), at: time / 1000 }
      paint()
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(frame); trembling.current = { loud: 0, at: 0 }; paint() }
  }, [shiver, still, paint])

  return (
    <g data-thread="" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path ref={shade} className="thread-shade" strokeWidth={width} transform={`translate(${width * 0.22} ${width * 0.42})`} />
      <path ref={yarn} style={{ stroke: color }} strokeWidth={width} />
      <path ref={ply} className="thread-ply" style={{ stroke: `color-mix(in srgb, ${color} 35%, var(--cotton))` }} strokeWidth={Math.max(0.6, width * 0.26)} />
    </g>
  )
}
