// The line seen twice. The line of the book is strung on the gold thread, and from the thread hang the people who
// wrote at it, each on a cloth of their own dye. Between them is an open loop in the reader's colour: nothing is tied
// there yet.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { useSarvam } from '../../../engine/awake'
import { idOf } from '../../../engine/together'
import type { LangCode } from '../../../engine/types'
import { say } from '../../../engine/words'
import { Letter } from '../../../screens/together/Letter'
import { carry } from '../../../screens/together/TwoTongues'
import { Knot, ThreadPath } from '../../../thread'
import { useKnots } from '../useKnots'
import { faceOf, type Colour, type Person, type Place } from './places'

type Props = { place: Place; lang: LangCode; dye: Colour; children?: ReactNode }

const LONG = 210 // letters in one cloth, in both languages together: beyond it two no longer fit side by side on a phone

export function headingOf({ differ, people }: Place) {
  if (!differ) return say('Your host is ready.')
  return people.length > 2 ? say('Your circle saw this line in different ways.') : say('Two of you saw this line differently.')
}

export function Seen({ place, lang, dye, children }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const seen = useInView(box, { once: true, amount: 0.15 })
  const carried = useCarried(place.people, lang)
  const letters = place.people.map((p) => widthOf(p.words, p.lang) + widthOf(carried[p.key]?.text ?? '', lang))
  const stacked = place.people.length > 2 || (place.people.length === 2 && letters.some((n) => n > LONG))
  return (
    <div className="Seen" ref={box}>
      <h2 className="Seen-heading">{headingOf(place)}</h2>
      <figure className="Seen-line" data-long={place.line.length > 150 || undefined}>
        <blockquote lang={place.lineLang} style={faceOf(place.lineLang)}>{place.line}</blockquote>
        <figcaption>{say(place.section)}</figcaption>
      </figure>
      {/* Another line, or the server's own copy of it, is hung afresh. */}
      <Hung key={`${place.point.sectionId} ${place.point.lineId} ${place.people.length}`} people={place.people} carried={carried} lang={lang} dye={dye} stacked={stacked} go={seen} letters={letters} />
      {children}
    </div>
  )
}

// How much room some words take, in Latin letters: those of Tamil and Malayalam are half as wide again.
const widthOf = (words: string, lang: LangCode) => words.length * (lang === 'ta-IN' || lang === 'ml-IN' ? 1.5 : 1)

type Carried = Record<string, { text: string; byAI: boolean }>

// What each one wrote, in the reader's language: as the phone has it, or else asked of Sarvam as when a note is opened.
function useCarried(people: Person[], lang: LangCode): Carried {
  const sarvam = useSarvam()
  const [got, setGot] = useState<Record<string, string>>({})
  const missing = people.filter((p) => !p.mine && !p.also && p.lang !== lang && p.note)
  useEffect(() => {
    if (!sarvam) return
    let gone = false
    for (const p of missing) {
      // One nobody could stand behind is left out: their own words are there.
      carry({ ...p.note!, id: idOf(p.note!), at: 0 }, lang).then((c) => { if (!gone && !c.unsure) setGot((old) => ({ ...old, [`${lang} ${p.key}`]: c.text })) }, () => {})
    }
    return () => { gone = true }
  }, [sarvam, lang, missing.map((p) => p.key).join('|')])
  return Object.fromEntries(people.flatMap((p): [string, Carried[string]][] => {
    if (p.also) return [[p.key, { text: p.also, byAI: !!p.note?.byAI }]] // otherwise we wrote it, for the sample
    const text = got[`${lang} ${p.key}`]
    return text ? [[p.key, { text, byAI: true }]] : []
  }))
}

type HungProps = { people: Person[]; carried: Carried; lang: LangCode; dye: Colour; stacked: boolean; go: boolean; letters: number[] }

