// The moment for a story in a language the reader did not grow up with: one line that puzzled them, opened up.
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { motion, useReducedMotion } from 'motion/react'
import type { StageProps } from '../engine/stage-types'
import type { Line } from '../engine/types'
import { api } from '../engine/api'
import { useSarvam } from '../engine/awake'
import { keptFor, nameOf } from '../engine/kept-with-app'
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
import type { Opened } from './language/opened'
import { SayItAloud } from './language/SayItAloud'
import './Language.css'
import { say } from '../engine/words'

export default function Language({ book, section, lang, onDone }: StageProps) {
  const still = useReducedMotion() ?? false
  const [picked, setPicked] = useState<{ line: Line; from: number } | null>(null)
  const [gloss, setGloss] = useState<Opened | null>(null)
  const [state, setState] = useState<'waiting' | 'open' | 'failed'>('waiting')
  const [way, setWay] = useState<'own' | 'aloud'>('own')
  const [kept, setKept] = useState(false)
  const turn = useRef(0) // a late reply for an earlier line is ignored
  const back = useRef<HTMLButtonElement>(null)
  const native = languageOf(book.language).english
  const sarvam = useSarvam()
  const [had, setHad] = useState<string[]>([]) // the names of what is kept with the app for this book

  useEffect(() => () => { turn.current++ }, [])
  useEffect(() => { let here = true; void keptFor(book.id, lang).then((names) => { if (here) setHad(names) }, () => {}); return () => { here = false } }, [book.id, lang])
  // While Sarvam can be asked every line opens, so none needs a mark.
  const opens = new Set(sarvam ? [] : section.paragraphs.flatMap((p) => p.lines).map((l) => l.id).filter((id) => had.includes(nameOf.gloss(section.id, id))))

  async function open(line: Line, from: number) {
    const mine = ++turn.current
    setPicked({ line, from }); setGloss(null); setKept(false); setState('waiting'); setWay('own')
    play('page')
    if (matchMedia('(max-width: 899px)').matches) scrollTo({ top: 0 })
    requestAnimationFrame(() => back.current?.focus({ preventScroll: true })) // the line they pressed has gone from the screen
    try {
      const reply = (await api.gloss({ book: book.id, section: section.id, lineId: line.id, lang })) as Opened
      if (mine !== turn.current) return
      showTrace('Opened up a line', reply.trace)
      setGloss(reply); setState('open')
      play('open')
    } catch {
      if (mine === turn.current) setState('failed')
    }
  }

  // Back among the lines, at the one they came from: a section has thirty of them.
  function toLines() {
    const from = picked?.line.id
    turn.current++
    flushSync(() => setPicked(null))
    const line = document.querySelector<HTMLElement>(`.language-scroll [data-line="${from}"]`)
    line?.scrollIntoView({ block: 'center' })
    line?.focus({ preventScroll: true })
  }

  function keep(text: string, by: 'voice' | 'typing') {
    addThought({ bookId: book.id, sectionId: section.id, lineId: picked!.line.id, kind: 'view', text, lang: way === 'aloud' ? book.language : lang, by })
    setKept(true)
    play('knot')
  }

  const stuck = lang === book.language ? [] : gloss?.words.filter((w) => !w.means).map((w) => w.word) ?? [] // in their own language they know the words
  const onward = nextSection(book, section.id) ? say('On with the story') : say('Take one line with you')

  return (
    <main className="language" data-open={picked ? true : undefined}>
      <LineScroll book={book} section={section} lang={lang} picked={picked?.line.id} opens={opens} onPick={open} />

      <div className="language-side">
        {!picked && (
          <header className="language-head">
            <h1>{say('Which line puzzled you?')}</h1>
            <p>{sarvam ? say('Pick one from the page and it will open up.')
              : opens.size ? say('Sarvam cannot open a new line just now. The lines with a loop beside them were opened before, and open at once.')
                : say('Sarvam cannot open a line just now. Pick one all the same, and say what it tells you, or ask someone who would know.')}</p>
          </header>
        )}

        {picked && (
          <>
            <button type="button" className="language-back" ref={back} onClick={toLines}><Icon name="back" /> {say('Pick another line')}</button>
            <FoldedLine key={picked.line.id} book={book} section={section} line={picked.line} lang={lang} gloss={gloss} waiting={state === 'waiting'} from={picked.from} still={still} />

            {state === 'waiting' && <p className="language-waiting" role="status"><Bead state="thinking" size={40} /> {say('Unfolding it')}</p>}
            {state === 'failed' && (
              <div className="language-failed">
                <p role="status">{sarvam ? say('The explanation did not come through.') : say('Sarvam cannot open this line just now.')}</p>
                {sarvam && <Button tone="quiet" onClick={() => open(picked.line, picked.from)}>{say('Try again')}</Button>}
              </div>
            )}

            {state !== 'waiting' && (
              <motion.div className="language-yours" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: still || state === 'failed' ? 0 : 1.1, duration: 0.4 }}>
                <AskSomeone book={book} line={picked.line} own={lang === book.language} failed={state === 'failed'} unsure={!!gloss && (gloss.more === 'unsure' || !gloss.literal || stuck.length > 0)} stuck={stuck} />
                {kept ? (
                  <div className="language-kept">
                    <p>{say('Tied to your thread, next to this line.')}</p>
                    <Button onClick={onDone}>{onward}</Button>
                  </div>
                ) : (
                  <div className="language-say">
                    <h2>{say('Now you')}</h2>
                    <div className="language-ways" role="group" aria-label={say('How to say it')}>
                      <button type="button" aria-pressed={way === 'own'} onClick={() => setWay('own')}>{say('In my own words')}</button>
                      <button type="button" aria-pressed={way === 'aloud'} onClick={() => setWay('aloud')}>{say('Say the line in {language}', { language: say(native) })}</button>
                    </div>
                    {way === 'aloud' ? (
                      <SayItAloud key={picked.line.id} book={book} section={section} lang={lang} line={picked.line} onKeep={(text) => keep(text, 'voice')} />
                    ) : (
                      <>
                        <p className="language-hint-own">{say('What does this line say to you now?')}</p>
                        <VoiceBox key={picked.line.id} book={book} section={section} lang={lang} label={say('In your own words')}
                          placeholder={say('I think it says')} cta={say('Keep it')} onSubmit={keep} />
                      </>
                    )}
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
