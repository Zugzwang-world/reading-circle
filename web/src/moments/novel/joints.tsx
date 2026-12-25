// What a leather puppet is put together with: a joint that swings, a row of punched holes and the rivet at a knot.
import type { ReactNode } from 'react'
import { motion } from 'motion/react'

// Loosely tied, so a limb swings past its mark and settles, as leather on a string does.
const loose = { type: 'spring', stiffness: 62, damping: 6.5, mass: 0.9 } as const

export function Joint({ x, y, angle, still, children }: { x: number; y: number; angle: number; still: boolean; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.g initial={false} animate={{ rotate: angle }} transition={still ? { duration: 0 } : loose} style={{ transformBox: 'view-box', originX: '0px', originY: '0px' }}>{children}</motion.g>
    </g>
  )
}
export const Holes = ({ d, gap = 8, size = 3 }: { d: string; gap?: number; size?: number }) => (
  <path className="novel-holes" d={d} strokeDasharray={`0 ${gap}`} strokeWidth={size} />
)
export const Rivet = () => <circle className="novel-rivet" r="2.6" />
