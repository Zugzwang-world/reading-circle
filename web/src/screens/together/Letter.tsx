// The note itself: a piece of dyed cloth, folded in three. Open, it hangs from its line. Shut, it is a small square on the thread.
import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import type { Dye } from '../../engine/together'
import './Letter.css'

const drop = (wait: number) => ({ type: 'spring' as const, stiffness: 120, damping: 15, mass: 0.9, delay: wait })
const shut = (wait: number) => ({ duration: 0.34, ease: [0.5, 0, 0.3, 1] as const, delay: wait })

type Props = { dye: Dye; open: boolean; children?: ReactNode; onOpen?: () => void; className?: string }

export function Letter({ dye, open, children, onOpen, className = '' }: Props) {
  const still = useReducedMotion() ?? false
  // The second third lies folded over the first, and the last third inside that. Opening runs down, shutting runs back up.
  const second = { rotateX: open ? 0 : 178 }
  const third = { rotateX: open ? 0 : 176 }
  const none = { duration: 0 }
  return (
    <div className={`Letter ${className}`} data-dye={dye} data-open={open || undefined}>
      <div className="Letter-cloth" aria-hidden="true">
        <div className="Letter-third Letter-top">
          <motion.div className="Letter-third Letter-middle" initial={false} animate={second} transition={still ? none : open ? drop(0.08) : shut(0.24)}>
            <motion.div
              className="Letter-third Letter-last" initial={false} animate={third}
              transition={still ? none : open ? drop(0.36) : shut(0)} onAnimationComplete={() => { if (open) onOpen?.() }}
            />
          </motion.div>
        </div>
      </div>
      <div className="Letter-words">{children}</div>
    </div>
  )
}
