// A quiet line under the question: the reader's thread passing from one person to another across the book, and their own words for it.
import { motion } from 'motion/react'
import { shiftLine, type Side } from './sides'

export function SideThread({ sides, still }: { sides: Side[]; still: boolean }) {
  const line = shiftLine(sides)
  if (!line) return null
  const names = [...new Set(sides.map((s) => s.who.id))]
  const at = sides.map((s, i) => ({ x: 14 + (i * 212) / Math.max(1, sides.length - 1), y: names.length > 1 ? 10 + (names.indexOf(s.who.id) * 28) / (names.length - 1) : 24 }))
  const path = at.map((p, i) => (i ? `C${(at[i - 1].x + p.x) / 2} ${at[i - 1].y} ${(at[i - 1].x + p.x) / 2} ${p.y} ${p.x} ${p.y}` : `M${p.x} ${p.y}`)).join('')
  return (
    <motion.div className="novel-shift" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: still ? 0 : 0.6, delay: still ? 0 : 0.3 }}>
      <svg viewBox="0 0 240 48" aria-hidden>
        <motion.path d={path} initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, delay: 0.4, ease: [0.65, 0, 0.35, 1] }} />
        {at.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={i === at.length - 1 ? 6 : 4.4} />)}
      </svg>
      <p>{line}</p>
    </motion.div>
  )
}
