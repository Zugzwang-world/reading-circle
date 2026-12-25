// The things a sentence names, cut from the same leather: held in a hand, or brought on along the floor.
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Floor, Held } from './gestures'
import { Cut, Line, Punch, range, ring } from './scenery/cut'
import { Boat } from './scenery/village'

const drawn: Record<Held, ReactNode> = {
  letter: <><Cut tone="page" d="M-4-62L46-70L56-14L6-6Z" /><Line tone="near" d="M5-52L42-58M7-42L44-48M9-32L46-38M11-22L32-25" w={2} /><Cut tone="brick" d={ring(44, -22, 5)} /></>,
  photograph: <><Cut tone="gold" d="M-8-70H48V-2H-8Z" /><Cut tone="glow" d="M0-62H40V-10H0Z" /><Cut tone="near" d="M20-54a11 11 0 1 1-.1 0ZM4-10Q6-30 20-30Q34-30 36-10Z" /></>,
  umbrella: <><Line tone="near" d="M0 26V-168M0 26q0 12-10 10" w={5} /><Cut tone="near" d="M-122-118C-112-188-52-206 0-206C52-206 112-188 122-118Q92-136 62-118Q32-138 0-118Q-32-138-62-118Q-92-136-122-118Z" /><Punch d="M-104-132Q-92-186 0-194Q92-186 104-132M-62-124Q-46-178 0-194Q46-178 62-124" gap={10} size={3.6} /></>,
  book: <><Cut tone="brick" d="M-10-40Q18-52 24-40Q32-52 62-40V4Q34-8 24 4Q14-8-10 4Z" /><Cut tone="glow" d="M-4-38Q16-46 22-36V-2Q12-10-4-4ZM56-38Q36-46 27-36V-2Q38-10 56-4Z" /><Punch d="M0-28H18M0-18H18M32-28H52M32-18H52" gap={6} size={2.6} /></>,
  box: <><Cut tone="cloth" d="M-14-34H46V8H-14Z" /><Cut tone="gold" d="M-18-48H50V-34H-18Z" /><Punch d="M-8-14H42M-8-4H42M-12-41H46" gap={8} size={3} /></>,
  lantern: <><circle className="novel-cut novel-cut-glow" r="58" cy="26" /><Line tone="near" d="M0-6V4M-12 6q12-14 24 0" w={3} /><Cut tone="near" d="M-15 6H15L19 48H-19ZM-9 12L-12 42H12L9 12Z" /><path className="novel-flame" d="M0 14q10 14 0 26q-10-12 0-26Z" /></>,
  kite: <><Line d="M0 0Q40-70 92-150" w={2} /><g transform="translate(96 -184) rotate(20)"><Cut tone="cloth" d="M0-46L36 0L0 46L-36 0Z" /><Punch d="M0-32L24 0L0 32L-24 0ZM0-46V46" gap={8} size={3} /><Line d="M0 46Q-16 78 8 100T-4 146" w={2.4} /></g></>,
  flower: <><Line d="M0 12Q4-10 0-34" w={4} />{range(7).map((i) => <g key={i} transform={`translate(0 -42) rotate(${i * 51.4})`}><Cut tone="cloth" d="M0 0Q-10-14 0-26Q10-14 0 0Z" /></g>)}<circle className="novel-cut novel-cut-gold" r="6" cy="-42" /></>,
}

// Held at the palm and kept upright while the arm swings under it.
export function InHand({ what, upright, still }: { what?: Held; upright: number; still: boolean }) {
  const spring = still ? { duration: 0 } : ({ type: 'spring', stiffness: 62, damping: 9 } as const)
  return (
    <g transform="translate(6 66)">
      <AnimatePresence initial={false}>
        {what && (
          <motion.g key={what} initial={still ? false : { opacity: 0, scale: 0.3, rotate: upright }} animate={{ opacity: 1, scale: 1.12, rotate: upright }} exit={{ opacity: 0, scale: 0.5 }}
            transition={spring} style={{ transformBox: 'view-box', originX: '0px', originY: '0px' }}>{drawn[what]}</motion.g>
        )}
      </AnimatePresence>
    </g>
  )
}

const Log = () => (
  <>
    <Cut tone="brick" d="M-150-34H128Q146-34 146-8Q146 18 128 18H-150Q-134-8-150-34Z" /><Punch d="M-126-20H112M-128-8H118M-126 5H112" gap={15} size={3.8} />
    <Cut tone="gold" d={ring(-150, -8, 26)} /><Punch d={ring(-150, -8, 17)} gap={8} size={3} /><Punch d={ring(-150, -8, 8)} gap={6} size={2.6} /><Cut tone="mid" d="M20-32q8-24 26-30l8 8q-16 8-18 22Z" />
  </>
)

// The log rolls a little further each time it is named. A boat comes in from the side.
export function OnFloor({ what, rolled, still }: { what?: Floor; rolled: number; still: boolean }) {
  const spring = still ? { duration: 0 } : ({ type: 'spring', stiffness: 26, damping: 11 } as const)
  const way = rolled % 2 ? -1 : 1
  return (
    <AnimatePresence initial={false}>
      {what === 'log' && <motion.g key="log" initial={{ x: 900, y: 492 }} animate={{ x: rolled ? 300 + way * 90 : 402, y: 492, rotate: rolled ? way * -5 : 0 }} exit={{ x: 1000 }} transition={spring}><Log /></motion.g>}
      {what === 'boat' && <motion.g key="boat" initial={still ? false : { x: 860, y: 470, scale: 1.5 }} animate={{ x: 300 + way * 20, y: 470, scale: 1.5 }} exit={{ x: -400 }} transition={spring}><Boat /></motion.g>}
    </AnimatePresence>
  )
}
