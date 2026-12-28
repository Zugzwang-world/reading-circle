// The talk, on the whole screen. The host is the gold thread and the reader is the thread below it: each shivers with
// its own voice, and the words of whoever is speaking stand between the two. The line of the book stays at the top,
// with the threads of the people who wrote there coming to it from their cloths, drawn back to the edges.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useIsPresent, useReducedMotion, type MotionValue } from 'motion/react'
import { languageOfWords } from '../../../engine/together'
import type { LangCode } from '../../../engine/types'
import { say } from '../../../engine/words'
import { Knot, ThreadPath } from '../../../thread'
import { AIVoice, Button } from '../../../ui/parts'
import VoiceString from '../../../ui/VoiceString'
import '../../../ui/VoiceBox.css'
import '../../../screens/together/Letter.css'
import { Shuttle, Spool } from './drawn'
import { faceOf, sentences, type Colour, type Place } from './places'
import type { Turn } from './useHost'
import './TalkStage.css'

/** Where the line and the cloths were on the screen at the tap, so that they can be seen to move from there. */
export type From = { line?: DOMRect; cloths: DOMRect[] }

type Props = {
  places: Place[]
  at: number // the place the talk is at
  turn: Turn | null // null while the line is still being opened
  words: string // what the host said last
  answers: string[] // what the reader said, by place
  lang: LangCode
  dye: Colour
  hostLoud: MotionValue<number>
  readerLoud: MotionValue<number>
  finish: () => void
  from: From
}

export default function TalkStage({ places, at, turn, words, answers, lang, dye, hostLoud, readerLoud, finish, from }: Props) {
  const still = useReducedMotion() ?? false
  const dialog = useRef<HTMLDialogElement>(null)
  const shown = useShownPlace(at, turn, words)
  const [first] = useState(shown)
  const since = useRef(0)
  if (turn && !since.current) since.current = Date.now()
  useStayLit()

  // The room is filled only once the dialog is open: what moves in from the page has to be measured where it will stand.
  const [open, setOpen] = useState(false)
  useLayoutEffect(() => {
    const el = dialog.current!
    if (!el.open) el.showModal()
    setOpen(true)
    el.focus({ preventScroll: true })
    const page = document.documentElement, before = page.style.overflow
    page.style.overflow = 'hidden'
    return () => { page.style.overflow = before; if (el.open) el.close() }
  }, [])

  // While it fades away it is no longer in front of the page, so that what comes after can take the keyboard at once.
  const present = useIsPresent()
  useLayoutEffect(() => {
    if (present) return
    dialog.current!.close()
    dialog.current!.show()
  }, [present])

  const hosting = turn === 'host'
  // What they said at the places the talk has left stays behind as knots on their thread.
  const behind = places.flatMap((_, i) => (i < shown && answers[i] ? [i] : []))
  return (
    <dialog ref={dialog} className="Talk" tabIndex={-1} aria-label={say('Talk with the host')} onCancel={(e) => { e.preventDefault(); finish() }} data-turn={turn ?? 'opening'} data-gone={!present || undefined}>
      <motion.div className="Talk-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { delay: still ? 0 : 0.18, duration: 0.4 } }} transition={{ duration: 0.28 }} />
      <motion.div className="Talk-room" exit={{ opacity: 0, y: still ? 0 : -18, transition: { duration: 0.34 } }}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: still ? 0 : 0.45, duration: 0.4 }}><Spool since={since.current} /></motion.div>

        <div className="Talk-place">
          {/* room for the tallest line of the talk, so that nothing below jumps when the line changes */}
          {places.map((place, i) => <div key={i} className="Talk-at Talk-sizer" aria-hidden="true"><Line place={place} /></div>)}
          <AnimatePresence initial={false} custom={still}>
            <motion.div
              key={shown} className="Talk-slide" custom={still} variants={slide} initial="next" animate="here" exit="gone"
              transition={{ duration: still ? 0.3 : 0.8, ease: [0.7, 0, 0.25, 1] }}
            >
              {open && <At place={places[shown]} from={shown === first ? from : undefined} />}
            </motion.div>
          </AnimatePresence>
          {!still && shown !== first && (
            <motion.div key={`shuttle ${shown}`} className="Talk-passing" aria-hidden="true" initial={{ x: '100vw', opacity: 1 }} animate={{ x: '-130px', opacity: [1, 1, 0] }} transition={{ duration: 0.82, ease: [0.55, 0, 0.3, 1], opacity: { duration: 0.95, times: [0, 0.65, 1], ease: 'linear' } }}>
              <Shuttle width={92} />
            </motion.div>
          )}
        </div>

        <motion.div className="Talk-voice Talk-host" data-on={hosting || undefined} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: still ? 0 : 0.55, duration: 0.5 }}>
          <span className="Talk-who">{say('The host')} <AIVoice on={hosting} /></span>
          <VoiceString level={() => hostLoud.get()} live={hosting} busy={!turn} />
          {!turn && !still && (
            <motion.div className="Talk-threading" aria-hidden="true" initial={{ x: '-90px' }} animate={{ x: '100vw' }} transition={{ duration: 2.1, ease: [0.5, 0, 0.4, 1], repeat: Infinity, repeatDelay: 0.35 }}>
              <Shuttle />
            </motion.div>
          )}
        </motion.div>

        <Words turn={turn} words={words} answers={answers} lang={lang} />

        <motion.div className="Talk-voice Talk-mine" data-dye={dye} data-on={(turn === 'listening' || turn === 'reader') || undefined} initial={{ opacity: 0 }} animate={{ opacity: turn ? 1 : 0.4 }} transition={{ delay: still ? 0 : 0.7, duration: 0.5 }}>
          {behind.length > 0 && (
            <svg className="Talk-behind" width={behind.length * 27 + 8} height="56" aria-hidden="true">
              <ThreadPath d={`M-4 28H${behind.length * 27 + 10}`} width={4} color={`var(--thread-${dye})`} />
              {behind.map((place, i) => <Tying key={place} x={20 + i * 27} y={28} color={`var(--thread-${dye})`} />)}
            </svg>
          )}
          <div className="Talk-string" style={{ left: behind.length ? behind.length * 27 + 6 : 0 }}>
            <VoiceString level={() => readerLoud.get()} live={turn === 'listening' || turn === 'reader'} />
          </div>
          <span className="Talk-who">{say('You')}</span>
        </motion.div>

        <p className="Talk-status" role="status">{turn === 'host' ? say('The host is speaking') : turn ? say('Listening to you') : ''}</p>
        <Button tone="quiet" className="Talk-enough" onClick={finish}>{say('That is enough')}</Button>
      </motion.div>
    </dialog>
  )
}

