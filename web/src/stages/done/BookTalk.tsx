// Talking a finished book over. The thread is pulled between two sides: the reader's words on one, and what answers them on the other.
// It starts from something they said while reading, takes three answers, and then the thread runs on to the next book.
// Who answers, and with what, is handed in: see Source in talk.ts.
import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { languageOf } from '../../engine/languages'
import { useSarvam } from '../../engine/awake'
import { showTrace } from '../../engine/trace'
import { say } from '../../engine/words'
import type { LangCode } from '../../engine/types'
import { useSpeech } from '../../audio/useSpeech'
import { Bead } from '../../thread'
import { AIVoice, Button, Icon } from '../../ui/parts'
import { play } from '../../ui/sound'
import { VoiceBox } from '../../ui/VoiceBox'
import { readingFont } from '../say/ProofLines'
import Lacing from './Lacing'
import { ANSWERS, keepTalk, talkOf, type Answered, type Pull, type Reply, type Source, type Talk } from './talk'
import { useKnots } from './useKnots'
import './BookTalk.css'

// begun: it opens by itself. 'asked': they chose it, so the page goes to it. 'failed': it stands in for the host's talk,
// below the sentence that says so, and the page stays at that sentence.
// spoken: they have talked the book over out loud, so it is not offered again. A talk already begun in writing stays.
type Props = { source: () => Source; lang: LangCode; show: boolean; onOver: () => void; onSkip: () => void; begun?: 'asked' | 'failed' | null; spoken?: boolean }
const typeOf = (lang: LangCode) => ({ fontFamily: `'${languageOf(lang).font}', var(--display)` })

