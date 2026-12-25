// A length of twisted yarn, drawn inside a parent <svg>.
import { useCallback, useLayoutEffect, useMemo, useRef } from 'react'
import { motionValue, useMotionValueEvent, useReducedMotion, useSpring, type MotionValue } from 'motion/react'
import { lineThrough, loosen, twist, walk } from './yarn'

type Props = {
  d: string
  progress?: number | MotionValue<number> // how much is drawn, 0 to 1
  slack?: number // 0 is taut, 1 hangs loose; changes settle like a real thread
  width?: number
  color?: string
}

export function ThreadPath({ d, progress = 1, slack = 0, width = 3, color = 'var(--turmeric)' }: Props) {
  const still = useReducedMotion()
  const shade = useRef<SVGPathElement>(null)
  const yarn = useRef<SVGPathElement>(null)
  const ply = useRef<SVGPathElement>(null)
  const { points, length } = useMemo(() => walk(d, Math.max(3, width * 1.5)), [d, width])

  const moving = typeof progress === 'number' ? undefined : progress
  const fixed = useMemo(() => motionValue(0), [])
  const drawn = moving ?? fixed
  const settle = useSpring(slack, { stiffness: 120, damping: 9, mass: 0.7 })

  const paint = useCallback(() => {
    const upTo = Math.min(1, Math.max(0, moving ? moving.get() : (progress as number)))
    const loose = Math.max(-0.4, settle.get())
    const hanging = Math.abs(loose) < 0.004 ? points : loosen(points, length, Math.abs(loose))
    const line = hanging === points ? d : lineThrough(hanging)
    // The dash is a little longer than the path, because a loose thread is longer than a taut one.
    const dash = upTo >= 1 ? 'none' : `${length * upTo} ${length * 3}`
    for (const path of [shade.current, yarn.current]) {
      path?.setAttribute('d', line)
      path?.setAttribute('stroke-dasharray', dash)
      path?.setAttribute('visibility', upTo > 0.001 ? 'visible' : 'hidden')
    }
    ply.current?.setAttribute('d', upTo > 0.001 ? twist(hanging, width, upTo) : '')
  }, [d, points, length, width, progress, moving, settle])

  useLayoutEffect(paint, [paint])
  useLayoutEffect(() => { if (still) settle.jump(slack); else settle.set(slack) }, [slack, still, settle])
  useMotionValueEvent(settle, 'change', paint)
  useMotionValueEvent(drawn, 'change', paint)

  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path ref={shade} className="thread-shade" strokeWidth={width} transform={`translate(${width * 0.22} ${width * 0.42})`} />
      <path ref={yarn} style={{ stroke: color }} strokeWidth={width} />
      <path ref={ply} className="thread-ply" style={{ stroke: `color-mix(in srgb, ${color} 35%, var(--cotton))` }} strokeWidth={Math.max(0.6, width * 0.26)} />
    </g>
  )
}
