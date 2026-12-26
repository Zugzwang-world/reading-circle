// The finished cloth on its loom: it is woven band by band, lifted off, and left hanging. Touch a band and it lifts,
// and what the reader said that evening is there.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { Kind } from '../../engine/types'
import { languageOf } from '../../engine/languages'
import { dayInWords, say, wordsLang } from '../../engine/words'
import { play } from '../../ui/sound'
import { Icon } from '../../ui/parts'
import { getBook } from '../../books'
import { OwnCloth, useBands, weaveOf } from './OwnCloth'
import { hang, type Hanging } from './hang'
import { paintCloth } from './paint'
import { tallOf, type Band } from './plan'
import { withFringe } from './weaving'
import type { Reader } from './words'
import './own.css'

const TAIL = 46 // bare warp below the last band; it becomes the fringe
const PAD = 40 // room around the cloth for it to swing in
const THIN = 20 // with more bands than this a finger cannot pick one out, so the slip steps to its neighbours

type Props = {
  book: { id: string; kind: Kind }
  reader: Reader
  nowDone?: string
  go?: boolean // false: the loom waits
  onHung?: () => void // woven, lifted off and hanging
  behind?: ReactNode // what is seen behind the cloth
}
export function ClothShow({ book, reader, nowDone, go = true, onHung, behind }: Props) {
  const still = useReducedMotion()
  const bands = useBands(book, reader, nowDone)
  const byChapter = !!getBook(book.id)?.sections[0]?.chapter
  const [hung, setHung] = useState(!!still)
  const [open, setOpen] = useState<number | null>(null)
  const frame = useRef<HTMLDivElement>(null), air = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const cloth = useRef<Hanging | undefined>(undefined)

  useEffect(() => {
    const watch = new ResizeObserver(() => { const el = frame.current; if (el) setSize({ w: Math.round(el.clientWidth), h: Math.round(el.clientHeight) }) })
    watch.observe(frame.current!)
    return () => watch.disconnect()
  }, [])
  const woven = size.h - TAIL, tall = tallOf(bands)
  const edges = useMemo(() => bands.reduce((e, b) => [...e, e.at(-1)! + b.tall / tall], [0]), [bands, tall])

  // Off the loom: from here the same painting is drawn hanging, on a canvas of its own.
  useEffect(() => {
    if (!hung || !size.w || woven < 40 || !bands.length) return
    const ratio = Math.min(devicePixelRatio || 1, 2.5), full = { w: size.w, h: size.h, ratio }
    const painted = paintCloth(book.kind, bands, { w: size.w, h: woven, ratio })
    const picture = withFringe(book.kind, painted, full, woven)
    let canvas = document.createElement('canvas')
    const moving = hang(canvas, picture, size.w, size.h, PAD, !!still)
    canvas.className = 'ownShow-air'
    if (!moving) { canvas = picture; canvas.className = 'ownShow-flat' }
    air.current!.replaceChildren(canvas)
    cloth.current = moving
    return () => { moving?.stop(); cloth.current = undefined; canvas.remove() }
  }, [hung, size.w, size.h, weaveOf(bands), book.kind, still])

  const lift = () => { if (!hung) { setHung(true); onHung?.() } }
  const press = (i: number) => {
    setOpen(open === i ? null : i)
    play('pluck')
    cloth.current?.push(i % 2 ? 14 : -14)
  }
  const finger = useRef<{ x: number; at: number } | null>(null)
  const brush = (e: React.PointerEvent) => {
    if (!cloth.current || !frame.current) return
    const at = frame.current.getBoundingClientRect(), last = finger.current, moved = last ? e.clientX - last.x : 0
    finger.current = { x: e.clientX, at: e.timeStamp }
    if (!moved) return
    cloth.current.touch((e.clientX - at.left) / at.width, (e.clientY - at.top) / at.height, Math.min(20, Math.abs(moved)))
    cloth.current.push(Math.max(-9, Math.min(9, moved * 0.7)))
  }
  useEffect(() => { if (still) onHung?.() }, [])
  useEffect(() => {
    if (open === null) return
    const away = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null) }
    addEventListener('keydown', away)
    return () => removeEventListener('keydown', away)
  }, [open])

  if (!bands.length) return null
  return (
    <div className="ownShow" data-hung={hung || undefined}>
      {behind}
      <div className="ownShow-rod" aria-hidden="true" />
      <div className="ownShow-frame" ref={frame} onPointerMove={brush} onPointerLeave={() => { finger.current = null }} onClick={hung ? undefined : () => go && lift()}>
        {!hung && size.h > 0 && (
          <div className="ownShow-loom">
            <OwnCloth book={book} reader={reader} nowDone={nowDone} from={0} go={go} tail={TAIL} onWoven={lift} onBeat={() => play('weave')} className="ownShow-weave" />
          </div>
        )}
        <div ref={air} aria-hidden="true" />
        {hung && (
          <div className="ownShow-bands" role="group" aria-label={say(byChapter ? 'Your cloth, one band for each chapter' : 'Your cloth, one band for each section')} style={{ height: woven }}>
            {bands.map((band, i) => (
              <button
                key={band.evening.id} type="button" className="ownShow-band" aria-expanded={open === i} onClick={() => press(i)}
                aria-label={say('The band for {title}', { title: say(band.evening.title) })} style={{ top: `${edges[i] * 100}%`, height: `${(edges[i + 1] - edges[i]) * 100}%` }}
              />
            ))}
          </div>
        )}
        <AnimatePresence>
          {open !== null && <Lifted key={open} kind={book.kind} bands={bands} i={open} top={edges[open] * woven} tall={(edges[open + 1] - edges[open]) * woven} w={size.w} woven={woven} onClose={() => setOpen(null)} onStep={bands.length > THIN ? press : undefined} />}
        </AnimatePresence>
      </div>
      <motion.div className="ownShow-beam" aria-hidden="true" initial={false} animate={hung ? { y: 70, opacity: 0, rotate: 2 } : { y: 0, opacity: 1, rotate: 0 }} transition={still ? { duration: 0 } : { duration: 0.6, ease: [0.5, 0, 0.9, 0.5] }} />
      {!hung && go && <button type="button" className="ownShow-skip" onClick={lift}>{say('Tap to see it finished')}</button>}
      {hung && (
        <p className="ownShow-how">
          {bands.some((b) => !b.plain) ? say('Your words chose these colours and shapes. Touch a band to read them.') : say(byChapter ? 'You kept your thoughts to yourself, so it is woven plain. Touch a band to see which chapter it is.' : 'You kept your thoughts to yourself, so it is woven plain. Touch a band to see which section it is.')}
        </p>
      )}
    </div>
  )
}

