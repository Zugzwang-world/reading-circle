// A knot on the thread. While it waits it is an open loop; when it is tied, the loop pulls tight.
import { motion, useReducedMotion } from 'motion/react'

type Props = { x: number; y: number; r?: number; tied?: boolean; color?: string }

export function Knot({ x, y, r = 7, tied = true, color = 'var(--turmeric)' }: Props) {
  const still = useReducedMotion()
  const pull = still ? { duration: 0 } : { type: 'spring' as const, stiffness: 420, damping: 15, mass: 0.7 }
  const loop = `M${-r * 1.9} ${r * 0.25}C${-r * 0.6} ${r * 0.5} ${r * 1.15} ${r * 0.7} ${r} ${-r * 0.45}C${r * 0.85} ${-r * 1.5} ${-r * 0.85} ${-r * 1.5} ${-r} ${-r * 0.45}C${-r * 1.15} ${r * 0.7} ${r * 0.6} ${r * 0.5} ${r * 1.9} ${r * 0.25}`
  const lock = `M${-r * 0.62} ${-r * 0.66}Q${r * 0.12} ${-r * 0.14} ${r * 0.5} ${r * 0.72}` // the strand that goes over the rest
  const fold = `color-mix(in srgb, ${color} 58%, var(--walnut-deep))`, light = `color-mix(in srgb, ${color} 35%, var(--cotton))`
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
        {/* a small ball of yarn, its under-wraps, then the strand that locks it */}
        <ellipse cx={r * 0.1} cy={r * 0.22} rx={r * 1.04} ry={r * 0.94} className="knot-shade" />
        <ellipse rx={r} ry={r * 0.9} style={{ fill: color }} />
        <path d={`M${-r * 0.94} ${r * 0.18}Q${-r * 0.5} ${r * 0.3} ${-r * 0.34} ${r * 0.8}M${r * 0.38} ${-r * 0.8}Q${r * 0.52} ${-r * 0.3} ${r * 0.95} ${-r * 0.14}`} style={{ stroke: fold }} strokeWidth={r * 0.17} />
        <path d={lock} style={{ stroke: fold }} strokeWidth={r * 0.92} strokeLinecap="butt" />
        <path d={lock} style={{ stroke: color }} strokeWidth={r * 0.62} />
        <path d={`M${-r * 0.5} ${-r * 0.36}L${-r * 0.3} ${-r * 0.62}M${-r * 0.16} ${-r * 0.02}L${r * 0.08} ${-r * 0.28}M${r * 0.18} ${r * 0.34}L${r * 0.44} ${r * 0.12}`} style={{ stroke: light }} strokeWidth={r * 0.17} />
      </motion.g>
    </g>
  )
}
