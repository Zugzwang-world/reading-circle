// Coming back after a time away. The thread lies slack across the screen; pulled straight, it tells the story
// so far, up to the line they stopped at and never past it.
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { api } from '../../engine/api'
import { useSarvam } from '../../engine/awake'
import { languageOf } from '../../engine/languages'
import { numberedLines } from '../../engine/lines'
import { DAY, goToLine } from '../../engine/notices'
import type { Place } from '../../engine/notices'
import { getReader, useReader } from '../../engine/store'
import { showTrace } from '../../engine/trace'
import { Bead, Knot, ThreadPath } from '../../thread'
import { AIVoice, Button, Icon } from '../parts'
import { play } from '../sound'
import { buzz, give } from './feel'
import { pulled } from './tangle'
import { useSpokenText } from './useSpokenText'
import { say } from '../../engine/words'

type Recap = { state: 'loading' } | { state: 'ready'; text: string } | { state: 'failed' }

export default function Return({ place, away, onBack }: { place: Place; away: number; onBack: () => void }) {
  const { book, section, line } = place
  const lang = useReader((s) => s.lang)
  const still = useReducedMotion()
  const dialog = useRef<HTMLDialogElement>(null)
  const [taut, setTaut] = useState(false)
  const [recap, setRecap] = useState<Recap>({ state: 'loading' })
  const [lineText, setLineText] = useState({ text: line.text, lang: book.language })
  const voice = useSpokenText()
  const sarvam = useSarvam()
  const size = useScreen()

  // The dialog keeps the page behind it out of reach until they are back on their line.
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
    dialog.current?.focus()
  }, [])

  useEffect(() => {
    let gone = false
    const thoughts = getReader().thoughts.filter((t) => t.bookId === book.id).slice(-6).map((t) => t.text)
    api.recap({ book: book.id, section: section.id, lineId: line.id, lang, thoughts })
      .then((r) => { if (!gone) { setRecap({ state: 'ready', text: r.recap }); showTrace('Caught you up', r.trace) } })
      .catch(() => { if (!gone) setRecap({ state: 'failed' }) })
    if (lang !== book.language) {
      api.translate(book.id, section.id, lang)
        .then((r) => {
          if (gone) return
          showTrace('Put the lines in your language', r.trace)
          if (r.lines[line.id]) setLineText({ text: r.lines[line.id], lang })
        })
        .catch(() => { /* the original line is still true */ })
    }
    return () => { gone = true }
  }, [book.id, section.id, line.id, lang])

  // ---- the thread ----
  const margin = size.w >= 900 ? Math.max(96, size.w / 2 - 360) : 20
  const loose = { x: size.w * 0.5, y: size.h * (size.h < 700 ? 0.6 : 0.66) }
  const full = Math.min(230, size.h * 0.27) // pixels of pull, in any direction, that straighten the thread
  // The end is where the finger is. The tangle is heavy, so it comes after, and the slack goes out of it by its own rule.
  const pull = useMotionValue(0)
  const side = useMotionValue(0)
  const heavyY = useSpring(pull, { stiffness: 120, damping: 15 })
  const heavyX = useSpring(side, { stiffness: 120, damping: 15 })
  const wanted = useMotionValue(0)
  const tight = useSpring(wanted, { stiffness: 520, damping: 36 })
  const grip = useMotionValue(1)
  const words = useTransform(tight, [0.15, 0.7], [1, 0.12]) // the words make way for the thread as it comes down over them
  const run = useMotionValue(0) // 0 in the middle of the screen, 1 down the margin
  const pluck = useMotionValue(0)
  const endX = useTransform(() => loose.x + side.get() + (margin - loose.x - side.get()) * run.get())
  const endY = useTransform(() => loose.y + pull.get() + (size.h + 30 - loose.y - pull.get()) * run.get())
  const shape = useTransform(() => pulled({
    ...size, loose: { x: loose.x + heavyX.get(), y: loose.y + heavyY.get() },
    top: { x: loose.x + (margin - loose.x) * run.get(), y: -20 }, end: { x: endX.get(), y: endY.get() },
    taut: Math.min(1, Math.max(tight.get(), run.get())), pluck: pluck.get(), width: 4.5,
  }))
  const threadLine = useTransform(() => shape.get().line)
  const threadPly = useTransform(() => shape.get().ply)

  const straighten = () => {
    if (taut) return
    held.current = null
    setTaut(true)
    play('pluck')
    buzz([7, 34, 26])
    grip.set(1)
    if (still) { wanted.jump(1); run.set(1); return }
    wanted.set(1)
    animate(side, 0, { type: 'spring', stiffness: 200, damping: 20 })
    animate(run, 1, { type: 'spring', stiffness: 110, damping: 18, delay: 0.09 })
    animate(pluck, 0, { type: 'spring', stiffness: 760, damping: 7, velocity: 2300 })
  }
  // from: where the finger would be if the end had not moved, so that an end caught on its way back does not jump.
  const held = useRef<{ fromX: number; fromY: number; downX: number; downY: number; far: number } | null>(null)
  const auto = useRef<{ stop: () => void }>(undefined)
  const pullTo = (x: number, y: number) => {
    side.set(x); pull.set(y)
    const part = Math.hypot(x, y) / full, was = wanted.get()
    wanted.set(give(part))
    if (was < 0.05 && wanted.get() >= 0.05) buzz(8) // it gives
    if (part >= 1) straighten()
  }
  const goSlack = () => {
    wanted.set(0)
    animate(pull, 0, { type: 'spring', stiffness: 150, damping: 11 })
    animate(side, 0, { type: 'spring', stiffness: 150, damping: 9 })
  }
  const letGo = () => {
    if (!held.current) return
    held.current = null
    animate(grip, 1, { type: 'spring', stiffness: 400, damping: 14 })
    if (wanted.get() > 0.62) straighten()
    else goSlack()
  }
  // A tap or the Enter key: the thread is pulled for them, with the same weight.
  const pullForThem = () => {
    if (still) return straighten()
    held.current = null
    auto.current = animate(pull.get(), full + 1, { duration: 0.62, ease: [0.55, 0.05, 0.75, 0.5], onUpdate: (y) => pullTo(side.get() * 0.9, y) })
  }
  useEffect(() => () => auto.current?.stop(), [])

  const leaving = useRef(false)
  const pickUp = () => {
    if (leaving.current) return
    leaving.current = true
    voice.stop()
    play('knot')
    // The page opens at the line underneath while the pulled thread fades.
    goToLine(book.id, section.id, line.id)
    const done = () => { dialog.current?.close(); onBack() }
    if (still || !dialog.current) return done()
    dialog.current.dataset.leaving = ''
    dialog.current.animate({ opacity: [1, 0] }, { duration: 170, fill: 'forwards' }).onfinish = done
  }

  const before = numberedLines(section)
  const at = before.findIndex((l) => l.id === line.id)
  const lead = before.slice(Math.max(0, at - 3), at).map((l) => l.text).join(' ')
  const when = away < 2 * DAY ? say('You were here yesterday') : away < 14 * DAY ? say('You were here {n} days ago', { n: Math.round(away / DAY) }) : say('You were here a while ago')
  const speaking = voice.state === 'speaking' || voice.state === 'loading'

  return (
    <dialog ref={dialog} className="return" tabIndex={-1} data-kind={book.kind} aria-labelledby="return-title" onCancel={(e) => { e.preventDefault(); taut ? pickUp() : pullForThem() }}>
      <svg className="return-thread" width={size.w} height={size.h} aria-hidden>
        <motion.path d={threadLine} className="return-shadow" />
        <motion.path d={threadLine} className="return-strand" />
        <motion.path d={threadPly} className="return-ply" />
        <motion.g style={{ x: endX, y: endY, scale: grip }}><Knot x={0} y={0} r={14} /></motion.g>
      </svg>

      <AnimatePresence mode="wait">
        {!taut ? (
          <motion.div key="slack" className="return-slack" style={{ '--words': words } as React.CSSProperties} exit={{ opacity: 0, transition: { duration: still ? 0 : 0.14 } }}>
            <h1 id="return-title" className="return-title">{when}</h1>
            <p className="return-hint">{say('Your thread went slack in {book}. Pull it straight.', { book: say(book.title) })}</p>
            <motion.button
              type="button"
              className="return-handle"
              style={{ x: endX, y: endY }}
              aria-label={say('Pull the thread straight')}
              onClick={(e) => { if (e.detail === 0) pullForThem() }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                auto.current?.stop(); pull.stop(); side.stop(); grip.stop()
                grip.set(1.22)
                buzz(6)
                held.current = { fromX: e.clientX - side.get(), fromY: e.clientY - pull.get(), downX: e.clientX, downY: e.clientY, far: 0 }
              }}
              onPointerMove={(e) => {
                const h = held.current
                if (!h) return
                h.far = Math.max(h.far, Math.hypot(e.clientX - h.downX, e.clientY - h.downY))
                pullTo(e.clientX - h.fromX, e.clientY - h.fromY)
              }}
              onPointerUp={() => { if (held.current && held.current.far < 7) { grip.set(1); pullForThem() } else letGo() }}
              onPointerCancel={letGo}
            />
          </motion.div>
        ) : (
          <motion.div
            key="taut"
            className="return-story"
            style={{ '--margin': `${margin}px` } as React.CSSProperties}
            initial={still ? false : 'hidden'}
            animate="shown"
            transition={{ staggerChildren: 0.09, delayChildren: 0.34 }}
          >
            <motion.h1 id="return-title" className="return-title" variants={rise}>{recap.state === 'failed' ? say('Just before') : say('So far')}</motion.h1>
            <motion.div className="return-recap" variants={rise} aria-live="polite">
              {recap.state === 'loading' && <p className="return-wait"><Bead state="thinking" size={18} /> {say('Going back over what you read')}</p>}
              {recap.state === 'ready' && <p lang={lang} style={lang === 'en-IN' ? undefined : { fontFamily: `'${languageOf(lang).font}', var(--ui)` }}>{recap.text}</p>}
              {recap.state === 'failed' && <p lang={book.language}>{lead || say('You had just opened {section}.', { section: say(section.title) })}</p>}
            </motion.div>
            {recap.state === 'ready' && sarvam && (
              <motion.div variants={rise}>
                <button type="button" className="return-listen" onClick={() => (speaking ? voice.stop() : voice.speak(recap.text, lang))}>
                  <Icon name={speaking ? 'stop' : 'sound'} />
                  {voice.state === 'loading' ? say('Getting the voice') : speaking ? say('Stop') : voice.state === 'failed' ? say('The voice did not come. Try again') : say('Hear it')}
                  <AIVoice on={voice.state === 'speaking'} />
                </button>
              </motion.div>
            )}
            <motion.div className="return-line" variants={rise}>
              <svg className="return-tie" width="30" height="20" aria-hidden>
                <ThreadPath d="M0 10 C10 13 18 7 31 10" width={4.5} />
                <Knot x={0} y={10} r={9} />
              </svg>
              <p className="return-here">{say('You stopped at this line')}</p>
              <p className="return-words" lang={lineText.lang} style={lineText.lang === 'en-IN' ? undefined : { fontFamily: `'${languageOf(lineText.lang).font}', var(--ui)` }}>{lineText.text}</p>
            </motion.div>
            <motion.div className="return-go" variants={rise}>
              <Button tone="main" onClick={pickUp}>{say('Pick up the thread')}</Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </dialog>
  )
}

const rise = { hidden: { opacity: 0, y: 14 }, shown: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } } }

function useScreen() {
  const read = () => ({ w: innerWidth, h: innerHeight })
  const [size, setSize] = useState(read)
  useEffect(() => {
    const onResize = () => setSize(read())
    addEventListener('resize', onResize)
    return () => removeEventListener('resize', onResize)
  }, [])
  return size
}