function Hung({ people, carried, lang, dye, stacked, go, letters }: HungProps) {
  const still = useReducedMotion() ?? false
  const box = useRef<HTMLDivElement>(null)
  const { w, h, at } = useKnots(box, `${stacked} ${go} ${Object.keys(carried).length}`)
  const [step, setStep] = useState(still ? 9 : 0) // how far the hanging has got: the thread, then a cloth at a time, then the loop
  useEffect(() => {
    if (still || !go) return
    const timers = Array.from({ length: people.length + 1 }, (_, i) => setTimeout(() => setStep(i + 1), 260 + i * 260))
    return () => timers.forEach(clearTimeout)
  }, [go, still])

  // Alone, one cloth leaves room beside it for the empty place. Stacked, the place is between the first and the rest.
  const loopAfter = stacked || people.length > 1 ? 1 : people.length
  const d = at.length > 1 ? threadOver(at, w, stacked) : ''
  const loop = at[loopAfter]
  const cloths = people.map((p, i) => (
    <div key={p.key} className="Seen-person" data-dye={p.dye} data-side={i % 2 ? 'right' : 'left'} data-mine={p.mine || undefined}>
      <span className="Seen-tie" data-knot aria-hidden="true" />
      <Letter dye={p.dye === 'cotton' ? 'madder' : p.dye} open={step > i} className={p.dye === 'cotton' ? 'Seen-cotton' : ''}>
        <p className="Seen-name">{p.name}</p>
        <p className="Seen-words" lang={p.lang} style={faceOf(p.lang)}>{p.words}</p>
        {carried[p.key] && (
          <div className="Seen-also">
            <p lang={lang} style={faceOf(lang)}>{carried[p.key].text}</p>
            {carried[p.key].byAI && <p className="Seen-by">{say('AI translation, by Sarvam')}</p>}
          </div>
        )}
      </Letter>
    </div>
  ))
  const gap = <div key="gap" className="Seen-gap" aria-hidden="true"><span data-knot /></div>
  // Side by side, the one who wrote more has the wider cloth, so that the two hang to about the same length.
  const lean = people.length === 2 && !stacked ? Math.min(1.3, Math.max(1 / 1.3, Math.sqrt(letters[0] / letters[1]))) : 0
  return (
    <div className="Seen-hung" ref={box} data-stacked={stacked || undefined} data-count={people.length} data-go={go || undefined} style={lean ? { gridTemplateColumns: `minmax(0, ${lean}fr) var(--between) minmax(0, 1fr)` } : undefined}>
      <svg className="Seen-thread" width={w} height={h} aria-hidden="true">
        {d && <ThreadPath d={d} progress={step > 0 ? 1 : 0} width={3.6} />}
        {at.map((p, i) => i !== loopAfter && <Knot key={i} x={p.x} y={p.y} r={8} tied={step > (i > loopAfter ? i - 1 : i)} color={`var(--thread-${people[i > loopAfter ? i - 1 : i]?.dye})`} />)}
      </svg>
      {[...cloths.slice(0, loopAfter), gap, ...cloths.slice(loopAfter)]}
      {loop && step > people.length && (
        <motion.div className="Seen-loop" data-dye={dye} style={{ left: loop.x, top: loop.y }} initial={still ? false : { opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 130, damping: 11 }}>
          {/* a length of their own thread, lying in one loose loop that nothing is tied in yet */}
          <svg width="66" height="42" viewBox="-33 -22 66 42" aria-hidden="true">
            <path d="M-31 9C-18 15 9 14 12 0C15-21-15-21-12 0C-9 14 18 15 31 9" />
          </svg>
          <span className="sr-only">{say('Your side is still empty.')}</span>
        </motion.div>
      )}
    </div>
  )
}

// In at one edge, over every place a thing hangs from, and out again. It dips a little between two of them. Where one
// cloth is above another it winds down past them, in the room each leaves at its side, and never over words.
function threadOver(at: { x: number; y: number }[], w: number, stacked: boolean) {
  let d = `M-20 ${at[0].y - 12}C${at[0].x * 0.3} ${at[0].y - 8} ${at[0].x * 0.6} ${at[0].y} ${at[0].x} ${at[0].y}`
  for (let i = 1; i < at.length; i++) {
    const p = at[i - 1], q = at[i], dx = q.x - p.x, dy = q.y - p.y
    if (Math.abs(dy) < 40) d += dy > 0 // side by side: it stays up over each cloth and dips between them, across nobody's name
      ? `C${p.x + dx * 0.6} ${p.y} ${q.x - dx * 0.25} ${q.y} ${q.x} ${q.y}`
      : `C${p.x + dx * 0.25} ${p.y} ${p.x + dx * 0.4} ${q.y} ${q.x} ${q.y}`
    else if (stacked && dy > 100) { // a whole cloth lies between the two
      const side = p.x > w / 2 ? w - 8 : 8 // each cloth is tied near the side where it leaves room
      d += `C${p.x + (side - p.x) * 0.8} ${p.y} ${side} ${p.y + 6} ${side} ${p.y + 44}L${side} ${q.y - 44}C${side} ${q.y - 6} ${side + (q.x - side) * 0.4} ${q.y} ${q.x} ${q.y}`
    } else d += `C${p.x + dx * 0.6} ${p.y + 8} ${p.x + dx * 0.4} ${q.y - 8} ${q.x} ${q.y}`
  }
  const last = at[at.length - 1]
  const out = stacked && last.x < w / 2 ? -20 : w + 20 // on the way it was already going
  return `${d}C${last.x + (out - last.x) * 0.4} ${last.y} ${out + (out < 0 ? 34 : -34)} ${last.y - 8} ${out} ${last.y - 12}`
}
