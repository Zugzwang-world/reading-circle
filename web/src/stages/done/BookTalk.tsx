// Talking a finished book over. The thread is pulled between two sides: the reader's words on one, lines of the book on the other.
// It starts from something they said while reading, takes three answers, and then the thread runs on to the next book.
import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { api } from '../../engine/api'
import type { DiscussReply } from '../../engine/api-types'
import { languageOf } from '../../engine/languages'
import { addThought, getReader } from '../../engine/store'
import { showTrace } from '../../engine/trace'
import { say } from '../../engine/words'
import type { Book, LangCode, Section } from '../../engine/types'
import { useSpeech } from '../../audio/useSpeech'
import { Bead } from '../../thread'
import { AIVoice, Button, Icon } from '../../ui/parts'
import { play } from '../../ui/sound'
import { VoiceBox } from '../../ui/VoiceBox'
import { readingFont } from '../say/ProofLines'
import Lacing from './Lacing'
import { ANSWERS, keepTalk, knotKind, saidWhileReading, talkOf, type Earlier, type Pull, type Talk } from './talk'
import { useKnots } from './useKnots'
import './BookTalk.css'

type Props = { book: Book; section: Section; lang: LangCode; show: boolean; onOver: () => void; onSkip: () => void }
const typeOf = (lang: LangCode) => ({ fontFamily: `'${languageOf(lang).font}', var(--display)` })

