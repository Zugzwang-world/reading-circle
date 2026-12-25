// The moment for a story in a language the reader did not grow up with: one line that puzzled them, opened up.
import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import type { StageProps } from '../engine/stage-types'
import type { GlossReply } from '../engine/api-types'
import type { Line } from '../engine/types'
import { api } from '../engine/api'
import { languageOf } from '../engine/languages'
import { addThought } from '../engine/store'
import { showTrace } from '../engine/trace'
import { nextSection } from '../books'
import { Bead } from '../thread'
import { Button, Icon } from '../ui/parts'
import { play } from '../ui/sound'
import VoiceBox from '../ui/VoiceBox'
import { AskSomeone } from './language/AskSomeone'
import { FoldedLine } from './language/FoldedLine'
import { LineScroll } from './language/LineScroll'
import './Language.css'

export default function Language({ book, section, lang, onDone }: StageProps) {
  const still = useReducedMotion() ?? false
  const [picked, setPicked] = useState<{ line: Line; from: number } | null>(null)
  const [gloss, setGloss] = useState<GlossReply | null>(null)
  const [state, setState] = useState<'waiting' | 'open' | 'failed'>('waiting')
  const [way, setWay] = useState<'own' | 'aloud'>('own')
  const [kept, setKept] = useState(false)
  const turn = useRef(0) // a late reply for an earlier line is ignored
  const native = languageOf(book.language).english

  useEffect(() => () => { turn.current++ }, [])

  async function open(line: Line, from: number) {
    const mine = ++turn.current
    setPicked({ line, from }); setGloss(null); setKept(false); setState('waiting'); setWay('own')
    play('page')
    if (matchMedia('(max-width: 899px)').matches) scrollTo({ top: 0 })
    try {
      const reply = await api.gloss({ book: book.id, section: section.id, lineId: line.id, lang })
      if (mine !== turn.current) return
      showTrace('Opened up a line', reply.trace)
      setGloss(reply); setState('open')
      play('open')
    } catch {
      if (mine === turn.current) setState('failed')
    }
  }

  function keep(text: string, by: 'voice' | 'typing') {
    addThought({ bookId: book.id, sectionId: section.id, lineId: picked!.line.id, kind: 'view', text, lang: way === 'aloud' ? book.language : lang, by })
    setKept(true)
    play('knot')
  }

  const onward = nextSection(book, section.id) ? 'On with the story' : 'Take one line with you'

  return (
    <main className="language" data-open={picked ? true : undefined}>
      <LineScroll book={book} section={section} picked={picked?.line.id} onPick={open} />

      <div className="language-side">
        {!picked && (
          <header className="language-head">
            <h1>Which line puzzled you?</h1>
            <p>Pick one from the page and it will open up.</p>
          </header>
        )}

        {picked && (
          <>
            <button type="button" className="language-back" onClick={() => { turn.current++; setPicked(null) }}><Icon name="back" /> Pick another line</button>
            <FoldedLine key={picked.line.id} book={book} section={section} line={picked.line} lang={lang} gloss={gloss} waiting={state === 'waiting'} from={picked.from} still={still} />

            {state === 'waiting' && <p className="language-waiting" role="status"><Bead state="thinking" size={40} /> Unfolding it</p>}
            {state === 'failed' && (
              <div className="language-failed">
                <p>The explanation did not come through. The line is still yours to puzzle over, and someone who speaks {native} can tell you more than we can.</p>
                <Button tone="quiet" onClick={() => open(picked.line, picked.from)}>Try again</Button>
              </div>
            )}

            {state !== 'waiting' && (
              <motion.div className="language-yours" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: still || state === 'failed' ? 0 : 1.1, duration: 0.4 }}>
                <AskSomeone book={book} line={picked.line} />
                {kept ? (
                  <div className="language-kept">
                    <p>Tied to your thread, next to this line.</p>
                    <Button onClick={onDone}>{onward}</Button>
                  </div>
                ) : (
                  <div className="language-say">
                    <h2>Now you</h2>
                    <div className="language-ways" role="group" aria-label="How to say it">
                      <button type="button" aria-pressed={way === 'own'} onClick={() => setWay('own')}>In my own words</button>
                      <button type="button" aria-pressed={way === 'aloud'} onClick={() => setWay('aloud')}>Say the line in {native}</button>
                    </div>
                    {way === 'aloud'
                      ? <p className="language-aloud" lang={book.language} style={{ fontFamily: `'${languageOf(book.language).font}', var(--ui)` }}>{picked.line.text}</p>
                      : <p className="language-hint-own">What does this line say to you now?</p>}
                    <VoiceBox key={`${picked.line.id} ${way}`} book={book} section={section} lang={way === 'aloud' ? book.language : lang}
                      label={way === 'aloud' ? 'What you said' : 'In your own words'}
                      placeholder={way === 'aloud' ? picked.line.text : 'I think it says'} cta="Keep it" onSubmit={keep} />
                  </div>
                )}
              </motion.div>
            )}
          </>
        )}
        {!kept && <button type="button" className="language-skip" onClick={onDone}>{onward} <Icon name="arrow" /></button>}
      </div>
    </main>
  )
}
