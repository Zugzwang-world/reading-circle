// The voice's controls, at the bottom where a thumb already is. Once the voice has stopped, the same place says
// the one thing worth saying: what waits for their words, or where the voice got to last time.
import { AnimatePresence, motion } from 'motion/react'
import { AIVoice, Icon } from '../../ui/parts'
import type { Listening } from './useListening'
import { say } from '../../engine/words'
import WayIn from '../../handsfree/WayIn'
import { ListenMore } from './ListenMore'
import './ListenBar.css'

export type Offer = { line: number; onPlay: () => void; onStart: () => void; onClose: () => void }
type Props = { listening: Listening; offer: Offer | null; at: number; of: number; away: boolean; still: boolean; onBack: () => void } // away: the reader has scrolled off on their own

const RATES = [0.8, 1, 1.25, 1.5]

function waitingWords(n: number) {
  return say(n === 1 ? 'One section waits for your words.' : '{n} sections wait for your words.', { n })
}

export function ListenBar({ listening, offer, at, of, away, still, onBack }: Props) {
  const { status, notice, rate, next, waiting } = listening
  const on = status !== 'off'
  const resting = !on && !notice && waiting > 0
  const offering = !on && !notice && !waiting ? offer : null
  const open = on || !!notice || resting || !!offering
  const hidden = still ? { opacity: 0 } : { y: 90, opacity: 0 }
  const close = on ? listening.stop : offering ? offering.onClose : listening.dismiss
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="ListenBar" role="region" aria-label={say('Listening')} initial={hidden} animate={{ y: 0, opacity: 1 }} exit={hidden} transition={{ type: 'spring', stiffness: 340, damping: 34 }}>
          {on && (
            <button type="button" className="ListenBar-play" aria-label={status === 'paused' ? say('Carry on listening') : say('Pause')} onClick={listening.toggle}>
              <Icon name={status === 'paused' ? 'play' : 'pause'} size={26} />
            </button>
          )}
          {on && next && !notice ? (
            <p className="ListenBar-words ListenBar-next" aria-live="polite">{say('Next: {section}', { section: say(next.title) })}</p>
          ) : on && away && !notice ? (
            <button type="button" className="ListenBar-words ListenBar-back" onClick={onBack}>{say('Back to the voice')}<span>{say('Line {n} of {all}', { n: at, all: of })}</span></button>
          ) : resting ? (
            <button type="button" className="ListenBar-words ListenBar-back ListenBar-waiting" onClick={listening.openWaiting}>{waitingWords(waiting)}<Icon name="arrow" size={22} /></button>
          ) : offering ? (
            <>
              <button type="button" className="ListenBar-from" onClick={offering.onPlay}><Icon name="play" size={22} /><span>{say('Listen from line {n}', { n: offering.line })}<AIVoice /></span></button>
              <button type="button" className="ListenBar-again" onClick={offering.onStart}>{say('Start the section again')}</button>
            </>
          ) : (
            <p className="ListenBar-words" aria-live="polite">
              {(notice && say(notice)) ?? (status === 'loading' ? say('Finding the voice') : status === 'paused' ? say('Paused') : say('Tap any line to jump there'))}
              {on && !notice && <span aria-hidden="true">{say('Line {n} of {all}', { n: at, all: of })}</span>}
            </p>
          )}
          {on && (next ? (
            <button type="button" className="ListenBar-stay" onClick={listening.stop}>{say('Stay here')}</button>
          ) : (
            <button type="button" className="ListenBar-rate" aria-label={say('Speed {rate}. Change it', { rate })} onClick={() => listening.setRate(RATES[(RATES.indexOf(rate) + 1) % RATES.length])}>{rate}x</button>
          ))}
          <button type="button" className="ListenBar-close" aria-label={on ? say('Stop listening') : say('Close this message')} onClick={close}><Icon name="close" size={22} /></button>
          {on && (
            <div className="ListenBar-foot">
              <AIVoice named on={status === 'playing' && !next} />
              <ListenMore listening={listening} />
              <WayIn line={at} onLeave={listening.stop} />
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
