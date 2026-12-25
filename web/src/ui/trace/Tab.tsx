// The way in: a loose thread end at the left edge of the cloth. It says what it opens, on a phone too. When Sarvam does something, it lights up once.
import { useEffect, useRef, useState } from 'react'
import { motion, useAnimationControls, useReducedMotion } from 'motion/react'
import type { TraceEvent } from '../../engine/trace'
import { brief } from './words'
import { say } from '../../engine/words'

export default function Tab({ newest, onOpen }: { newest?: TraceEvent; onOpen: () => void }) {
  const latest = newest?.id ?? 0
  const thread = useAnimationControls()
  const spark = useAnimationControls()
  const still = useReducedMotion()
  const seen = useRef(latest)
  const [told, setTold] = useState(latest) // the event whose short account has been shown
  useEffect(() => {
    if (latest === told) return
    const timer = setTimeout(() => setTold(latest), 5000)
    return () => clearTimeout(timer)
  }, [latest, told])
  useEffect(() => {
    if (latest === seen.current) return
    seen.current = latest
    if (still) return
    void thread.start({ rotate: [0, -16, 11, -6, 3, 0], transition: { duration: 0.9, ease: 'easeOut' } })
    void spark.start({ pathOffset: [0, 1], opacity: [0, 1, 1, 0], transition: { duration: 0.8, ease: 'easeInOut' } })
  }, [latest, still, thread, spark])
  return (
    <button type="button" className="trace-tab" onClick={onOpen} aria-haspopup="dialog" aria-label={say('What Sarvam did')}>
      {/* For a moment after each event it says who worked and for how long. */}
      <span className="trace-tab__label" aria-hidden data-news={latest !== told || undefined}>{newest && latest !== told ? brief(newest) : say('What Sarvam did')}</span>
      <motion.svg viewBox="0 0 34 48" aria-hidden animate={thread} style={{ originX: 0, originY: 0.5 }}>
        <path className="trace-tab__line" d="M-2 24 C6 24 8 13 15 13 C23 13 23 26 16 26 C10 26 11 17 18 19 C25 21 23 33 20 42" />
        <motion.path className="trace-tab__spark" d="M-2 24 C6 24 8 13 15 13 C23 13 23 26 16 26 C10 26 11 17 18 19 C25 21 23 33 20 42" pathLength={1} initial={{ pathLength: 0.22, pathOffset: 0, opacity: 0 }} animate={spark} />
      </motion.svg>
    </button>
  )
}
