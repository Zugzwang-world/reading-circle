// Turns the cloth over. The reverse side comes up from the bottom left corner, where the control is,
// with the rolled edge of the cloth travelling ahead of it.
import { useEffect, type ReactNode } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from 'motion/react'

// The part of the screen between two diagonals. 0 is the bottom left corner, 2 is the top right.
const band = (from: number, to: number) =>
  `polygon(0% ${100 - from * 100}%, 0% ${100 - to * 100}%, ${to * 100}% 100%, ${from * 100}% 100%)`

function Roll({ turn, from, to, shade }: { turn: MotionValue<number>; from: number; to: number; shade: string }) {
  const clipPath = useTransform(turn, (t) => band(t + from, t + to))
  return <motion.div className="trace-turn__roll" data-shade={shade} style={{ clipPath }} aria-hidden />
}

export default function Turn({ open, onClosed, children }: { open: boolean; onClosed: () => void; children: ReactNode }) {
  const turn = useMotionValue(0)
  const still = useReducedMotion()
  const clipPath = useTransform(turn, (t) => (t >= 2 ? 'none' : band(0, t)))
  const rolls = useTransform(turn, (t) => (t <= 0 || t >= 2 ? 'none' : 'block'))

  useEffect(() => {
    const to = open ? 2 : 0
    const done = () => { if (!open) onClosed() }
    if (still) { turn.set(to); done(); return }
    const run = animate(turn, to, { duration: open ? 0.85 : 0.5, ease: open ? [0.3, 0.1, 0.2, 1] : [0.5, 0, 0.6, 1], onComplete: done })
    return () => run.stop()
  }, [open, still, turn])

  return (
    <div className="trace-turn">
      <motion.div className="trace-turn__back" style={{ clipPath }}>{children}</motion.div>
      <motion.div style={{ display: rolls }}>
        <Roll turn={turn} from={0.09} to={0.16} shade="cast" />
        <Roll turn={turn} from={0} to={0.09} shade="edge" />
        <Roll turn={turn} from={0.02} to={0.055} shade="light" />
      </motion.div>
    </div>
  )
}
