// One verse, many readers. You say what the verse says to you, and it re-sets itself around the words you leaned on.
// Only then do other people's readings open, on a line of time that ends with yours.
// The app never says what the verse means, and never says who is right.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform, type AnimationPlaybackControls } from 'motion/react'
import { api } from '../engine/api'
import { languageOf } from '../engine/languages'
import type { StageProps } from '../engine/stage-types'
import { addThought, getReader } from '../engine/store'
import { showTrace } from '../engine/trace'
import type { SectionMoment } from '../engine/types'
import { Button } from '../ui/parts'
import { play } from '../ui/sound'
import VoiceBox from '../ui/VoiceBox'
import Everyone from './scripture/Everyone'
import { compareReadings, evenReading, leanedPhrases, readingFromView, readingFromWeights, type Reading } from './scripture/lean'
import ReaderWords from './scripture/ReaderWords'
import TimeLine, { type Stop } from './scripture/TimeLine'
import VerseType from './scripture/VerseType'
import './Scripture.css'
import { drawnIn, say, useBookWords } from '../engine/words'

type Step = 'arriving' | 'ask' | 'weighing' | 'yours' | 'others' | 'everyone'

export default function Scripture(props: StageProps) {
  const { verse, views } = props.section.moment ?? {}
  // A section without a verse has nothing to open here, so the reader simply goes on.
  useEffect(() => { if (!verse) props.onDone() }, [verse])
  return verse ? <OneVerse {...props} verse={verse} views={views ?? []} /> : null
}

type VerseProps = StageProps & { verse: NonNullable<SectionMoment['verse']>; views: NonNullable<SectionMoment['views']> }

