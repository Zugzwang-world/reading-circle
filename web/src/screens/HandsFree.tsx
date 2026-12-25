// Hands-free reading: one tap, then the phone can lie on the table. The app reads, asks, listens, answers and goes on.
import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { nextSection } from '../books'
import { languageOf } from '../engine/languages'
import { go, routes, useRoute } from '../engine/router'
import { useReader } from '../engine/store'
import type { Book, Section, Stage } from '../engine/types'
import { say } from '../engine/words'
import { askForMicrophone } from '../handsfree/ear'
import { phrase } from '../handsfree/phrases'
import { readHandsFree, type HandsFreeRun, type Scene, type Turn } from '../handsfree/run'
import SpokenWords from '../handsfree/SpokenWords'
import Strand from '../handsfree/Strand'
import { useAwakeScreen } from '../handsfree/useAwakeScreen'
import * as voice from '../handsfree/voice'
import { LiveWords } from '../ui/LiveWords'
import { AIVoice, Icon, type IconName } from '../ui/parts'
import './HandsFree.css'

const start: Scene = { turn: 'waiting', words: '', lang: 'en-IN', look: 'own', heard: null, saying: null, line: 1, knots: 0, trouble: null }

export default function HandsFree({ book, section }: { book: Book; section: Section }) {
  const lang = useReader((s) => s.lang)
  const { params } = useRoute()
  const [from] = useState(() => Number(params.get('from')) || 1)
  const [scene, setScene] = useState<Scene>(start)
  const [begun, setBegun] = useState(false)
  // The two words that matter most are shown in the reader's language even where the rest of the app is not translated yet.
  const [yourTurn, setYourTurn] = useState(() => say('Your turn'))
  const run = useRef<HandsFreeRun | null>(null)
  const before = useRef<Turn>('app') // whose turn it was when the reader paused
  const still = useReducedMotion()
  const forChildren = book.kind === 'children' // read aloud only: a child's voice is never recorded
  useAwakeScreen(begun)

  const begin = useCallback((asked: boolean, place?: { from: number; resume: Stage; knots: number }) => {
    voice.wake() // must happen inside the tap
    setBegun(true)
    setScene({ ...start, turn: 'thinking', knots: place?.knots ?? 0 })
    const mine = readHandsFree({
      book, section, lang, from: place?.from ?? from, resume: place?.resume, knots: place?.knots,
      show: (change) => setScene((s) => {
        if (change.turn === 'paused' && s.turn !== 'paused') before.current = s.turn
        return { ...s, ...change }
      }),
      leave: (to, stage) => {
        const next = nextSection(book, section.id)
        go(to === 'next' && next ? routes.handsFree(book.id, next.id) : `${routes.read(book.id, section.id)}?stage=${stage}`)
      },
    })
    run.current = mine
    // The browser asks for the microphone now, while the phone is still in the hand.
    if (asked || forChildren) void mine.run()
    else askForMicrophone().then(mine.run, mine.noMicrophone)
    return mine
  }, [book, section, lang, from, forChildren])

  // Coming from the section before, the reader has already tapped once and may not have a hand free.
  useEffect(() => {
    if (voice.isAwake() && !params.has('from')) begin(true)
    return () => run.current?.end()
  }, [])

  useEffect(() => { if (begun && !forChildren) void phrase('Your turn', lang).then((p) => setYourTurn(p.text)) }, [begun, forChildren, lang])

  const failed = scene.trouble !== null // something it needs is missing, and it waits to be told what to do
  const tap = () => {
    if (failed) return
    if (begun) run.current?.tap(before.current)
    else begin(false)
  }
  const tryAgain = () => {
    const place = run.current?.place()
    run.current?.end()
    begin(false, place)
  }
  const leave = () => (begun ? run.current?.leave() : go(routes.read(book.id, section.id)))
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as Element).closest?.('button, a, dialog')) return
      if (e.key === ' ') { e.preventDefault(); tap() }
      if (e.key === 'r' && !failed) run.current?.repeat()
      if (e.key === 'Escape') leave()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  const { turn, words, heard, saying } = scene
  const arriving = saying && (saying.settled || saying.open) ? saying : null // the reader's words, live
  const main: { icon: IconName; words: string } =
    failed ? { icon: 'undo', words: say('Try again') }
    : turn === 'waiting' ? { icon: 'play', words: say('Start') }
    : turn === 'yours' ? { icon: 'check', words: say('I have finished') }
    : turn === 'paused' ? { icon: 'play', words: say('Go on') }
    : { icon: 'pause', words: say('Pause') }
  const arrive = still ? { opacity: 0 } : { opacity: 0, y: 14 }
  const font = { fontFamily: `'${languageOf(lang).font}', var(--display)` }

  return (
    <main className="HandsFree" data-turn={turn} data-kind={book.kind}>
      <Strand turn={turn} level={() => run.current?.level() ?? 0} knots={scene.knots} />

      {/* Anywhere on the dark counts as the one big tap. The button below does the same for keyboards and screen readers. */}
      <div className="HandsFree-stage" onClick={tap}>
        {turn === 'waiting' && (
          <motion.div className="HandsFree-start" initial={arrive} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
            <h1>{say('Put the phone down')}</h1>
            <p>{forChildren ? say('I read {title} to you both. I only read here, and never listen.', { title: say(section.title) }) : say('I read {title} to you, ask one question, and listen until you stop talking.', { title: say(section.title) })}</p>
            {!forChildren && <p>{say('On your turn you can also say stop, or again.')}</p>}
          </motion.div>
        )}
        <AnimatePresence mode="popLayout" initial={false}>
          {words && turn !== 'waiting' && (
            <motion.div key={`${scene.look} ${words}`} className="HandsFree-air" initial={arrive} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.14 } }} transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}>
              <SpokenWords words={words} lang={scene.lang} look={scene.look} live={turn === 'app' || turn === 'paused'} />
            </motion.div>
          )}
        </AnimatePresence>
        {(turn === 'yours' || turn === 'thinking') && (
          <div className="HandsFree-reply">
            {arriving
              ? <LiveWords said={arriving} lang={lang} />
              : heard && <motion.p className="HandsFree-heard" data-long={heard.text.length > 90 || undefined} lang={heard.lang} style={font} initial={arrive} animate={{ opacity: 1, y: 0 }}>{heard.text}</motion.p>}
            {turn === 'yours' && !arriving && <p className="HandsFree-turn" style={font}>{yourTurn}</p>}
          </div>
        )}
        {turn === 'paused' && <p className="HandsFree-paused">{say('Paused. Tap anywhere to go on.')}</p>}
      </div>
      <p className="sr-only" role="status">{turn === 'yours' ? yourTurn : turn === 'paused' ? say('Paused') : scene.trouble ?? ''}</p>
      <p className="sr-only" role="status">{heard?.text}</p>

      <p className="HandsFree-voice"><AIVoice named on={turn === 'app'} /></p>

      <nav className="HandsFree-controls" aria-label={say('Hands-free')}>
        <button type="button" onClick={() => run.current?.repeat()} disabled={!begun || turn === 'thinking' || turn === 'over'} style={failed ? { visibility: 'hidden' } : undefined}><Icon name="undo" size={26} /><span>{say('Again')}</span></button>
        <button type="button" className="HandsFree-main" onClick={failed ? tryAgain : tap}><Icon name={main.icon} size={30} /><span>{main.words}{turn === 'waiting' && <AIVoice />}</span></button>
        <button type="button" onClick={leave}><Icon name="text" size={26} /><span>{say('To the page')}</span></button>
      </nav>
    </main>
  )
}
