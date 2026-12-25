// The thread that runs from a word in the line down to its meaning, and ties itself there.
import { useEffect, useState } from 'react'
import { animate, useMotionValue } from 'motion/react'
import { Knot, ThreadPath } from '../../thread'

export function WordThread({ d, x, y, still }: { d: string; x: number; y: number; still: boolean }) {
  const drawn = useMotionValue(still ? 1 : 0)
  const [tied, setTied] = useState(still)
  useEffect(() => {
    if (still) return
    const drawing = animate(drawn, 1, { duration: 0.5, ease: [0.65, 0, 0.35, 1], onComplete: () => setTied(true) })
    return () => drawing.stop()
  }, [drawn, still])
  return (
    <svg className="language-link" aria-hidden>
      <ThreadPath d={d} width={3} progress={drawn} />
      <Knot x={x} y={y} r={6} tied={tied} />
    </svg>
  )
}