const slide = {
  next: (still: boolean) => (still ? { opacity: 0 } : { x: '104%', opacity: 1 }),
  here: { x: 0, opacity: 1 },
  gone: (still: boolean) => (still ? { opacity: 0 } : { x: '-104%', opacity: 0.5 }),
}

// The talk's place is a hint that can run ahead of the voice, so the screen moves on with the host's next words, or a
// moment into its turn, and never while the reader is being listened to.
function useShownPlace(at: number, turn: Turn | null, words: string) {
  const [shown, setShown] = useState(at)
  const heard = useRef(words) // what the host had last said while the screen and the talk were at the same place
  useEffect(() => {
    if (at === shown) { heard.current = words; return }
    if (turn !== 'host') return
    if (words !== heard.current) return setShown(at)
    const soon = setTimeout(() => setShown(at), 900)
    return () => clearTimeout(soon)
  }, [at, shown, turn, words])
  return shown
}

// The screen must not go dark while they talk.
function useStayLit() {
  useEffect(() => {
    let lock: { release: () => Promise<void> } | undefined, gone = false
    navigator.wakeLock?.request('screen').then((l) => { if (gone) void l.release(); else lock = l }, () => {})
    return () => { gone = true; void lock?.release().catch(() => {}) }
  }, [])
}

// ---- the line and its people ----

const ROW = 42, CLOTH = { w: 17, h: 58 }
// Where along the top of the line each one's thread is tied. With more than two, the upper threads reach further in, so
// that the lower ones pass under them without crossing.
const PAIR = [0.27, 0.73], MANY = [0.42, 0.58, 0.2, 0.8]

// where the line of the book begins: under the people who wrote there, two to a row
function topOf(place: Place) {
  const rows = Math.ceil(place.people.filter((p) => !p.mine).length / 2)
  return rows ? rows * ROW + 24 : 6
}

function Line({ place }: { place: Place }) {
  return (
    <figure className="Talk-line" style={{ marginTop: topOf(place) }} data-long={place.line.length > 120 || undefined}>
      <blockquote lang={place.lineLang} style={faceOf(place.lineLang)}>{place.line}</blockquote>
    </figure>
  )
}

