// The moment for a novel: take a side, then take the story somewhere.
// The reader steers, Sarvam writes a page from there, and shadow puppets act it out. Then it is the author's turn again.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { StageProps } from '../engine/stage-types'
import type { View } from '../engine/types'
import { api } from '../engine/api'
import { useSarvam } from '../engine/awake'
import { addThought, useReader } from '../engine/store'
import { showTrace } from '../engine/trace'
import { isOut } from '../engine/awake'
import { nextSection } from '../books'
import { Bead } from '../thread'
import { AIVoice, Button, Icon, Sheet } from '../ui/parts'
import { play } from '../ui/sound'
import VoiceBox from '../ui/VoiceBox'
import { actorFor, castSoFar, guestFor, moodOf, type Actor } from './novel/cast'
import { acting, choosing, tellingBeat } from './novel/staging'
import { lightIn, type Light } from './novel/light'
import { placeFor } from './novel/places'
import { sentences } from './novel/sentences'
import ReaderWords from './scripture/ReaderWords'
import { SideAnswer, type Answer } from './novel/SideAnswer'
import { SideThread } from './novel/SideThread'
import { sidesSoFar, sideText } from './novel/sides'
import { steersFor, wantsSteers } from './novel/steers'
import { Theatre } from './novel/Theatre'
import { WrittenPage } from './novel/WrittenPage'
import { useReadAloud } from './novel/useReadAloud'
import './Novel.css'
import { say } from '../engine/words'

type Phase = 'side' | 'next' | 'writing' | 'alone' | 'page'
type Written = { text: string; by: 'voice' | 'typing' | 'together'; turn: number }

