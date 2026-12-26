// The thread itself. On a phone it runs down the page; on a wide screen it runs across and can be pulled along.
import { memo, useEffect, useRef, useState } from 'react'
import type { Kind, LangCode } from '../../engine/types'
import { getBook } from '../../books'
import { languageOf } from '../../engine/languages'
import { excerpt, follow, inQuotes } from '../../engine/notices'
import { go } from '../../engine/router'
import { useReader } from '../../engine/store'
import { Knot as OneKnot, ThreadPath } from '../../thread'
import { MyCloth } from '../../thread/own'
import { Icon } from '../../ui/parts'
import { play } from '../../ui/sound'
import { threadThrough, useKnots } from '../../stages/done/useKnots'
import { dayOf } from './knots'
import type { AnyKnot, SaidKnot } from './knots'
import { say } from '../../engine/words'

const Knot = memo(OneKnot)
const dyes: Record<Kind, string> = { scripture: 'var(--turmeric)', novel: 'var(--madder)', textbook: 'var(--leaf)', children: 'var(--lac)', language: 'var(--teal)', selfhelp: 'var(--walnut)' }
// A title from the shelf is said in the reader's language; the name of their own book is left as they wrote it.
const shelfWords = (bookId: string, title: string) => (getBook(bookId) || title === 'A book' ? say(title) : title)
const dyeOf = (k: AnyKnot) => (k.type === 'cloth' ? dyes[k.book.kind] : k.kind ? dyes[k.kind] : 'var(--indigo-500)')

export default function LongThread({ knots, onTakeOff }: { knots: AnyKnot[]; onTakeOff: (k: SaidKnot) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const lang = useReader((s) => s.lang)
  const { w, h, at } = useKnots(box, knots)
  const across = at.length > 1 ? Math.abs(at[1].x - at[0].x) > 60 : w > 860
  const { frame, pulling, hold } = usePull()
  // A long thread is tied a dozen knots at a time, starting where they are looking, so it opens at once.
  const [tied, setTied] = useState(12)
  const more = at.length > 0 && tied < knots.length
  useEffect(() => {
    if (!more) return
    const next = requestAnimationFrame(() => setTied((n) => n + 12))
    return () => cancelAnimationFrame(next)
  }, [more, tied])

  // Open at the newest knot, because that is the one they just tied.
  useEffect(() => { if (frame.current && across) frame.current.scrollLeft = frame.current.scrollWidth }, [across, knots.length])

  const [first, last] = [at[0], at.at(-1)]
  const ends = first && last && (across
    ? [{ x: -60, y: first.y }, ...at, { x: w + 60, y: last.y }]
    : [{ x: first.x, y: -260 }, ...at, { x: last.x, y: h + 24 }])
  return (
    <div className="longThread" ref={frame} data-pulling={pulling || undefined} {...(across ? hold : {})}>
      <div className="longThread-box" ref={box}>
        <svg className="longThread-thread" width={w} height={h} aria-hidden>
          {ends && <ThreadPath d={threadThrough(ends, across ? 7 : 10)} width={3.4} />}
          {at.map((p, i) => knots[i] && (across ? i >= at.length - tied : i < tied) && <Knot key={knots[i].id} x={p.x} y={p.y} r={knots[i].type === 'cloth' ? 11 : 9} color={dyeOf(knots[i])} />)}
        </svg>
        <Words knots={knots} onTakeOff={onTakeOff} lang={lang} />
      </div>
    </div>
  )
}

// Everything they said, apart from the thread, so drawing the thread never writes it out again.
const Words = memo(function Words({ knots, onTakeOff }: { knots: AnyKnot[]; onTakeOff: (k: SaidKnot) => void; lang: LangCode }) { // lang: so the words change with it
  return (
    <ol className="longThread-knots">
      {knots.map((k) => (
        <li key={k.id} className={k.type === 'cloth' ? 'longThread-hung' : 'longThread-knot'} data-kind={k.type === 'cloth' ? k.book.kind : k.kind}>
          <span className="longThread-place" data-knot aria-hidden />
          {k.type === 'cloth' ? (
            <button type="button" className="longThread-cloth" onClick={() => go(k.to)}>
              <svg className="longThread-strings" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden><path d="M50 0 L2 24 M50 0 L98 24" vectorEffect="non-scaling-stroke" /></svg>
              <MyCloth book={k.book} className="longThread-weave" />
              <span className="longThread-text">{shelfWords(k.book.id, k.book.title)}</span>
              <span className="longThread-when">{say(k.book.part ? 'All we hold of it, read by {day}' : 'Finished on {day}', { day: dayOf(k.at) })}</span>
            </button>
          ) : (
            <>
              <button type="button" className="longThread-said" onClick={() => { play('pluck'); follow(k.to) }}>
                <span className="longThread-when">{say(k.label)}, <span className="longThread-day">{dayOf(k.at)}</span></span>
                <span className="longThread-text" lang={k.lang} style={k.lang === 'en-IN' ? undefined : { fontFamily: `'${languageOf(k.lang).font}', var(--ui)` }}>{k.text}</span>
                <span className="longThread-line">{k.line && <q>{inQuotes(k.line, 84)}</q>} <b>{shelfWords(k.bookId, k.title)}</b></span>
              </button>
              <button type="button" className="longThread-off" onClick={() => onTakeOff(k)} aria-label={say('Delete: {text}', { text: excerpt(k.text, 40) })}><Icon name="close" size={18} /></button>
            </>
          )}
        </li>
      ))}
    </ol>
  )
})

/** Take hold of the thread anywhere and pull it along. It keeps going a little after it is let go. */
function usePull() {
  const frame = useRef<HTMLDivElement>(null)
  const [pulling, setPulling] = useState(false)
  const grip = useRef({ x: 0, last: 0, speed: 0, held: false, moved: false })
  const run = useRef(0)
  useEffect(() => () => cancelAnimationFrame(run.current), [])

  const glide = () => {
    const g = grip.current
    if (!frame.current || Math.abs(g.speed) < 0.4) return
    frame.current.scrollLeft -= g.speed
    g.speed *= 0.94
    run.current = requestAnimationFrame(glide)
  }
  const hold = {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return // fingers already scroll it
      cancelAnimationFrame(run.current)
      grip.current = { x: e.clientX, last: e.clientX, speed: 0, held: true, moved: false }
    },
    onPointerMove: (e: React.PointerEvent) => {
      const g = grip.current
      if (!g.held || !frame.current) return
      if (!g.moved && Math.abs(e.clientX - g.x) > 6) { g.moved = true; setPulling(true); frame.current.setPointerCapture(e.pointerId) }
      if (!g.moved) return
      g.speed = e.clientX - g.last
      g.last = e.clientX
      frame.current.scrollLeft -= g.speed
    },
    onPointerUp: () => { const g = grip.current; g.held = false; if (g.moved) { setPulling(false); glide() } },
    onPointerCancel: () => { grip.current.held = false; setPulling(false) },
    // A pull that ends on a knot is not a press on it.
    onClickCapture: (e: React.MouseEvent) => { if (grip.current.moved) { e.stopPropagation(); e.preventDefault(); grip.current.moved = false } },
  }
  return { frame, pulling, hold }
}