export default function BookTalk({ source, lang, show, onOver, onSkip, begun, spoken }: Props) {
  const [{ key, partner, invite, looking, placeholder, voice, whose, under, tie }] = useState(source)
  const [talk, setTalk] = useState<Talk>(() => talkOf(key))
  const [started, setStarted] = useState(talk.pulls.length > 0)
  const [lost, setLost] = useState(false) // Sarvam could not be reached
  const [aloud, setAloud] = useState(false) // once they ask to hear one, the next ones are read out too
  const speech = useSpeech()
  const sarvam = useSarvam()
  const box = useRef<HTMLElement>(null)
  const here = useRef<HTMLLIElement>(null)
  const alive = useRef(true)
  const still = useReducedMotion()
  const near = useInView(box, { once: true, margin: '200px' })
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  const { pulls, over } = talk
  const last = pulls.at(-1)
  const waiting = started && !lost && (!last || !last.reply) // the companion is looking for a line
  const turn = started && !over && !!last?.reply // it is the reader's turn
  const places = useKnots(box, `${started} ${pulls.length} ${waiting} ${lost} ${over}`)
  const keep = (next: Talk) => { keepTalk(key, next); setTalk(next) }

  // The first question is asked for as the reader comes near, so it is ready when they tap.
  const opening = useRef<Promise<Reply> | null>(null)
  const open = () => (opening.current ??= partner.open())
  useEffect(() => { if (show && near && !pulls.length) open().catch(() => { opening.current = null }) }, [show, near])

  async function begin() {
    setStarted(true)
    setLost(false)
    play('pluck')
    try {
      const reply = await open()
      if (reply.trace) showTrace(reply.trace.title, reply.trace.steps)
      const from = reply.said
      if (alive.current) arrive({ pulls: [{ words: from?.text ?? '', lang: from?.lang ?? lang, from: from?.where, reply }], over: false })
    } catch { opening.current = null; if (alive.current) setLost(true) }
  }

  function answer(text: string, by: 'voice' | 'typing') {
    speech.stop()
    // Tied in before anything is sent, so their words are kept whatever the network does.
    tie(text, lang, by, last?.reply)
    play('knot')
    const next = [...pulls, { words: text, lang }]
    keep({ pulls: next, over: false })
    void reply(next)
  }

  async function reply(all: Pull[]) {
    setLost(false)
    const before = all.slice(0, -1).filter((p): p is Answered => !!p.reply)
    try {
      const got = await partner.answer(before, all[all.length - 1].words)
      if (got.trace) showTrace(got.trace.title, got.trace.steps)
      if (alive.current) arrive({ pulls: [...all.slice(0, -1), { ...all[all.length - 1], reply: got }], over: !got.ask })
    } catch { if (alive.current) setLost(true) }
  }

  function arrive(next: Talk) {
    keep(next)
    const r = next.pulls.at(-1)?.reply
    play(next.over ? 'weave' : 'pluck')
    if (next.over) onOver()
    if (aloud && r) void speech.say([r.say, r.ask].filter(Boolean).join(' '), r.lang)
  }

  useEffect(() => { if (begun && !started) void begin() }, [begun])
  // They left while an answer was on its way, so it is asked for again.
  useEffect(() => { if (last && !last.reply) void reply(pulls) }, [])

  // The page follows the thread: to their own words while the companion looks, then to what it says.
  useEffect(() => {
    if (!started || (!waiting && !last?.reply) || (begun === 'failed' && pulls.length < 2)) return
    const timer = setTimeout(() => {
      const line = pulls.length > 1 && !matchMedia('(min-width: 900px)').matches ? here.current?.querySelector('.talk-line') : null
      ;(line ?? here.current)?.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' })
    }, 60)
    return () => clearTimeout(timer)
  }, [pulls.length, waiting, started])

  const hear = (r: Reply) => {
    if (speech.state === 'speaking') { speech.stop(); setAloud(false) } else { setAloud(true); void speech.say([r.say, r.ask].filter(Boolean).join(' '), r.lang) }
  }

  return (
    <section className="talk" ref={box} hidden={spoken && !started} data-show={show || undefined} data-started={started || undefined} aria-labelledby="talk-title">
      <Lacing places={places} open={turn} bead={waiting || lost} onward={!started || over} />
      <header className="talk-head">
        <span className="talk-knot" data-knot aria-hidden />
        <div>
          <h2 id="talk-title">{say('Talk it over')}</h2>
          {!started && <p>{invite}</p>}
          {!started && (
            <div className="talk-row">
              <Button tone="main" onClick={() => void begin()}>{say('Talk about it')}</Button>
              <Button tone="quiet" onClick={onSkip}>{say('Go to the next book')}</Button>
            </div>
          )}
        </div>
      </header>

      {started && (
        <ol className="talk-pulls">
          {pulls.map((p, i) => {
            const now = i === pulls.length - 1
            return (
              <li key={i} className="talk-pull" ref={now ? here : undefined} data-now={now || undefined} data-last={(now && over) || undefined}>
                {p.words && (
                  <div className="talk-mine">
                    <span className="talk-knot" data-knot aria-hidden />
                    <Rise>
                      <p className="talk-whose">{p.from ? whose(p.from) : say('You')}</p>
                      <p className="talk-words" lang={p.lang} style={typeOf(p.lang)} data-long={p.words.length > 90 || undefined}>{p.words}</p>
                    </Rise>
                  </div>
                )}
                {p.reply && <Answer reply={p.reply} under={under} />}
                {p.reply && now && sarvam && (
                  <div className="talk-hear">
                    <Button tone="ghost" onClick={() => hear(p.reply!)} disabled={speech.state === 'loading'}>
                      <Icon name={speech.state === 'speaking' ? 'stop' : 'sound'} />{say({ idle: 'Hear it', loading: 'Getting the voice', speaking: 'Stop', failed: 'Try the voice again' }[speech.state])}<AIVoice on={speech.state === 'speaking'} />
                    </Button>
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      )}

      {(waiting || lost) && (
        <div className="talk-look" role="status">
          <span className="talk-knot" data-knot aria-hidden />
          <Bead state={lost ? 'idle' : 'thinking'} size={36} />
          <div>
            <p>{lost ? say(pulls.length ? 'No answer came back this time. What you said is tied into your thread.' : 'The talk did not start this time.') : looking}</p>
            {lost && (
              <div className="talk-row">
                <Button tone="main" onClick={() => void (pulls.length ? reply(pulls) : begin())}>{say('Try again')}</Button>
                <Button tone="quiet" onClick={onSkip}>{say('Go to the next book')}</Button>
              </div>
            )}
          </div>
        </div>
      )}

      {turn && (
        // The companion stops talking as soon as they start to answer, so the microphone never hears it.
        <div className="talk-turn" onClickCapture={() => speech.stop()}>
          <span className="talk-knot" data-knot aria-hidden />
          <VoiceBox
            key={pulls.length} {...voice} lang={lang} label={say(pulls.length === ANSWERS ? 'Your last word on it' : 'Your side')}
            placeholder={placeholder} cta={say('Pull the thread')} onSubmit={answer}
          />
          <Button tone="ghost" className="talk-enough" onClick={onSkip}>{say('That is enough, go to the next book')}</Button>
        </div>
      )}
      {over && <div className="talk-row talk-end"><Button tone="main" onClick={onSkip}>{say('On to the next book')}<Icon name="arrow" /></Button></div>}
    </section>
  )
}

function Answer({ reply, under }: { reply: Reply; under: (where: string) => string }) {
  const { beside, lang } = reply
  return (
    <>
      {beside && (
        <figure className="talk-line" data-long={beside.text.length > 170 || undefined}>
          <span className="talk-knot" data-knot aria-hidden />
          <Rise wait={0.5}>
            <blockquote lang={beside.lang} style={readingFont(beside.lang)}>{beside.text}</blockquote>
            <figcaption>{beside.original && <span lang={beside.original.lang}>{beside.original.text}</span>}{under(beside.where)}</figcaption>
          </Rise>
        </figure>
      )}
      <div className="talk-theirs" role="status">
        <span className="talk-knot" data-knot aria-hidden />
        <Rise wait={0.95}>
          {reply.say && <p className="talk-say" lang={lang} style={typeOf(lang)}>{reply.say}</p>}
          {reply.ask && <p className="talk-ask" lang={lang} style={typeOf(lang)}>{reply.ask}</p>}
        </Rise>
      </div>
    </>
  )
}

function Rise({ wait = 0, children }: { wait?: number; children: React.ReactNode }) {
  const still = useReducedMotion()
  return <motion.div className="talk-rise" initial={still ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: wait, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}>{children}</motion.div>
}
