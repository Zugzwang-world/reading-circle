// After the talk: the gold thread is pulled through once more, and on it hangs a knot for each line the reader said
// something at. A machine wrote their words down, so they can be put right, and then left at the line for someone.
import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { circlesIn, SAMPLE } from '../../../engine/circle'
import { getTogether, useTogether } from '../../../engine/together'
import type { LangCode } from '../../../engine/types'
import { say } from '../../../engine/words'
import { Leave, type LeaveAt } from '../../../screens/together/Leave'
import { cleanWords } from '../../../engine/note-words'
import { Knot, ThreadPath } from '../../../thread'
import { Button, Icon } from '../../../ui/parts'
import { play } from '../../../ui/sound'
import { threadThrough, useKnots } from '../useKnots'
import { faceOf, type Colour, type Place } from './places'

export type Entry = { place: Place; words: string; lang: LangCode }
type Props = {
  bookId: string
  lang: LangCode
  dye: Colour
  entries: Entry[]
  theirs: (LangCode | undefined)[] // for each entry, the language of someone who saw that line
  onFix: (nth: number, words: string) => void
  next: { label: string; go: () => void }
}

export function After({ bookId, lang, dye, entries, theirs, onFix, next }: Props) {
  const still = useReducedMotion() ?? false
  const box = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const { w, h, at } = useKnots(box, entries.length)
  const [tied, setTied] = useState(still ? entries.length : 0)
  const [leaving, setLeaving] = useState<LeaveAt | null>(null)
  const sent = useTogether((k) => k.sent)

  useEffect(() => {
    // The talk has just left the screen: the page is brought to where its knots will be.
    const soon = setTimeout(() => {
      title.current?.focus({ preventScroll: true })
      box.current?.closest('.Host')?.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' })
    }, 60)
    const ties = still ? [] : entries.map((_, i) => setTimeout(() => { setTied(i + 1); play('knot') }, 800 + i * 420))
    return () => { clearTimeout(soon); ties.forEach(clearTimeout) }
  }, [])

  function leave({ place, words }: Entry, nth: number) {
    const circle = circlesIn(getTogether(), bookId).find((c) => c.id !== SAMPLE)?.id
    setLeaving({ bookId, sectionId: place.point.sectionId, lineId: place.point.lineId, text: words, circle, to: circle ? undefined : theirs[nth], shown: { line: place.line, lang: place.lineLang } })
  }

  const x = at[0]?.x ?? 14
  return (
    <div className="After">
      <h2 ref={title} tabIndex={-1} className="After-heading">{entries.length ? say('What you said') : say('You listened. That is fine too.')}</h2>
      {entries.length > 0 && <p className="After-small">{say('A machine wrote these words down. Put right anything it got wrong.')}</p>}
      <div className="After-hung" ref={box}>
        <svg width={w} height={h} aria-hidden="true">
          {at.length > 0 && <Pulled d={threadThrough([{ x, y: 4 }, ...at, { x, y: h + 2 }], 10)} />}
          {at.slice(0, entries.length).map((p, i) => <Knot key={i} x={p.x} y={p.y} r={10} tied={tied > i} color={`var(--thread-${dye})`} />)}
          {!entries.length && at[0] && <Knot x={at[0].x} y={at[0].y} r={10} />}
        </svg>
        {entries.length === 0 && <div className="After-quiet"><span data-knot aria-hidden="true" /></div>}
        <ol>
          {entries.map((entry, i) => {
            const left = sent.some((n) => n.bookId === bookId && n.sectionId === entry.place.point.sectionId && n.lineId === entry.place.point.lineId && n.words === cleanWords(entry.words))
            return (
              <motion.li key={entry.place.point.lineId + i} initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.62 + i * 0.42, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
                <span className="After-place" data-knot aria-hidden="true" />
                <blockquote className="After-line" lang={entry.place.lineLang} style={faceOf(entry.place.lineLang)}>{entry.place.line}</blockquote>
                <Words value={entry.words} lang={entry.lang} label={say('What you said at this line')} onFix={(words) => onFix(i, words)} />
                {left
                  ? <p className="After-left"><Icon name="check" size={20} /> {say('Left at the line.')}</p>
                  : <Button tone="quiet" onClick={() => leave(entry, i)} disabled={!cleanWords(entry.words)}><Icon name="note" size={22} />{say('Leave this at the line')}</Button>}
              </motion.li>
            )
          })}
        </ol>
      </div>
      <div className="Host-go After-go">
        <Button onClick={next.go}>{next.label}<Icon name="arrow" /></Button>
      </div>
      {leaving && <Leave at={leaving} lang={lang} onClose={() => setLeaving(null)} />}
    </div>
  )
}

// Their words, large, as they were written down. They are theirs to change.
function Words({ value, lang, label, onFix }: { value: string; lang: LangCode; label: string; onFix: (words: string) => void }) {
  const field = useRef<HTMLTextAreaElement>(null)
  const [words, setWords] = useState(value)
  useEffect(() => {
    const el = field.current!
    const fit = () => { el.style.height = 'auto'; el.style.height = `${el.scrollHeight}px` }
    fit()
    const watch = new ResizeObserver(() => { if (el.scrollHeight > el.clientHeight) fit() })
    watch.observe(el)
    return () => watch.disconnect()
  }, [words])
  return (
    <textarea
      ref={field} className="After-words" rows={1} lang={lang} style={faceOf(lang)} aria-label={label} value={words}
      onChange={(e) => { setWords(e.target.value); onFix(e.target.value) }}
    />
  )
}

function Pulled({ d }: { d: string }) {
  const still = useReducedMotion()
  const [drawn, setDrawn] = useState(still ? 1 : 0)
  useEffect(() => { const soon = setTimeout(() => setDrawn(1), 380); return () => clearTimeout(soon) }, [])
  return <ThreadPath d={d} progress={drawn} width={3.6} />
}
