// A knot on the thread. While it waits it is an open loop; when it is tied, the loop pulls tight.
import { motion, useReducedMotion } from 'motion/react'

type Props = { x: number; y: number; r?: number; tied?: boolean; color?: string }

export function Knot({ x, y, r = 7, tied = true, color = 'var(--turmeric)' }: Props) {
  const still = useReducedMotion()
  const pull = still ? { duration: 0 } : { type: 'spring' as const, stiffness: 420, damping: 15, mass: 0.7 }
  const loop = `M${-r * 1.9} ${r * 0.25}C${-r * 0.6} ${r * 0.5} ${r * 1.15} ${r * 0.7} ${r} ${-r * 0.45}C${r * 0.85} ${-r * 1.5} ${-r * 0.85} ${-r * 1.5} ${-r} ${-r * 0.45}C${-r * 1.15} ${r * 0.7} ${r * 0.6} ${r * 0.5} ${r * 1.9} ${r * 0.25}`
  return (
    <g transform={`translate(${x} ${y})`} fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <motion.path
        d={loop} style={{ stroke: color }} strokeWidth={r * 0.34} initial={false}
        animate={tied ? { scale: 0.35, opacity: 0 } : { scale: 1, opacity: 0.75 }}
        transition={still ? { duration: 0 } : { scale: { type: 'spring', stiffness: 300, damping: 22 }, opacity: { duration: 0.16, delay: tied ? 0.1 : 0 } }}
      />
      <motion.g
        initial={false} animate={tied ? { scale: 1, opacity: 1, rotate: 0 } : { scale: 0.2, opacity: 0, rotate: -50 }}
        transition={{ ...pull, opacity: { duration: 0.08, delay: tied && !still ? 0.08 : 0 } }}
      >
        {/* one loose end, then the ball of the knot with its wraps */}
        <path d={`M${r * 0.55} ${r * 0.5}Q${r * 1.15} ${r * 0.75} ${r * 1.35} ${r * 1.4}`} style={{ stroke: color }} strokeWidth={r * 0.3} />
        <ellipse cx={r * 0.12} cy={r * 0.2} rx={r * 1.02} ry={r * 0.86} className="knot-shade" />
        <ellipse rx={r} ry={r * 0.84} style={{ fill: color }} />
        <path d={`M${-r * 0.78} ${-r * 0.42}Q${-r * 0.05} ${-r * 0.2} ${r * 0.28} ${r * 0.78}M${-r * 0.2} ${-r * 0.8}Q${r * 0.55} ${-r * 0.4} ${r * 0.82} ${r * 0.4}`} className="knot-fold" style={{ stroke: `color-mix(in srgb, ${color} 62%, var(--walnut-deep))` }} strokeWidth={r * 0.2} />
        <path d={`M${-r * 0.84} ${r * 0.12}Q${-r * 0.4} ${r * 0.22} ${-r * 0.2} ${r * 0.68}M${-r * 0.42} ${-r * 0.6}Q${r * 0.24} ${-r * 0.24} ${r * 0.5} ${r * 0.52}`} className="thread-ply" style={{ stroke: `color-mix(in srgb, ${color} 35%, var(--cotton))` }} strokeWidth={r * 0.16} />
      </motion.g>
    </g>
  )
}