export default function BookTalk({ book, section, lang, show, onOver, onSkip }: Props) {
  const key = `${book.id} ${lang}`
  const [talk, setTalk] = useState<Talk>(() => talkOf(key))
  const [started, setStarted] = useState(talk.pulls.length > 0)
  const [lost, setLost] = useState(false) // Sarvam could not be reached
  const [aloud, setAloud] = useState(false) // once they ask to hear one, the next ones are read out too
  const [said] = useState(() => saidWhileReading(getReader(), book))
  const speech = useSpeech()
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
  const opening = useRef<Promise<DiscussReply> | null>(null)
  const open = () => (opening.current ??= api.discuss({ book: book.id, lang, said: said.map(({ section, line, text }) => ({ section, line, text })), rounds: [] }))
  useEffect(() => { if (show && near && !pulls.length) open().catch(() => { opening.current = null }) }, [show, near])

  async function begin() {
    setStarted(true)
    setLost(false)
    play('pluck')
    try {
      const reply = await open()
      showTrace('Opened the talk from something you said', reply.trace)
      const from: Earlier | undefined = said[reply.said ?? -1]
      if (alive.current) arrive({ pulls: [{ words: from?.text ?? '', lang: from?.lang ?? lang, from: book.sections.find((s) => s.id === from?.section)?.title, reply }], over: false })
    } catch { opening.current = null; if (alive.current) setLost(true) }
  }

  function answer(text: string, by: 'voice' | 'typing') {
    speech.stop()
    // Tied in before anything is sent, so their words are kept whatever the network does.
    addThought({ bookId: book.id, sectionId: last?.reply?.sectionId ?? section.id, lineId: last?.reply?.lineId, kind: knotKind(book), text, lang, by })
    play('knot')
    const next = [...pulls, { words: text, lang }]
    keep({ pulls: next, over: false })
    void reply(next)
  }

  async function reply(all: Pull[]) {
    setLost(false)
    const before = all.slice(0, -1).flatMap((p) => (p.reply ? [{ words: p.words, say: p.reply.say, ask: p.reply.ask, section: p.reply.sectionId, line: p.reply.lineId }] : []))
    try {
      const got = await api.discuss({ book: book.id, lang, said: said.map(({ section, line, text }) => ({ section, line, text })), rounds: before, words: all[all.length - 1].words })
      showTrace('Answered you with a line of the book', got.trace)
      if (alive.current) arrive({ pulls: [...all.slice(0, -1), { ...all[all.length - 1], reply: got }], over: !got.ask })
    } catch { if (alive.current) setLost(true) }
  }

  function arrive(next: Talk) {
    keep(next)
    const r = next.pulls.at(-1)?.reply
    play(next.over ? 'weave' : 'pluck')
    if (next.over) onOver()
    if (aloud && r) void speech.say([r.say, r.ask].filter(Boolean).join(' '), lang)
  }

  // The page follows the thread: to their own words while the companion looks, then to what it says.
  useEffect(() => {
    if (!started || (!waiting && !last?.reply)) return
    const timer = setTimeout(() => {
      const line = pulls.length > 1 && !matchMedia('(min-width: 900px)').matches ? here.current?.querySelector('.talk-line') : null
      ;(line ?? here.current)?.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' })
    }, 60)
    return () => clearTimeout(timer)
  }, [pulls.length, waiting, started])

  const lines = useMemo(() => book.sections.reduce((n, s) => n + s.paragraphs.reduce((m, p) => m + p.lines.length, 0), 0), [book])
  const hear = (r: DiscussReply) => {
    if (speech.state === 'speaking') { speech.stop(); setAloud(false) } else { setAloud(true); void speech.say([r.say, r.ask].filter(Boolean).join(' '), lang) }
  }

  return (
    <section className="talk" ref={box} data-show={show || undefined} data-started={started || undefined} aria-labelledby="talk-title">
      <Lacing places={places} open={turn} bead={waiting || lost} onward={!started || over} />
      <header className="talk-head">
        <span className="talk-knot" data-knot aria-hidden />
        <div>
          <h2 id="talk-title">{say('Talk it over')}</h2>
          {!started && <p>{say(book.part ? (said.length ? 'Before the next book, one short talk about what you read. It starts from something you said.' : 'Before the next book, one short talk about what you read.') : said.length ? 'Before the next book, one short talk about all of this one. It starts from something you said.' : 'Before the next book, one short talk about all of this one.')}</p>}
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
                      <p className="talk-whose">{p.from ? say('You said this at “{section}”', { section: say(p.from) }) : say('You')}</p>
                      <p className="talk-words" lang={p.lang} style={typeOf(p.lang)} data-long={p.words.length > 90 || undefined}>{p.words}</p>
                    </Rise>
                  </div>
                )}
                {p.reply && <Reply reply={p.reply} book={book} lang={lang} />}
                {p.reply && now && (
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
            <p>{lost ? say(pulls.length ? 'No answer came back this time. What you said is tied into your thread.' : 'The talk did not start this time.') : say(book.sections[0]?.chapter ? 'Looking through the parts you spoke about for a line that goes with this' : 'Looking through all {n} lines for the one that goes with this', { n: lines })}</p>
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
            key={pulls.length} book={book} section={section} lang={lang} label={say(pulls.length === ANSWERS ? 'Your last word on it' : 'Your side')}
            placeholder={say(book.kind === 'children' ? 'Your own thought. Leave the child out of it.' : 'Say it in your own words')} cta={say('Pull the thread')} onSubmit={answer}
          />
          <Button tone="ghost" className="talk-enough" onClick={onSkip}>{say('That is enough, go to the next book')}</Button>
        </div>
      )}
      {over && <div className="talk-row talk-end"><Button tone="main" onClick={onSkip}>{say('On to the next book')}<Icon name="arrow" /></Button></div>}
    </section>
  )
}

function Reply({ reply, book, lang }: { reply: DiscussReply; book: Book; lang: LangCode }) {
  const section = book.sections.find((s) => s.id === reply.sectionId)
  const original = section?.paragraphs.flatMap((p) => p.lines).find((l) => l.id === reply.lineId)?.text
  const translated = original !== undefined && original !== reply.line
  const shownIn = translated ? lang : book.language
  return (
    <>
      <figure className="talk-line" data-long={reply.line.length > 170 || undefined}>
        <span className="talk-knot" data-knot aria-hidden />
        <Rise wait={0.5}>
          <blockquote lang={shownIn} style={readingFont(shownIn)}>{reply.line}</blockquote>
          <figcaption>{translated && <span lang={book.language}>{original}</span>}{section && say(section.title)}</figcaption>
        </Rise>
      </figure>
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