// One band, off the cloth and in the hand, with a cotton slip of what was said.
type LiftedProps = { kind: Kind; bands: Band[]; i: number; top: number; tall: number; w: number; woven: number; onClose: () => void; onStep?: (to: number) => void }
function Lifted({ kind, bands, i, top, tall, w, woven, onClose, onStep }: LiftedProps) {
  const still = useReducedMotion()
  const canvas = useRef<HTMLCanvasElement>(null)
  const band = bands[i], { evening } = band
  useEffect(() => {
    const el = canvas.current!, ratio = Math.min(devicePixelRatio || 1, 2.5), whole = paintCloth(kind, bands, { w, h: woven, ratio })
    el.width = Math.round(w * ratio); el.height = Math.round(tall * ratio)
    el.getContext('2d')!.drawImage(whole, 0, Math.round(top * ratio), el.width, el.height, 0, 0, el.width, el.height)
  }, [bands, i, w, tall])
  const above = top + tall / 2 > woven / 2 // the slip opens towards the middle, so it is never off the cloth
  const spring = still ? { duration: 0.12 } : { type: 'spring' as const, stiffness: 320, damping: 24 }
  return (
    <>
      <motion.div className="ownShow-dim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
      <motion.div
        className="ownShow-lifted" style={{ top, height: tall }} onClick={onClose}
        initial={still ? { opacity: 0 } : { scale: 1, y: 0, rotate: 0 }} animate={still ? { opacity: 1 } : { scale: 1.055, y: above ? 6 : -6, rotate: i % 2 ? 0.9 : -0.9 }}
        exit={still ? { opacity: 0 } : { scale: 1, y: 0, rotate: 0, transition: { duration: 0.18 } }} transition={spring}
      >
        <canvas ref={canvas} aria-hidden="true" />
      </motion.div>
      <motion.div
        className="ownShow-slip" role="status" style={above ? { bottom: `calc(100% - ${top - 8}px)` } : { top: top + tall + 8 }}
        initial={still ? { opacity: 0 } : { opacity: 0, y: above ? 22 : -22, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={still ? spring : { ...spring, delay: 0.06 }}
      >
        <p className="ownShow-when">{say(evening.title)}{evening.at && `, ${dayInWords(evening.at)}`}</p>
        {evening.said.map((s) => (
          <p key={s.id} className="ownShow-said" lang={s.lang} style={s.lang === 'en-IN' ? undefined : { fontFamily: `'${languageOf(s.lang).font}', var(--ui)` }}>{s.text}</p>
        ))}
        <p className="ownShow-why" lang={wordsLang()}>{whyOf(band)}</p>
        {onStep && (
          <p className="ownShow-step">
            <button type="button" disabled={i === 0} onClick={() => onStep(i - 1)}><Icon name="back" /> {say('The band above')}</button>
            <button type="button" disabled={i === bands.length - 1} onClick={() => onStep(i + 1)}>{say('The band below')} <Icon name="arrow" /></button>
          </p>
        )}
      </motion.div>
    </>
  )
}

const names = { boat: 'boat', fish: 'fish', wave: 'water', lamp: 'lamp', sun: 'sun', leaf: 'leaf', flower: 'lotus', house: 'house', bird: 'bird', star: 'star', mango: 'mango', hill: 'hills', eye: 'eye' } as const
function whyOf(band: Band): string {
  if (band.plain) return say('You read this one without saying anything, so this band is plain.')
  if (!band.because.length) return say('The letters of your words chose this pattern and its colours.')
  return band.because.map(({ word, shape }) => say('You said “{word}”, and that called the {shape}.', { word, shape: say(names[shape]) })).join(' ')
}
