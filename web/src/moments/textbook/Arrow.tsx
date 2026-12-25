// One fact as a thread: a running stitch from label to label, its verb, and the thing that travels along it.
import { motion } from 'motion/react'
import { TALL, WIDE, type Route } from './route'
import type { Flow } from './scenes'

export const looks: Record<Exclude<Flow, 'split'>, string> = {
  light: 'M-6 0H6', water: 'M-6 0C-2 -5 5 -5 5 0S-2 5 -6 0Z', carbon: 'M-3.6 0a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0Z',
  oxygen: 'M-6 0a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0ZM0 0a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0Z',
  energy: 'M-5 0L0 -4L5 0L0 4Z', sugar: 'M-4 -2.4L0 -4.6L4 -2.4V2.4L0 4.6L-4 2.4Z',
}
const PIECES = 4, ROUNDS = 3 // the flow runs three times and then rests

type Props = {
  id: string; route: Route; flow?: Flow; points: boolean // points: ends in an arrowhead, not a small ring
  lit: boolean; open: boolean; delay: number; still: boolean; replay: number; onOpen: () => void
}
export function Arrow({ id, route, flow, points, lit, open, delay, still, replay, onOpen }: Props) {
  const look = `textbook-thread${lit ? ' textbook-thread--lit' : ''}${open ? ' textbook-thread--open' : ''}`
  const { end, angle, d } = route
  const drawn = still ? { duration: 0 } : { duration: lit ? 0.9 : 0.7, delay, ease: [0.65, 0, 0.35, 1] as const }
  const tied = still ? { duration: 0 } : { type: 'spring' as const, stiffness: 420, damping: 16, delay: delay + (lit ? 0.8 : 0.6) }
  return (
    <motion.g className={look} exit={{ y: 70, rotate: 5, opacity: 0, transition: { duration: still ? 0 : 0.7, ease: [0.5, 0, 0.9, 0.6] } }}>
      <mask id={`sew-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width={WIDE} height={TALL}>
        <motion.path d={d} fill="none" stroke="white" strokeWidth="16" initial={{ pathLength: still ? 1 : 0 }} animate={{ pathLength: 1 }} transition={drawn} />
      </mask>
      <g mask={`url(#sew-${id})`}>
        <path d={d} className="textbook-thread-shadow" />
        <path d={d} className="textbook-thread-stitch" />
      </g>
      <g transform={`translate(${end.x} ${end.y}) rotate(${angle})`}>
        <motion.g initial={{ scale: still ? 1 : 0 }} animate={{ scale: 1 }} transition={tied}>
          {points ? <path d="M7 0L-5 -6.5L-2 0L-5 6.5Z" className="textbook-thread-head" /> : <circle cx="2" r="4.6" className="textbook-thread-ring" />}
        </motion.g>
      </g>
      {flow && !still && (lit || open) && (
        <g key={replay}>
          {(flow === 'split' ? ['water', 'oxygen'] as const : [flow]).map((thing, half) => Array.from({ length: PIECES }, (_, i) => (
            <path key={`${thing}${i}`} d={looks[thing]} className={`textbook-flow-piece textbook-flow-piece--${thing}${flow === 'split' ? half ? ' textbook-flow-piece--out' : ' textbook-flow-piece--in' : ''}`}
              style={{ offsetPath: `path('${d}')`, animationDelay: `${(replay ? 0 : delay + 0.7) + i * 0.6}s`, animationIterationCount: ROUNDS }} />
          )))}
        </g>
      )}
      <path d={d} className="textbook-thread-touch" onClick={onOpen} />
    </motion.g>
  )
}
