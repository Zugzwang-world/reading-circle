// Something a check threw away. The thread runs out, is snipped, and its loose end falls. We show these on purpose:
// they are the answers a reader never had to see.
import { motion, useTransform, type MotionValue } from 'motion/react'
import { say } from '../../engine/words'
import { inTheirWords } from './said'

export default function CutThread({ reason, clock, at }: { reason: string; clock: MotionValue<number>; at: number }) {
  const start = at - 0.5
  const pathLength = useTransform(clock, [start, start + 0.35], [0, 1])
  const visible = useTransform(clock, (c) => (c > start ? 1 : 0))
  const fall = useTransform(clock, [start + 0.45, start + 0.8], [0, 1])
  const rotate = useTransform(fall, [0, 1], [0, 38])
  const y = useTransform(fall, [0, 1], [0, 9])
  const words = useTransform(clock, [start + 0.45, start + 0.75], [0, 1])
  return (
    <div className="trace-cut">
      <motion.svg className="trace-cut__thread" viewBox="0 0 96 48" aria-hidden style={{ opacity: visible }}>
        <motion.path d="M2 16 C16 6 28 26 46 18" style={{ pathLength }} />
        <motion.g style={{ opacity: words }}>
          <path className="trace-cut__fray" d="M46 18 l6 -5 M46 18 l7 0 M46 18 l5 5" />
        </motion.g>
        <motion.g style={{ rotate, y, transformBox: 'fill-box', originX: 1, originY: 0.5 }}>
          <motion.path d="M54 17 C66 12 76 24 90 16" style={{ pathLength }} />
        </motion.g>
      </motion.svg>
      <motion.p style={{ opacity: words }}><strong>{say('Our check cut this thread.')}</strong> {inTheirWords(reason) ?? reason.replace(/(?<=[a-z])_(?=[a-z])/g, ' ')}</motion.p>
    </div>
  )
}
