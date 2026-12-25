// The voice's controls, at the bottom where a thumb already is.
import { AnimatePresence, motion } from 'motion/react'
import { Icon } from '../../ui/parts'
import type { Listening } from './useListening'

export function ListenBar({ listening, at, of, still }: { listening: Listening; at: number; of: number; still: boolean }) {
  const { status, notice, rate } = listening
  const open = status !== 'off' || !!notice
  const away = still ? { opacity: 0 } : { y: 90, opacity: 0 }
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="read-listen" role="region" aria-label="Listening" initial={away} animate={{ y: 0, opacity: 1 }} exit={away} transition={{ type: 'spring', stiffness: 340, damping: 34 }}>
          {status !== 'off' && (
            <button type="button" className="read-listen-play" aria-label={status === 'paused' ? 'Carry on listening' : 'Pause'} onClick={listening.toggle}>
              <Icon name={status === 'paused' ? 'play' : 'pause'} size={26} />
            </button>
          )}
          <p className="read-listen-words" aria-live="polite">
            {notice ?? (status === 'loading' ? 'Finding the voice' : status === 'paused' ? 'Paused' : 'Tap any line to jump there')}
            {status !== 'off' && !notice && <span aria-hidden="true">Line {at} of {of}</span>}
          </p>
          {status !== 'off' && (
            <button type="button" className="read-listen-rate" aria-label={`Speed ${rate}. Change it`} onClick={() => listening.setRate(rate === 1 ? 1.25 : 1)}>{rate}x</button>
          )}
          <button type="button" className="read-listen-close" aria-label={status === 'off' ? 'Close this message' : 'Stop listening'} onClick={listening.stop}><Icon name="close" size={22} /></button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