function At({ place, from }: { place: Place; from?: From }) {
  const still = useReducedMotion() ?? false
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(0)
  const friends = place.people.filter((p) => !p.mine)
  const top = topOf(place)
  const tiedAt = (i: number) => w * (friends.length > 2 ? MANY[i % 4] : PAIR[i])
  useLayoutEffect(() => {
    const el = box.current!
    const measure = () => setW(el.offsetWidth)
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [])

  // The line and the cloths are first seen where they were before the tap, and move from there.
  useLayoutEffect(() => {
    if (!from || still) return
    const move = (el: Element, was: DOMRect | undefined, delay: number) => {
      if (!was?.width) return
      const now = el.getBoundingClientRect()
      el.animate([{ transform: `translate(${was.left - now.left}px, ${was.top - now.top}px) scale(${was.width / now.width}, ${was.height / now.height})` }, { transform: 'none' }], { duration: 900, delay, easing: 'cubic-bezier(.7, 0, .2, 1)', fill: 'backwards' })
    }
    box.current!.querySelectorAll('.Talk-cloth').forEach((el, i) => move(el, from.cloths[i], 80))
    const line = box.current!.querySelector('.Talk-line')
    if (line) move(line, from.line, 0)
  }, [])

  return (
    <div className="Talk-at" ref={box}>
      {w > 0 && (
        <svg className="Talk-threads" width={w} height={top + 12} aria-hidden="true" data-late={(from && !still) || undefined}>
          {friends.map((p, i) => <Run key={p.key} w={w} side={i % 2} y={Math.floor(i / 2) * ROW + 33} to={{ x: tiedAt(i), y: top + 2 }} color={`var(--thread-${p.dye})`} wait={from ? 0.75 + i * 0.12 : 0} />)}
          {/* an open loop waits on the line, and is tied as the thread reaches it */}
          {friends.map((p, i) => <Tying key={p.key} x={tiedAt(i)} y={top + 1} r={7.5} color={`var(--thread-${p.dye})`} after={from ? 1500 + i * 120 : 420} />)}
        </svg>
      )}
      {friends.map((p, i) => (
        <div key={p.key} className="Talk-person" data-side={i % 2 ? 'right' : 'left'} data-dye={p.dye} style={{ top: Math.floor(i / 2) * ROW }}>
          <span className="Talk-cloth" aria-hidden="true" style={{ width: CLOTH.w, height: CLOTH.h }} />
          <span className="Talk-name" data-late={(from && !still) || undefined}>{p.name}</span>
        </div>
      ))}
      <Line place={place} />
    </div>
  )
}

// One person's thread, from their cloth at the edge to their knot on the line.
function Run({ w, side, y, to, color, wait }: { w: number; side: number; y: number; to: { x: number; y: number }; color: string; wait: number }) {
  const still = useReducedMotion()
  const [drawn, setDrawn] = useState(still || !wait ? 1 : 0)
  useEffect(() => {
    if (drawn === 1) return
    const soon = setTimeout(() => setDrawn(1), wait * 1000)
    return () => clearTimeout(soon)
  }, [])
  const x = side ? w - 12 : 12, dx = to.x - x
  return <ThreadPath d={`M${x} ${y}C${x + dx * 0.55} ${y + 6} ${to.x} ${y - 2} ${to.x} ${to.y}`} progress={drawn} width={3} color={color} />
}

function Tying({ x, y, color, r = 9, after = 420 }: { x: number; y: number; color: string; r?: number; after?: number }) {
  const still = useReducedMotion()
  const [tied, setTied] = useState(!!still)
  useEffect(() => {
    const soon = setTimeout(() => setTied(true), after)
    return () => clearTimeout(soon)
  }, [])
  return <Knot x={x} y={y} r={r} tied={tied} color={color} />
}

// ---- the words ----

// Whoever is speaking has their words large; the last thing the other one said stays above, small. While the reader
// thinks, the host's question stays where it is.
function Words({ turn, words, answers, lang }: { turn: Turn | null; words: string; answers: string[]; lang: LangCode }) {
  const box = useRef<HTMLDivElement>(null)
  const [mine, setMine] = useState('') // what the reader said last, all of it at that place
  const [who, setWho] = useState<'host' | 'reader'>('host')
  const before = useRef(answers)
  useEffect(() => {
    const i = answers.findIndex((a, k) => a !== before.current[k])
    before.current = answers
    if (i < 0 || !answers[i]) return
    setMine(answers[i])
    setWho('reader')
  }, [answers.join('\n')])
  useEffect(() => { if (words) setWho('host') }, [words])
  // They have begun to speak: the host's words make room, and theirs from before this turn are not shown as new.
  useEffect(() => { if (turn === 'reader' && who === 'host') { setMine(''); setWho('reader') } }, [turn])
  // With no room for both, what the other one said goes: half a line of it at the top would read as a mistake.
  useLayoutEffect(() => {
    const el = box.current!
    delete el.dataset.full
    if ((el.firstElementChild as HTMLElement).offsetHeight > el.clientHeight) el.dataset.full = ''
    el.scrollTo({ top: el.scrollHeight })
  })

  const host = sentences(words)
  const above = who === 'host' ? sentences(mine).at(-1) : host.at(-1)
  const long = (who === 'host' ? words : mine).length
  const mineLang = mine ? languageOfWords(mine, lang) : lang
  return (
    <div className="Talk-words" ref={box} data-size={long > 210 ? 'long' : long > 90 ? 'middle' : 'short'}>
      <div>
        {!turn && <p className="Talk-coming" role="status">{say('The host is coming.')}</p>}
        {turn && above && (
          <p key={`above ${who} ${above}`} className="Talk-above" lang={who === 'host' ? mineLang : lang}>
            <span>{who === 'host' ? say('You said') : say('The host said')}</span> <span style={faceOf(who === 'host' ? mineLang : lang)}>{above}</span>
          </p>
        )}
        {turn && who === 'host' && (
          <p className="Talk-big" lang={lang} style={faceOf(lang)}>
            {host.map((s, i) => <span key={i} className={i === host.length - 1 ? 'Talk-last' : 'Talk-earlier'}>{s} </span>)}
          </p>
        )}
        {turn && who === 'reader' && mine && <p key={mine} className="Talk-big Talk-theirs" lang={mineLang} style={faceOf(mineLang)}>{mine}</p>}
      </div>
    </div>
  )
}
