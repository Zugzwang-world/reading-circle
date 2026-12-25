// "The page comes alive": the reader answered, and the section's own picture shows exactly what they missed.
// Every thread in it is a line of the text; tapping one shows that line. One thread can come loose for them to put back,
// and where the picture has moving parts, the threads fall away and the reader runs it.
import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { StageProps } from '../engine/stage-types'
import type { AnswerRecord } from '../engine/types'
import { languageOf } from '../engine/languages'
import { numberedLines } from '../engine/lines'
import { useReader } from '../engine/store'
import { Bead } from '../thread'
import { Button } from '../ui/parts'
import { play } from '../ui/sound'
import { Run } from './textbook/run/Run'
import { toyFor } from './textbook/run/toys'
import { StitchedMap } from './textbook/StitchedMap'
import { sceneFor } from './textbook/scenes'
import { useClearUp } from './textbook/useClearUp'
import './Textbook.css'
import { say } from '../engine/words'

const none: AnswerRecord[] = []
type Step = 'look' | 'whole' | 'repair' | 'tied' | 'falling' | 'run'

export default function Textbook({ book, section, lang, onDone }: StageProps) {
  const answers = useReader((s) => s.progress[book.id]?.[section.id]?.answers) ?? none
  const answer = answers[answers.length - 1]
  const map = section.moment?.map
  const scene = sceneFor(book.id, section.id)
  const toy = toyFor(book.id, section.id)
  const still = !!useReducedMotion()
  const lines = useMemo(() => numberedLines(section), [section])
  const clearUp = useClearUp(book, section, answer, lang)
  const [step, setStep] = useState<Step>('look')
  const [open, setOpen] = useState<string | null>(null)
  const [said, setSaid] = useState<{ text: string; tries: number } | null>(null)
  // The threads fall off the cloth first, and then the picture underneath begins to move.
  useEffect(() => {
    if (step !== 'falling') return
    const wait = setTimeout(() => setStep('run'), still ? 0 : 650)
    return () => clearTimeout(wait)
  }, [step, still])

  if (!map) return (
    <main className="textbook textbook--bare"><p>{say('There is no picture for this section yet.')}</p><Button tone="main" onClick={onDone}>{say('Go on')}</Button></main>
  )

  const all = map.arrows.map((a) => a.id)
  // Theirs: the threads chosen for their answer, or the ones their question was about.
  const about = answer ? map.arrows.filter((a) => answer.lineIds.includes(a.lineId)).map((a) => a.id) : []
  const theirs = clearUp.state === 'chosen' ? clearUp.arrowIds : about
  const lit = theirs.length ? theirs : all
  const few = clearUp.state === 'chosen' && step === 'look'
  const asking = clearUp.state === 'asking'
  // A thread that carries something is the clearer one to put back.
  const loose = map.arrows.find((a) => lit.includes(a.id) && scene.flows[a.id]) ?? map.arrows.find((a) => lit.includes(a.id)) ?? map.arrows[0]
  const shown = asking || step === 'falling' ? [] : few ? theirs : step === 'repair' ? [...lit, ...all.filter((id) => !lit.includes(id))].filter((id) => id !== loose.id) : [...lit, ...all.filter((id) => !lit.includes(id))]
  const label = (id: string) => map.boxes.find((b) => b.id === id)?.label ?? ''
  const lineOf = (lineId: string) => lines.find((l) => l.id === lineId)
  const opened = map.arrows.find((a) => a.id === open)
  // In another language a thread is read as one sentence of its own, since the words do not fall in the same order.
  const whole = opened && `${label(opened.from)} ${opened.verb} ${label(opened.to)}`
  const told = whole && say(whole) !== whole ? say(whole) : undefined

  const note = clearUp.state === 'chosen' ? clearUp.note : null
  const heading = asking ? say('Finding the threads that clear this up')
    : step === 'repair' ? say('One thread came loose. Put it back.')
    : step === 'tied' ? say('Tied, and by your own hand.')
    : note ? note
    : clearUp.state === 'chosen' ? say('These are the threads to look at.')
    : answer?.result === 'right' ? (theirs.length ? say('You had it. Your part is lit.') : say('You had it. Here is how it all joins up.'))
    : answer && theirs.length ? say('Here is the whole picture, with the part you were asked about lit.')
    : say('Here is how it all joins up.')
  const noteIsTheirs = heading === note && lang !== 'en-IN'

  const show = (next: Step) => { setStep(next); setOpen(null); setSaid(null) }
  const join = (from: string, to: string) => {
    if (from === loose.from && to === loose.to) { play('right'); show('tied'); setOpen(loose.id); return }
    play('notyet')
    const tries = (said?.tries ?? 0) + 1
    const other = map.arrows.find((a) => a.id !== loose.id && ((a.from === from && a.to === to) || (a.from === to && a.to === from)))
    const text = from === loose.to && to === loose.from ? say('Those are the two parts, but it runs the other way. Start from the other end.')
      : other ? say('Those two do join: {from} {verb} {to}. This thread says something else.', { from: say(label(other.from)), verb: say(other.verb), to: say(label(other.to)) })
      : say('{from} {verb} {to}? The text does not say that.', { from: say(label(from)), verb: say(loose.verb), to: say(label(to)) })
    setSaid({ text, tries })
  }

  if (step === 'run' && toy) return (
    <main className="textbook">
      <Run book={book} section={section} lang={lang} toy={toy} still={still} theirs={theirs} note={note} onDone={onDone} onThreads={() => show('whole')} />
    </main>
  )

  return (
    <main className="textbook">
      <header className="textbook-note" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.h1 key={heading} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            data-long={heading.length > 60 || undefined} lang={noteIsTheirs ? lang.slice(0, 2) : 'en'} style={noteIsTheirs ? { fontFamily: `'${languageOf(lang).font}', var(--display)` } : undefined}>{heading}</motion.h1>
        </AnimatePresence>
        {asking && <Bead state="thinking" size={22} />}
      </header>

      <StitchedMap map={map} scene={scene} still={still} shown={shown} lit={step === 'tied' ? [loose.id] : lit} open={open}
        onOpen={(id) => { play('pluck'); setOpen(id) }} repair={step === 'repair' ? { arrowId: loose.id, onJoin: join } : undefined} />

      <div className="textbook-side">
        <div className="textbook-line" aria-live="polite">
          {step === 'repair' ? (
            <>
              <p className="textbook-loose"><span className="textbook-gap" aria-label={say('something')} /> <b>{say(loose.verb)}</b> <span className="textbook-gap" aria-label={say('something')} /></p>
              <p className="textbook-help">{said ? said.text : say('Pull it from the part it starts at to the part it ends at. You can also tap one, then the other.')}</p>
              {said && said.tries > 1 && <Quote text={lineOf(loose.lineId)?.text} n={lineOf(loose.lineId)?.n} />}
            </>
          ) : opened ? (
            <motion.div key={opened.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
              <p className="textbook-fact">{told ?? <>{say(label(opened.from))} <b>{say(opened.verb)}</b> {say(label(opened.to))}</>}</p>
              <Quote text={lineOf(opened.lineId)?.text} n={lineOf(opened.lineId)?.n} />
            </motion.div>
          ) : !asking && <p className="textbook-help">{say('Every thread comes from one line of the text. Tap a thread to read it.')}</p>}
        </div>
        <div className="textbook-go">
          {toy && !asking && step !== 'repair' && <Button tone="main" onClick={() => { play('open'); show('falling') }}>{say('Now run it yourself')}</Button>}
          {few && <Button tone={toy ? 'quiet' : 'main'} onClick={() => { play('weave'); show('whole') }}>{say('See the whole picture')}</Button>}
          {!asking && !few && (step === 'look' || step === 'whole') && <Button tone={toy ? 'quiet' : 'main'} onClick={() => { play('tug'); show('repair') }}>{say('Try it by hand')}</Button>}
          {step === 'tied' && <Button tone={toy ? 'quiet' : 'main'} onClick={onDone}>{say('Go on')}</Button>}
          {step !== 'tied' && <Button tone="quiet" onClick={onDone}>{step === 'repair' ? say('Leave it and go on') : say('Go on')}</Button>}
        </div>
      </div>
    </main>
  )
}

function Quote({ text, n }: { text?: string; n?: number }) {
  return text ? <blockquote className="textbook-quote"><p>{text}</p><footer>{say('Line {n}', { n: n ?? '' })}</footer></blockquote> : null
}
