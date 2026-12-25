// Try it, then tell. The reader picks one small thing, and it hangs from today as a loose thread.
// When they come back they say what happened, and that ties the loose end.
import { useMemo, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion } from 'motion/react'
import type { StageProps } from '../engine/stage-types'
import type { Thought } from '../engine/types'
import { getReader } from '../engine/store'
import { Button, Icon } from '../ui/parts'
import { play } from '../ui/sound'
import VoiceBox from '../ui/VoiceBox'
import { HoldButton } from './selfhelp/HoldButton'
import Line, { type Scrap } from './selfhelp/Line'
import { hangTry, letGo, openTry, tieTry, whens } from './selfhelp/tries'
import './SelfHelp.css'
import { say, useBookWords } from '../engine/words'

type Step = 'asking' | 'waiting' | 'tied' | 'choose' | 'own' | 'when' | 'hung'

export default function SelfHelp({ book, section, lang, onDone }: StageProps) {
  const still = useReducedMotion() ?? false
  const [open, setOpen] = useState(() => openTry(getReader().thoughts, book.id, section.id))
  const [step, setStep] = useState<Step>(open ? 'asking' : 'choose')
  const [mine, setMine] = useState<{ id: string; text: string; by: 'voice' | 'typing' }>()
  const [when, setWhen] = useState('')
  const [hung, setHung] = useState<Thought>()
  const wind = useMotionValue(0) // 0 to 1 while a time is held down: the scrap is hauled up and its thread goes round the line
  const tries = section.moment?.tries ?? []
  const words = useBookWords()

  const scraps = useMemo<Scrap[]>(() => {
    if (step === 'asking' || step === 'waiting' || step === 'tied') return open ? [{ id: open.id, words: open.text, label: open.text }] : []
    const own = mine?.id === 'own' ? mine.text : <><Icon name="pen" size={20} /> {say('Your own idea')}</>
    return [
      ...tries.map((t) => ({ id: t.id, words: <>{say(t.text)}{when && mine?.id === t.id && <em>{when}</em>}</>, label: say(t.text) })),
      { id: 'own', words: <>{own}{when && mine?.id === 'own' && <em>{when}</em>}</>, label: say('Write something of your own') },
    ]
  }, [step === 'asking' || step === 'waiting' || step === 'tied', open, mine, when, tries, words])

  function pick(id: string) {
    play('pluck')
    if (id === 'own') return setStep('own')
    setMine({ id, text: say(tries.find((t) => t.id === id)!.text), by: 'typing' })
    setStep('when')
  }
  function hang(time: string) {
    if (!mine) return
    setWhen(time)
    setHung(hangTry({ bookId: book.id, sectionId: section.id, lang }, mine.text, time, mine.by))
    play('tug')
    navigator.vibrate?.([12, 40, 20])
    setStep('hung')
  }
  function takeDown() {
    if (hung) letGo(hung)
    setHung(undefined)
    startAgain(false)
  }
  function tell(text: string, by: 'voice' | 'typing') {
    if (!open) return
    tieTry(open, text, lang, by)
    play('knot')
    setStep('tied')
  }
  function startAgain(drop: boolean) {
    if (drop && open) letGo(open)
    setOpen(undefined)
    setMine(undefined)
    setWhen('')
    setStep('choose')
  }

  const picked = step === 'choose' ? undefined : step === 'own' ? 'own' : step === 'when' || step === 'hung' ? mine?.id : open?.id
  const title = {
    asking: say('You said you would try this. What happened?'), waiting: say('That is fine. It can hang a while longer.'), tied: say('That loose end is tied'),
    choose: say('Pick one small thing to try'), own: say('What small thing will you try?'), when: say('When will you do it?'), hung: say('It hangs from today'),
  }[step]

  return (
    <main className="selfhelp" data-step={step}>
      <h1 className="selfhelp-title" aria-live="polite">{title}</h1>
      <Line key={open?.id ?? 'choose'} scraps={scraps} picked={picked} short={step === 'asking' || step === 'own'} tied={step === 'tied'} wind={wind} onPick={step === 'choose' ? pick : undefined} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.section
          key={step} className="selfhelp-below"
          initial={still ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={still ? undefined : { opacity: 0, transition: { duration: 0.1 } }}
          transition={{ duration: 0.45, delay: still ? 0 : 0.15, ease: [0.16, 1, 0.3, 1] }}
        >
          {step === 'asking' && (
            <>
              <VoiceBox book={book} section={section} lang={lang} label={say('What happened')} placeholder={say('It went well, it went badly, or nothing happened. All of it counts.')} cta={say('Tie it off')} onSubmit={tell} />
              <div className="selfhelp-actions"><Button tone="ghost" onClick={() => setStep('waiting')}>{say('I have not tried it yet')}</Button></div>
            </>
          )}
          {step === 'waiting' && (
            <div className="selfhelp-actions">
              <Button onClick={onDone}>{say('Keep going')}</Button>
              <Button tone="ghost" onClick={() => startAgain(true)}>{say('Let this one go and pick another')}</Button>
            </div>
          )}
          {step === 'tied' && (
            <>
              <p>{say('What you tried and what happened are one knot on your thread now.')}</p>
              <div className="selfhelp-actions">
                <Button onClick={() => startAgain(false)}>{say('Pick the next small thing')}</Button>
                <Button tone="ghost" onClick={onDone}>{say('Keep going')}</Button>
              </div>
            </>
          )}
          {step === 'choose' && <div className="selfhelp-actions"><Button tone="ghost" onClick={onDone}>{say('Not today')}</Button></div>}
          {step === 'own' && (
            <>
              <VoiceBox book={book} section={section} lang={lang} label={say('Small enough to do in ten minutes')} placeholder={say('I will…')} cta={say('Hang it up')} onSubmit={(text, by) => { setMine({ id: 'own', text, by }); setStep('when') }} />
              <div className="selfhelp-actions"><Button tone="ghost" onClick={() => startAgain(false)}>{say('Back to the others')}</Button></div>
            </>
          )}
          {step === 'when' && (
            <>
              <div className="selfhelp-whens">{whens.map((w) => <HoldButton key={w} wind={wind} still={still} onHeld={() => hang(say(w))}>{say(w)}</HoldButton>)}</div>
              <p className="selfhelp-hold">{say('Tap a time to hang it up, or hold it and pull it up yourself.')}</p>
              <div className="selfhelp-actions"><Button tone="ghost" onClick={() => startAgain(false)}>{say('Pick a different one')}</Button></div>
            </>
          )}
          {step === 'hung' && (
            <>
              <p>{say('It stays loose until you tell us what happened. Good or bad, that is what ties it.')}</p>
              <div className="selfhelp-actions">
                <Button onClick={onDone}>{say('Keep going')}</Button>
                <Button tone="ghost" onClick={takeDown}>{say('Take it down again')}</Button>
              </div>
            </>
          )}
        </motion.section>
      </AnimatePresence>
    </main>
  )
}