function OneVerse({ book, section, lang, onDone, verse, views }: VerseProps) {
  const still = useReducedMotion() ?? false
  const ids = useMemo(() => verse.phrases.map((p) => p.id), [verse])
  const words = useBookWords()
  const phrases = useMemo(() => verse.phrases.map((p) => ({ ...p, text: say(p.text) })), [verse, words])
  const texts = useMemo(() => phrases.map((p) => p.text), [phrases])
  const others = useMemo(() => [...views].sort((a, b) => a.sortYear - b.sortYear), [views])
  // Someone who comes back finds the view they already gave.
  const [said, setSaid] = useState(() => getReader().thoughts.filter((t) => t.kind === 'view' && t.bookId === book.id && t.sectionId === section.id).at(-1)?.text ?? '')
  const [step, setStep] = useState<Step>(still ? 'ask' : 'arriving')
  const [mine, setMine] = useState<Reading>()
  const [failed, setFailed] = useState(false)

  const readings = useMemo(() => [...others.map((v) => readingFromView(v, ids)), mine ?? evenReading(ids.length)], [others, ids, mine])
  const last = readings.length - 1
  const at = useMotionValue(last)
  const held = useMotionValue(0) // 1 while a finger is on the line of readers
  // A reader's words slide with the finger too: away as you leave them, in from the other side as you reach the next.
  const beside = useTransform(at, (p) => (Math.round(p) - p) * 72)
  const clear = useTransform(at, (p) => 1 - Math.max(0, Math.min(1, (Math.abs(p - Math.round(p)) - 0.08) / 0.36)))
  const [active, setActive] = useState(last)
  useMotionValueEvent(at, 'change', (p) => setActive(Math.max(0, Math.min(last, Math.round(p)))))

  const stops = useMemo<Stop[]>(() => [
    ...others.map((v) => ({ id: v.id, who: v.who, when: v.when, year: v.sortYear })),
    { id: 'you', who: say('You'), when: say('Today'), year: new Date().getFullYear() },
  ], [others])

  // The question is asked in the reader's language when it can be: from our own table if it is there, otherwise carried over
  // by Sarvam. English stays if the translation does not come.
  const [ask, setAsk] = useState({ text: verse.ask, lang: book.language })
  useEffect(() => {
    let here = true
    const askLang = drawnIn(verse.ask, book.language)
    setAsk({ text: say(verse.ask), lang: askLang })
    if (lang !== askLang) {
      api.carry({ text: verse.ask, from: book.language, to: lang })
        .then((reply) => { if (here) { setAsk({ text: reply.text, lang }); showTrace(say('Asked the question in {language}', { language: say(languageOf(lang).english) }), reply.trace) } })
        .catch(() => {})
    }
    return () => { here = false }
  }, [verse, lang, book.language, words])

  // The original stands alone for a moment before the English and the question arrive. It rises out of the way first,
  // so the two are never read across each other.
  const [risen, setRisen] = useState(step !== 'arriving')
  useEffect(() => {
    if (risen) return
    const wait = step === 'arriving' ? setTimeout(() => setStep('ask'), 2300) : setTimeout(() => setRisen(true), 650)
    return () => clearTimeout(wait)
  }, [step, risen])

  async function weigh(text: string) {
    setSaid(text)
    setFailed(false)
    setStep('weighing')
    try {
      // The wave runs for at least a second, so a quick answer does not make the type jump.
      const [reply] = await Promise.all([api.lean({ book: book.id, section: section.id, view: text }), pause(still ? 0 : 1000)])
      showTrace('Found the words your view leans on', reply.trace)
      setMine(readingFromWeights(reply.weights, ids))
    } catch {
      setMine(evenReading(ids.length))
      setFailed(true)
    }
    play('knot')
    setStep('yours')
  }
  function submit(text: string, by: 'voice' | 'typing') {
    addThought({ bookId: book.id, sectionId: section.id, lineId: verse.lineIds[0], kind: 'view', text, lang, by })
    void weigh(text)
  }

  // Moving along the line. The first time, it goes back to the oldest reader and plays forward by itself.
  const moving = useRef<AnimationPlaybackControls>(undefined)
  const run = useRef(0) // each play-through has a number, so touching the line ends only the one that is running
  const [isPlaying, setIsPlaying] = useState(false)
  const hold = () => { run.current++; setIsPlaying(false); moving.current?.stop() }
  const goTo = (index: number) => {
    moving.current?.stop()
    if (still) { at.set(index); return Promise.resolve() }
    moving.current = animate(at, index, { type: 'spring', stiffness: 70, damping: 17 })
    return moving.current.finished
  }
  useEffect(() => hold, [])

  async function playThrough() {
    const mineRun = ++run.current
    const ended = () => run.current !== mineRun
    setIsPlaying(true)
    moving.current?.stop()
    moving.current = animate(at, 0, { duration: Math.min(2.2, 0.8 + last * 0.22), ease: [0.65, 0, 0.35, 1] })
    await moving.current.finished
    for (let i = 0; i <= last; i++) {
      if (ended()) return
      if (i) { play('pluck'); await goTo(i) }
      if (i < last) await pause(Math.min(5200, 1900 + others[i].text.length * 14))
    }
    if (!ended()) hold()
  }
  function openOthers() {
    setStep('others')
    if (still) at.set(0)
    else void playThrough()
  }

  // A long view may have been scrolled. The next reader starts at the verse again.
  useEffect(() => {
    if (scrollY > 0) scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' })
  }, [active, step])

  // On a phone the original steps aside for the other readers. The verse glides up into its place.
  const room = useRef<HTMLElement>(null)
  const top = useRef<number>(undefined)
  useLayoutEffect(() => {
    const el = room.current!.querySelector<HTMLElement>('.verse-type')!
    const was = top.current ?? el.offsetTop
    top.current = el.offsetTop
    if (!still && was !== el.offsetTop) el.animate([{ transform: `translateY(${was - el.offsetTop}px)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.16, 1, .3, 1)' })
  }, [step])

  const sum = useMemo(() => compareReadings(readings), [readings])
  const everyone = step === 'everyone'
  const shownReadings = useMemo(() => (everyone ? [sum.together] : readings), [everyone, sum, readings])
  const steady = useMotionValue(0) // the woven verse does not follow the line
  const leaned = leanedPhrases(readings[last], texts)
  const reader = active < last ? others[active] : undefined
  const lineShown = step === 'others' || everyone
  // Books print the original in Devanagari, in Bangla, or spelled in English letters. Each needs its own font.
  const original = verse.original.join(' ')
  const script = /[\u0900-\u0963]/.test(original) ? { lang: 'sa', font: languageOf('hi-IN').font } : /[\u0980-\u09FF]/.test(original) ? { lang: 'bn', font: languageOf('bn-IN').font } : undefined
  const theirFont = `'${languageOf(lang).font}', var(--ui)`
  const saidFont = { fontFamily: `var(--read), ${theirFont}` }

  return (
    <main ref={room} className="scripture" data-step={step}>
      <div className="scripture-verse">
        <div className="scripture-original" lang={script?.lang} style={script && { fontFamily: `'${script.font}', var(--ui)` }}>
          {verse.original.map((line, i) => (
            <motion.p
              key={line}
              initial={still ? false : { opacity: 0 }}
              animate={{ opacity: step === 'arriving' ? 1 : 0.72 }}
              transition={{ duration: 0.9, delay: step === 'arriving' ? 0.15 + i * 0.6 : 0 }}
            >
              {line}
            </motion.p>
          ))}
        </div>
        <VerseType
          phrases={phrases} readings={shownReadings} at={everyone ? steady : at} held={held}
          waiting={step === 'weighing' && !still} hidden={!risen} woven={everyone ? readings : undefined}
        />
        <p className="scripture-ref">{say(book.title)}, {say(verse.ref)}{book.translator ? say(texts[0] === verse.phrases[0].text ? '. English by {name}, {year}' : '. Our own words, made with Sarvam from the English by {name}, {year}', { name: say(book.translator), year: book.year }) : ''}</p>
      </div>

      <div className="scripture-side">
        <AnimatePresence mode="wait" initial={false}>
          <motion.section
            key={step}
            initial={still ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={still ? undefined : { opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            {step === 'ask' && (
              <>
                <h1 className="scripture-ask" lang={ask.lang} style={ask.lang === 'en-IN' ? undefined : { fontFamily: theirFont }}>{ask.text}</h1>
                <VoiceBox book={book} section={section} lang={lang} label={say('In your words')} placeholder={say('In your own words, in any language')} cta={say('This is how I read it')} onSubmit={submit} />
                {said && <Button tone="ghost" onClick={() => void weigh(said)}>{say('Use what I said last time')}</Button>}
                <Button tone="ghost" onClick={onDone}>{say('Keep going')}</Button>
              </>
            )}

            {step === 'weighing' && (
              <>
                <p className="scripture-said" style={saidFont}>{said}</p>
                <p className="scripture-note" role="status">{say('Listening for the words you lean on')}</p>
              </>
            )}

            {step === 'yours' && (
              <>
                <h1 className="scripture-ask">{leaned.length ? say('The verse, the way you read it') : say('Your view is on the thread')}</h1>
                <p className="scripture-said" style={saidFont}>{said}</p>
                <p className="scripture-note">
                  {failed ? say('We could not weigh your words just now, so the verse stays even. What you said is kept.')
                    : leaned.length ? say('The heavy words are the ones Sarvam heard you lean on. It is not a mark, and not what the verse means.')
                      : say('No words stood out from the rest, so the verse stays even.')}
                </p>
                <div className="scripture-actions">
                  {others.length > 0
                    ? <Button onClick={openOthers}>{others.length === 1 ? say('Meet another reader') : say('Meet {n} other readers', { n: others.length })}</Button>
                    : <Button onClick={onDone}>{say('Keep going')}</Button>}
                  <Button tone="ghost" onClick={() => { setMine(undefined); setStep('ask') }}>{say('Say it another way')}</Button>
                </div>
              </>
            )}

            {step === 'others' && <motion.div style={{ x: beside, opacity: clear }}>{reader
              ? <ReaderWords key={reader.id} view={reader} from={book.language} lang={lang} onTouch={hold} />
              : (
                <article className="reader-words">
                  <header><h2>{say('You')}</h2><p>{say('Today')}</p></header>
                  <blockquote data-form="quote" data-long={said.length > 260 || undefined} style={saidFont}>{said}</blockquote>
                </article>
              )}</motion.div>}

            {everyone && <Everyone readings={readings} texts={texts} />}
          </motion.section>
        </AnimatePresence>
        {lineShown && <p className="scripture-honest">{say('Which words each reader leans on is our reading of what they wrote.')}</p>}
      </div>

      {lineShown && (
        <motion.footer className="scripture-line" initial={still ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 20 }}>
          <TimeLine stops={stops} at={at} held={held} active={active} quiet={everyone} onHold={hold} onGo={(i) => { if (everyone) setStep('others'); void goTo(i) }} />
          <div className="scripture-actions">
            {everyone ? (
              <Button onClick={onDone}>{say('Keep going')}</Button>
            ) : (
              <>
                <Button onClick={() => { hold(); play('weave'); setStep('everyone') }}>{say('See them all at once')}</Button>
                <Button tone="ghost" onClick={() => (isPlaying ? hold() : void playThrough())}>{isPlaying ? say('Pause') : say('Play again')}</Button>
              </>
            )}
          </div>
        </motion.footer>
      )}
    </main>
  )
}

const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))
