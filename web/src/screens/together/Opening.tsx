// The moment a note opens. Its writer's thread runs in under the line, is knotted to the reader's own,
// and the folded cloth drops open from it with their words.
import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { useSpeech } from '../../audio/useSpeech'
import { dayOf, markOpened, type Arrived } from '../../engine/together'
import { useSarvam } from '../../engine/awake'
import type { LangCode } from '../../engine/types'
import { dayInWords, say } from '../../engine/words'
import type { Places } from '../../stages/read/usePlaces'
import { Knot, ThreadPath } from '../../thread'
import { AIVoice, Button, Icon } from '../../ui/parts'
import { play } from '../../ui/sound'
import { BELOW_BEAD } from './AtTheLine'
import { Letter } from './Letter'
import { TheirVoice } from './TheirVoice'
import { TwoTongues, type Shown } from './TwoTongues'
import { useTheirVoice } from './useTheirVoice'
import { nameShown } from './sample'
import './Opening.css'

type Props = { note: Arrived; places: Places; knotX: number; lang: LangCode; glide: (top: number) => void; onAnswer: () => void; onClose: () => void }

export function Opening({ note, places, knotX, lang, glide, onAnswer, onClose }: Props) {
  const still = useReducedMotion() ?? false
  const [step, setStep] = useState<'thread' | 'cloth' | 'words' | 'away'>(still ? 'words' : 'thread')
  const [shown, setShown] = useState<Shown>({ text: note.words, lang: note.lang })
  const [aloud, setAloud] = useState(shown)
  const voice = useSpeech()
  const theirs = useTheirVoice(note, aloud)
  const sarvam = useSarvam()
  const box = useRef<HTMLDivElement>(null)
  const who = nameShown(note.from)

  useEffect(() => {
    markOpened(note.id)
    if (still) return
    const cloth = setTimeout(() => { setStep('cloth'); play('page') }, 820)
    const words = setTimeout(() => setStep('words'), 1750)
    return () => { clearTimeout(cloth); clearTimeout(words) }
  }, [note.id, still])
  // The page moves just enough for the whole cloth to be on the screen, with its line still showing above it.
  const fit = useCallback((room: number) => {
    const line = places.lines[note.lineId], tall = box.current?.offsetHeight
    if (!line || !tall) return
    const under = line.bottom + places.pageTop // the foot of the line, on the whole page
    const now = under - scrollY
    const want = Math.max(96, Math.min(now, innerHeight * 0.42, innerHeight - tall * room - 40))
    if (Math.abs(now - want) > 6) glide(under - want)
  }, [places, note.lineId, glide])
  useEffect(() => fit(1.12), []) // a little room to spare, because the other language may take more
  useEffect(() => {
    if (step !== 'words') return
    const later = setTimeout(() => fit(1), 620)
    return () => clearTimeout(later)
  }, [shown.text, step, theirs.offered])

  // The cloth takes the focus once it is open, so a keyboard and a screen reader arrive at the words.
  useEffect(() => { if (step === 'words') box.current?.focus({ preventScroll: true }) }, [step])

  const close = () => {
    voice.stop()
    theirs.stop()
    if (still) return onClose()
    setStep('away')
    setTimeout(() => { play('knot'); onClose() }, 520)
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) close() }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  // The words on the cloth change with the language, so a voice that is saying the old ones stops.
  const saidIn = useRef(lang)
  useEffect(() => {
    if (saidIn.current === lang) return
    saidIn.current = lang
    byHand.current = false // the words are laid out anew, and the page moves with them
    voice.stop()
    theirs.stop()
  }, [lang])
  // Whoever has read on past the whole cloth has done with it, and it folds itself. Never while it is being heard, and
  // never because the page moved by itself: a note that folds unseen would be lost.
  const byHand = useRef(false)
  useEffect(() => {
    const yes = (e: Event) => { if (!(e instanceof KeyboardEvent) || /^(Arrow|Page|End$| $)/.test(e.key)) byHand.current = true }
    const ways = ['wheel', 'touchmove', 'keydown'] as const
    ways.forEach((way) => addEventListener(way, yes, { passive: true }))
    return () => ways.forEach((way) => removeEventListener(way, yes))
  }, [])
  const busy = voice.state === 'speaking' || voice.state === 'loading' || !!theirs.speaking || !!theirs.asking
  useEffect(() => {
    if (step !== 'words' || busy) return
    const watch = new IntersectionObserver(([seen]) => { if (byHand.current && !seen.isIntersecting && seen.boundingClientRect.bottom <= 0) close() })
    watch.observe(box.current!)
    return () => watch.disconnect()
  }, [step, busy])

  const line = places.lines[note.lineId]
  if (!line) return null
  const w = places.width, y = line.bottom + 11
  const left = Math.max(14, Math.min(places.textLeft - 26, 90)), right = Math.min(w - 12, places.textRight + 8)
  const sag = 12
  const path = `M${w + 30} ${y - 8}C${w * 0.8} ${y + sag} ${w * 0.45} ${y + sag + 3} ${left + 18} ${y + 3}C${left - 6} ${y - 4} ${knotX + 9} ${(line.first + y) / 2} ${knotX} ${line.first + BELOW_BEAD}`
  const open = step === 'cloth' || step === 'words'
  const speaking = voice.state === 'speaking' || voice.state === 'loading'
  // Two buttons that say the same words would only be a puzzle: the app's voice steps back while theirs can say it.
  const theirsWillDo = theirs.offered && (theirs.state === 'ready' || theirs.state === 'getting') && theirs.lang === aloud.lang && !speaking

  return (
    <div className="Opening" data-dye={note.dye}>
      <svg className="Opening-thread" width={w} height={places.height} aria-hidden="true">
        <ThreadPath d={path} width={3.4} color="var(--theirs)" progress={step === 'thread' ? 0.999 : step === 'away' ? 0 : 1} slack={open ? 0.12 : 0} shiver={theirs.playing ? theirs.level : undefined} />
      </svg>
      <motion.div
        className="Opening-hang" style={{ top: y + 9, left, width: right - left }}
        initial={still ? false : { opacity: 0, y: -8 }} animate={{ opacity: open ? 1 : 0, y: open ? 0 : -8 }} transition={{ duration: 0.2, delay: step === 'away' ? 0.36 : 0 }}
      >
        <div ref={box} tabIndex={-1} role="region" aria-label={who ? say('A note from {name}', { name: who }) : say('A note for you')} className="Opening-box">
          <Letter dye={note.dye} open={open}>
            <TwoTongues key={lang} note={note} lang={lang} ready={step === 'words'} speaking={theirs.speaking} asking={theirs.asking} onShown={(words, theirs) => { setShown(words); setAloud(theirs) }} />
            <motion.div className="Opening-foot" initial={false} animate={{ opacity: step === 'words' ? 1 : 0 }} transition={{ delay: still ? 0 : 0.7, duration: 0.4 }}>
              <p className="Opening-from">{who && <b>{who}</b>}<span>{dayInWords(dayOf(note))}</span></p>
              {theirs.offered && <TheirVoice voice={theirs} who={who} from={note.lang} reader={lang} onHear={() => { voice.stop(); void theirs.hear() }} />}
              <div className="Opening-row" data-second={theirs.offered && theirs.state !== 'gone' && !theirsWillDo || undefined}>
                {sarvam && !theirsWillDo && <button type="button" onClick={() => { if (speaking) return voice.stop(); theirs.stop(); void voice.say(shown.text, shown.lang) }}><Icon name={speaking ? 'stop' : 'sound'} size={22} />{speaking ? say('Stop') : say('Hear it')}<AIVoice on={speaking} /></button>}
                <button type="button" onClick={onAnswer}><Icon name="pen" size={22} />{say('Answer')}</button>
              </div>
              <p className="Opening-voice" role="status">
                {voice.state === 'failed' ? say('The voice is not coming through just now.') : speaking ? (who ? say('This is the app’s voice, not {name}’s.', { name: who }) : say('This is the app’s voice, not theirs.')) : ''}
              </p>
              <Button className="Opening-on" onClick={close}>{say('Fold it and read on')}</Button>
            </motion.div>
          </Letter>
        </div>
        <svg className="Opening-pins" width="100%" height="1" aria-hidden="true"><Knot x={16} y={2} r={6} tied={open} color="var(--theirs)" /></svg>
        <svg className="Opening-pins Opening-pins-right" width="1" height="1" aria-hidden="true"><Knot x={-16} y={2} r={6} tied={open} color="var(--theirs)" /></svg>
      </motion.div>
    </div>
  )
}
