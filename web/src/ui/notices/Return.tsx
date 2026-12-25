// Coming back after a time away. The thread lies slack across the screen; pulled straight, it tells the story
// so far, up to the line they stopped at and never past it.
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { api } from '../../engine/api'
import { languageOf } from '../../engine/languages'
import { numberedLines } from '../../engine/lines'
import { DAY, goToLine } from '../../engine/notices'
import type { Place } from '../../engine/notices'
import { getReader, useReader } from '../../engine/store'
import { showTrace } from '../../engine/trace'
import { Bead, Knot, ThreadPath } from '../../thread'
import { AIVoice, Button, Icon } from '../parts'
import { play } from '../sound'
import { pulled } from './tangle'
import { useSpokenText } from './useSpokenText'
import { say } from '../../engine/words'

const PULLED = 110 // pixels of pull that straighten the thread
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
  const pull = useMotionValue(0)
  const side = useMotionValue(0)
  const run = useMotionValue(0) // 0 in the middle of the screen, 1 down the margin
  const pluck = useMotionValue(0)
  const endX = useTransform(() => loose.x + side.get() + (margin - loose.x - side.get()) * run.get())
  const endY = useTransform(() => loose.y + pull.get() + (size.h + 30 - loose.y - pull.get()) * run.get())
  const shape = useTransform(() => pulled({
    ...size, loose: { x: loose.x + side.get(), y: loose.y + pull.get() },
    top: { x: loose.x + (margin - loose.x) * run.get(), y: -20 }, end: { x: endX.get(), y: endY.get() },
    taut: Math.min(1, Math.max(pull.get() / PULLED, run.get())), pluck: pluck.get(), width: 4.5,
  }))
  const threadLine = useTransform(() => shape.get().line)
  const threadPly = useTransform(() => shape.get().ply)

  const straighten = () => {
    if (taut) return
    setTaut(true)
    play('pluck')
    if (still) { pull.set(PULLED); run.set(1); return }
    animate(pull, PULLED, { type: 'spring', stiffness: 260, damping: 20 })
    animate(side, 0, { type: 'spring', stiffness: 200, damping: 20 })
    animate(run, 1, { type: 'spring', stiffness: 90, damping: 17, delay: 0.12 })
    animate(pluck, 0, { type: 'spring', stiffness: 700, damping: 7, velocity: 1500, delay: 0.1 })
  }
  const held = useRef<{ x: number; y: number } | null>(null)
  const letGo = () => {
    if (!held.current) return
    held.current = null
    if (pull.get() > PULLED * 0.62) return straighten()
    animate(pull, 0, { type: 'spring', stiffness: 160, damping: 11 })
    animate(side, 0, { type: 'spring', stiffness: 160, damping: 9 })
  }

  const pickUp = () => {
    voice.stop()
    play('knot')
    dialog.current?.close()
    onBack()
    goToLine(book.id, section.id, line.id)
  }

  const before = numberedLines(section)
  const at = before.findIndex((l) => l.id === line.id)
  const lead = before.slice(Math.max(0, at - 3), at).map((l) => l.text).join(' ')
  const when = away < 2 * DAY ? say('You were here yesterday') : away < 14 * DAY ? say('You were here {n} days ago', { n: Math.round(away / DAY) }) : say('You were here a while ago')
  const speaking = voice.state === 'speaking' || voice.state === 'loading'

  return (
    <dialog ref={dialog} className="return" tabIndex={-1} data-kind={book.kind} aria-labelledby="return-title" onCancel={(e) => { e.preventDefault(); taut ? pickUp() : straighten() }}>
      <svg className="return-thread" width={size.w} height={size.h} aria-hidden>
        <motion.path d={threadLine} className="return-shadow" />
        <motion.path d={threadLine} className="return-strand" />
        <motion.path d={threadPly} className="return-ply" />
        <motion.g style={{ x: endX, y: endY }}><Knot x={0} y={0} r={14} /></motion.g>
      </svg>

      <AnimatePresence mode="wait">
        {!taut ? (
          <motion.div key="slack" className="return-slack" exit={{ opacity: 0, transition: { duration: still ? 0 : 0.14 } }}>
            <h1 id="return-title" className="return-title">{when}</h1>
            <p className="return-hint">{say('Your thread went slack in {book}. Pull it straight.', { book: say(book.title) })}</p>
            <motion.button
              type="button"
              className="return-handle"
              style={{ x: endX, y: endY }}
              aria-label={say('Pull the thread straight')}
              onClick={(e) => { if (e.detail === 0) straighten() }}
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); held.current = { x: e.clientX, y: e.clientY } }}
              onPointerMove={(e) => {
                const from = held.current
                if (!from) return
                side.set((e.clientX - from.x) * 0.7)
                pull.set(Math.max(-40, e.clientY - from.y))
                if (e.clientY - from.y > PULLED * 1.15) { held.current = null; straighten() }
              }}
              onPointerUp={(e) => {
                const from = held.current
                if (from && Math.hypot(e.clientX - from.x, e.clientY - from.y) < 6) { held.current = null; straighten() } else letGo()
              }}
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
            {recap.state === 'ready' && (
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