export default function Novel({ book, section, lang, onDone }: StageProps) {
  const still = useReducedMotion() ?? false
  const people = useMemo(() => castSoFar(book, section), [book, section])
  const [phase, setPhase] = useState<Phase>(people.length > 1 ? 'side' : 'next')
  const [open, setOpen] = useState(still)
  const [picked, setPicked] = useState<string | null>(null)
  const [tugged, setTugged] = useState<string | null>(null)
  const [steer, setSteer] = useState('')
  const [written, setWritten] = useState<Written | null>(null)
  const [then, setThen] = useState('') // what their idea became, when it needed something from after the story's time
  const [beat, setBeat] = useState(-1) // which sentence the puppets are playing
  const [swings, setSwings] = useState(0) // each pull sets the lamp swinging
  const [settled, setSettled] = useState(false) // every word has arrived
  const [editing, setEditing] = useState(false)
  const [kept, setKept] = useState(false)
  const [trouble, setTrouble] = useState('') // why Sarvam did not write this one
  const [view, setView] = useState<View | null>(null)
  const [answer, setAnswer] = useState<Answer | null>(null) // to the side they took; null until they take one
  const voice = useReadAloud()
  const sarvam = useSarvam()
  const turn = useRef(0) // a late reply to an earlier steer, or to a side they have moved on from, is ignored

  // Where nobody wrote choices for this section, Sarvam suggests some. Without them the reader's own idea still works.
  const [suggested, setSuggested] = useState<string[]>([])
  const [noneCame, setNoneCame] = useState(false)
  useEffect(() => {
    if (!wantsSteers(book, section)) return
    let gone = false
    const asked = performance.now()
    steersFor(book, section, lang).then((reply) => {
      if (gone) return
      setSuggested(reply.steers)
      setNoneCame(!reply.steers.length)
      showTrace('Thought of what could happen next', reply.trace, asked)
    }, () => { if (!gone) setNoneCame(true) })
    return () => { gone = true; setSuggested([]); setNoneCame(false) }
  }, [book, section, lang])
  // The curtain lifts once, just after the screen has settled.
  useEffect(() => {
    if (open) return
    const wait = window.setTimeout(() => { setOpen(true); play('open') }, 350)
    return () => clearTimeout(wait)
  }, [open])
  useEffect(() => () => { turn.current++ }, [])
  // Each step is a different length, so start it from the top: its heading must never be left behind the stage.
  const step = useRef(phase)
  useLayoutEffect(() => {
    if (step.current === phase) return
    step.current = phase
    scrollTo({ top: 0, behavior: 'instant' })
  }, [phase])

  const cast = useMemo<Actor[]>(() => {
    const met = people.map((p) => actorFor(book, p))
    const guest = steer && phase !== 'side' && phase !== 'next' ? guestFor(book, steer) : undefined
    const all = guest && met.length < 4 ? [...met, guest] : met
    return all.length ? all : [actorFor(book, { id: 'someone', name: 'someone', who: '' })]
  }, [people, steer, phase, book])
  const mood = steer && phase !== 'next' ? moodOf(steer) : 'plain'
  const onStage = phase === 'writing' || phase === 'alone' || phase === 'page'
  const place = useMemo(() => placeFor(book.id, section.id, onStage ? steer : '', section.chapter?.number), [book, section, onStage, steer])
  const script = useMemo(() => (written && phase === 'page' ? sentences(written.text) : []), [written, phase])
  // Without motion the puppets hold the one picture that tells the most.
  const playing = still ? tellingBeat(cast, script) : beat
  const scene = useMemo(
    () => (onStage ? acting(cast, script, playing, mood, place) : choosing(cast, phase === 'side' ? picked : null, tugged, open, place)),
    [onStage, cast, script, playing, mood, place, phase, picked, tugged, open],
  )
  const light: Light = scene.light ?? (onStage ? lightIn(steer) ?? (mood === 'plain' ? place.light : mood) : place.light)

  const thoughts = useReader((s) => s.thoughts)
  const sides = useMemo(() => sidesSoFar(book, thoughts), [book, thoughts])

  const pick = useCallback((id: string) => { setPicked(id); setSwings((n) => n + 1); play('pluck') }, [])
  const pulls = useMemo(() => (phase === 'side' ? { people, picked, onTug: setTugged, onPick: pick } : undefined), [phase, people, picked, pick])
  const chosen = people.find((p) => p.id === picked)
  // If a phone is still too short for the box to say why in, the page goes to it, once the stage has given up its height.
  const why = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (phase !== 'side' || !picked || !matchMedia('(max-width: 899px)').matches) return
    const wait = window.setTimeout(() => why.current?.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }), still ? 0 : 750)
    return () => clearTimeout(wait)
  }, [picked, phase, still])

  function saySide(text: string, by: 'voice' | 'typing') {
    const who = say(chosen!.name)
    addThought({ bookId: book.id, sectionId: section.id, kind: 'view', text: sideText(who, text), lang, by })
    play('knot')
    setPhase('next')
    if (isOut()) return // no answer can come, so no room is kept for one
    // The story goes on at once. The answer catches up with them there.
    setAnswer('coming')
    const mine = turn.current
    api.reflect({ book: book.id, section: section.id, lang, thought: text, kind: 'side', who }).then(
      (reply) => {
        showTrace('Answered why you took a side', reply.trace)
        if (mine === turn.current) setAnswer(reply.reply?.trim() ? reply : 'none')
      },
      () => { if (mine === turn.current) setAnswer('none') },
    )
  }

  function show(text: string, by: Written['by']) {
    setBeat(-1)
    setSettled(false); setEditing(false); setKept(false)
    setWritten({ text, by, turn: turn.current })
    setPhase('page')
    play('page')
  }

  async function takeTurn(where: string) {
    const mine = ++turn.current
    voice.stop()
    setSteer(where); setBeat(-1); setSettled(false); setThen(''); setAnswer(null)
    setPhase('writing')
    try {
      const reply = await api.continueStory({ book: book.id, section: section.id, characterId: picked ?? undefined, steer: where, lang })
      if (mine !== turn.current) return
      showTrace('Wrote on from your steer', reply.trace)
      setThen(reply.then ?? '')
      show(reply.text.trim(), 'together')
    } catch (err) {
      if (mine !== turn.current) return
      // The server's own sentences are plain enough to show; a dropped connection has none.
      setTrouble(err instanceof TypeError || !(err instanceof Error) ? say('Sarvam could not be reached just now.') : say(err.message))
      setPhase('alone')
    }
  }

  function keep() {
    if (!written?.text.trim()) return
    addThought({ bookId: book.id, sectionId: section.id, kind: 'continuation', text: written.text.trim(), lang, by: written.by })
    setKept(true); setEditing(false)
    play('knot')
  }

  const more = nextSection(book, section.id)
  const onward = more ? say('Keep a line, then read on') : say('Take one line with you')
  const lastLine = section.paragraphs.at(-1)?.lines.at(-1)?.text ?? ''
  const sideThread = <SideThread sides={sides} still={still} />
  const byHand = section.moment?.steers
  const steers = byHand?.length ? byHand : suggested
  const views = section.moment?.views ?? []
  const label = written?.by === 'together' ? say('Written by you and Sarvam, not by {author}.', { author: say(book.author) }) : say('Written by you, not by {author}.', { author: say(book.author) })

  const goesTo = byHand?.includes(steer) ? say(steer) : steer // ours is in our table; the reader's own words and suggestions stay as they are
  const heading = {
    side: chosen ? say('You are with {name}', { name: say(chosen.name) }) : say('Whose side are you on?'),
    next: say('What happens next?'),
    writing: goesTo, alone: goesTo, page: goesTo,
  }[phase]
  const under = {
    side: chosen ? say('Say why. One line is enough. Or pull another string.') : say('Pull a string.'),
    next: say('{author} has stopped here for a moment. You take it.', { author: say(book.author) }),
    writing: say('The lamp is lit. The first lines are coming.'),
    alone: trouble,
    page: '',
  }[phase]

  return (
    <main className="novel" data-phase={phase} data-picked={picked ? true : undefined}>
      <Theatre book={book} place={place} scene={scene} light={light} swings={swings} open={open} still={still} pulls={pulls} />

      <div className="novel-panel">
        <header className="novel-head" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={heading} initial={{ opacity: 0, y: still ? 0 : 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}>
              <h1 data-long={heading.length > 34 || undefined}>{heading}</h1>
              {under && <p>{under}</p>}
            </motion.div>
          </AnimatePresence>
        </header>

        {((phase === 'next' && !answer) || (phase === 'side' && !chosen)) && sideThread}
        {phase === 'next' && answer && <SideAnswer book={book} section={section} lang={lang} answer={answer} />}

        {phase === 'side' && chosen && (
          <motion.div ref={why} className="novel-say" initial={{ opacity: 0, y: still ? 0 : 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
            <VoiceBox key={chosen.id} book={book} section={section} lang={lang} label={say('Why {name}? One line is enough.', { name: say(chosen.name) })} placeholder={say('Because')} cta={say('That is my side')} onSubmit={saySide} />
          </motion.div>
        )}

        {phase === 'next' && (
          <div className="novel-next">
            {!byHand?.length && steers.length > 0 && <p className="novel-by">{say('Suggested by Sarvam, not from the book.')}</p>}
            <ul className="novel-steers">
              {steers.map((s, i) => (
                <motion.li key={s} initial={{ opacity: 0, x: still ? 0 : 36 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: still ? 0 : 0.12 + i * 0.07, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
                  <button type="button" onClick={() => takeTurn(s)}><span>{byHand?.length ? say(s) : s}</span><Icon name="arrow" /></button>
                </motion.li>
              ))}
            </ul>
            {noneCame && <p className="novel-none">{say('No suggestions came this time. Your own idea works just as well.')}</p>}
            {steers.length > 0 && <p className="novel-or">{say('Or take it somewhere else.')}</p>}
            <VoiceBox book={book} section={section} lang={lang} label={say('Where does it go now?')}  placeholder={say('Then, that evening')} cta={say('Go there')} onSubmit={(text) => takeTurn(text)} />
            {views.length > 0 && (
              <div className="novel-views">
                <p>{say('What another reader made of it')}</p>
                {views.map((v) => <button type="button" key={v.id} onClick={() => setView(v)}><strong>{say(v.who)}</strong> {say(v.when)}</button>)}
              </div>
            )}
            {written && <Button tone="ghost" onClick={() => { setPhase('page'); setSettled(true) }}>{say('Go back to the last turn')}</Button>}
            {answer && sideThread}
          </div>
        )}

        {phase === 'writing' && <div className="novel-waiting"><Bead state="thinking" size={56} /></div>}

        {phase === 'alone' && (
          <div className="novel-say">
            <p className="novel-or">{say('This one can be all yours. Write what happens and the puppets will play it.')}</p>
            <VoiceBox book={book} section={section} lang={lang} label={say('What happened then?')} placeholder={chosen ? say('{name} looked up and', { name: say(chosen.name) }) : say('Then someone looked up and')} cta={say('Put it on the page')} onSubmit={show} />
            <div className="novel-tools">
              <Button tone="quiet" onClick={() => takeTurn(steer)}>{say('Try again')}</Button>
              <Button tone="quiet" onClick={() => setPhase('next')}><Icon name="undo" /> {say('Another turn')}</Button>
            </div>
          </div>
        )}

        {phase === 'page' && written && (
          <motion.div className="novel-written" initial={{ opacity: 0, y: still ? 0 : 60 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 20 }}>
            <WrittenPage key={written.turn} before={{ text: lastLine, lang: book.language, author: book.author }} text={written.text} lang={lang} label={label}
              idea={then ? say('Your idea, as it could have gone in {year}: {then}', { year: book.year, then }) : undefined}
              kept={kept} editing={editing} still={still}
              onEdit={(text) => setWritten({ ...written, text })}
              onBeat={(_, index) => setBeat(index)} onWritten={() => setSettled(true)} />
            <div className="novel-acts" data-ready={settled || undefined}>
              {kept ? (
                <>
                  <p>{say('Tied to your thread.')}</p>
                  <Button onClick={onDone}>{onward}</Button>
                  {!more && <p className="novel-end">{say('This is the last section here. What comes after is yours to imagine.')}</p>}
                </>
              ) : (
                <Button onClick={keep} disabled={!written.text.trim()}>{say('Keep this page')}</Button>
              )}
              <div className="novel-tools">
                {sarvam && <Button tone="quiet" onClick={() => (voice.state === 'off' || voice.state === 'failed' ? voice.play(written.text, lang) : voice.stop())}>
                  <Icon name={voice.state === 'playing' ? 'stop' : 'play'} /> {{ off: say('Hear it'), loading: say('One moment'), playing: say('Stop'), failed: say('Try the voice again') }[voice.state]}<AIVoice on={voice.state === 'playing'} />
                </Button>}
                {!kept && <Button tone="quiet" onClick={() => setEditing(!editing)}><Icon name={editing ? 'check' : 'pen'} /> {editing ? say('Done') : say('Change the words')}</Button>}
                <Button tone="quiet" onClick={() => { voice.stop(); setPhase('next') }}><Icon name="undo" /> {say('Another turn')}</Button>
              </div>
            </div>
          </motion.div>
        )}

        {!kept && <button type="button" className="novel-skip" onClick={onDone}>{onward}<Icon name="arrow" /></button>}
      </div>

      <Sheet open={view !== null} onClose={() => setView(null)} title={view ? `${say(view.who)}, ${say(view.when)}` : ''}>
        {view && (
          view.form === 'quote' ? <div className="sheet-words"><ReaderWords view={view} from="en-IN" lang={lang} /></div> : (
            <div className="novel-view">
              <p>{say(view.text)}</p>
              <p className="novel-view-note">{say('This is our summary, not their words.')}</p>
              <a href={view.source.url} target="_blank" rel="noreferrer">{view.source.name}</a>
            </div>
          )
        )}
      </Sheet>
    </main>
  )
}
