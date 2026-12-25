// The voice's controls, at the bottom where a thumb already is.
import { AnimatePresence, motion } from 'motion/react'
import { AIVoice, Icon } from '../../ui/parts'
import type { Listening } from './useListening'
import { say } from '../../engine/words'
import WayIn from '../../handsfree/WayIn'

type Props = { listening: Listening; at: number; of: number; away: boolean; still: boolean; onBack: () => void } // away: the reader has scrolled off on their own

export function ListenBar({ listening, at, of, away, still, onBack }: Props) {
  const { status, notice, rate } = listening
  const open = status !== 'off' || !!notice
  const hidden = still ? { opacity: 0 } : { y: 90, opacity: 0 }
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="read-listen" role="region" aria-label={say('Listening')} initial={hidden} animate={{ y: 0, opacity: 1 }} exit={hidden} transition={{ type: 'spring', stiffness: 340, damping: 34 }}>
          {status !== 'off' && (
            <button type="button" className="read-listen-play" aria-label={status === 'paused' ? say('Carry on listening') : say('Pause')} onClick={listening.toggle}>
              <Icon name={status === 'paused' ? 'play' : 'pause'} size={26} />
            </button>
          )}
          {away && status !== 'off' && !notice ? (
            <button type="button" className="read-listen-words read-listen-back" onClick={onBack}>{say('Back to the voice')}<span>{say('Line {n} of {all}', { n: at, all: of })}</span></button>
          ) : <p className="read-listen-words" aria-live="polite">
            {(notice && say(notice)) ?? (status === 'loading' ? say('Finding the voice') : status === 'paused' ? say('Paused') : say('Tap any line to jump there'))}
            {status !== 'off' && !notice && <span aria-hidden="true">{say('Line {n} of {all}', { n: at, all: of })}</span>}
          </p>}
          {status !== 'off' && (
            <button type="button" className="read-listen-rate" aria-label={say('Speed {rate}. Change it', { rate })} onClick={() => listening.setRate(rate === 1 ? 1.25 : 1)}>{rate}x</button>
          )}
          <button type="button" className="read-listen-close" aria-label={status === 'off' ? say('Close this message') : say('Stop listening')} onClick={listening.stop}><Icon name="close" size={22} /></button>
          {status !== 'off' && <p className="read-listen-voice"><AIVoice named on={status === 'playing'} /></p>}
          {status !== 'off' && <WayIn line={at} onLeave={listening.stop} />}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
