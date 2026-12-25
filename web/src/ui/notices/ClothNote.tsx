// A small cloth note that unrolls from the thread: one sentence, one thing to do.
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import type { Notice } from '../../engine/types'
import { Button } from '../parts'
import { say } from '../../engine/words'

export default function ClothNote({ notice, more, onGo, onLater, onClose }: { notice: Notice; more: number; onGo: () => void; onLater: () => void; onClose: () => void }) {
  const still = useReducedMotion()
  const note = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    note.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    const onPress = (e: PointerEvent) => { if (!note.current?.contains(e.target as Node)) onClose() }
    addEventListener('keydown', onKey)
    addEventListener('pointerdown', onPress)
    return () => { removeEventListener('keydown', onKey); removeEventListener('pointerdown', onPress); before?.focus?.({ preventScroll: true }) }
  }, [])
  const unroll = still ? { duration: 0 } : ({ type: 'spring', stiffness: 130, damping: 17 } as const)
  return (
    <motion.div
      ref={note}
      className="clothNote"
      role="dialog"
      aria-label={say('A note on your thread')}
      tabIndex={-1}
      initial={{ rotate: still ? 0 : 5 }}
      animate={{ rotate: 0 }}
      exit={{ opacity: 0, transition: { duration: still ? 0 : 0.16 } }}
      transition={still ? { duration: 0 } : { type: 'spring', stiffness: 90, damping: 6 }}
    >
      <motion.div className="clothNote-cloth" initial={{ clipPath: 'inset(0% 0% 100% 0%)' }} animate={{ clipPath: 'inset(0% 0% 0% 0%)' }} transition={unroll}>
        <p className="clothNote-body">{notice.body}</p>
        <div className="clothNote-actions">
          <Button tone="main" onClick={onGo}>{say(notice.title)}</Button>
          <Button tone="ghost" onClick={onLater}>{say('Not now')}</Button>
        </div>
        {more > 0 && <p className="clothNote-more">{say(more === 1 ? 'One more knot on the thread' : '{n} more knots on the thread', { n: more })}</p>}
      </motion.div>
      <motion.span className="clothNote-roll" aria-hidden initial={{ top: '0%', opacity: 1, scaleY: 1 }} animate={{ top: '100%', opacity: 0, scaleY: 0.3 }} transition={still ? { duration: 0 } : { ...unroll, opacity: { delay: 0.32, duration: 0.2 } }} />
    </motion.div>
  )
}
