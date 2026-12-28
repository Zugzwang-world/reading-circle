// While the host reads, which can take half a minute: the lines where the circle left something, with the gold thread
// going through them one knot after another, each in the colour of the one who wrote there.
import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { getBook, getSection } from '../../../books'
import { api } from '../../../engine/api'
import { numberedLines } from '../../../engine/lines'
import { useReader } from '../../../engine/store'
import { getTogether } from '../../../engine/together'
import type { LangCode } from '../../../engine/types'
import { say } from '../../../engine/words'
import { Bead, Knot, ThreadPath } from '../../../thread'
import { threadThrough, useKnots } from '../useKnots'
import { faceOf } from './places'
import type { Held } from './useHost'

const MOST = 4 // lines: enough to show what is being read
const EACH = 1.3 // seconds from one knot to the next

type Line = { key: string; section: string; id: string; text: string; lang: LangCode; dyes: string[] }

// The lines in the order the book has them, each once, with the colours of everyone who wrote there.
function linesOf(bookId: string, { friends, said }: Held): Line[] {
  const at = new Map<string, Line & { n: number }>()
  const tie = (sectionId: string, lineId: string | undefined, dye: string) => {
    const found = getSection(bookId, sectionId)
    const line = found && numberedLines(found.section).find((l) => l.id === lineId)
    if (!found || !line) return
    const key = `${sectionId} ${line.id}`
    const had = at.get(key)
    if (had) return void (had.dyes.includes(dye) || had.dyes.push(dye))
    at.set(key, { key, section: sectionId, id: line.id, text: line.text, lang: found.book.language, dyes: [dye], n: found.book.sections.indexOf(found.section) * 10_000 + line.n })
  }
  friends.forEach((f) => tie(f.note.sectionId, f.note.lineId, f.note.dye))
  said.forEach((s) => tie(s.section, s.line, getTogether().dye))
  return [...at.values()].sort((a, b) => b.dyes.length - a.dyes.length).slice(0, MOST).sort((a, b) => a.n - b.n)
}

// The same lines in the reader's language: the phone keeps each page they have read in it. Until it is here, or if it
// cannot be had, the book's own words stand. A book read to learn its language is read in that language.
function useTheirs(bookId: string, lines: Line[], lang: LangCode) {
  const [got, setGot] = useState<Record<string, string>>({})
  const pages = [...new Set(lines.map((l) => l.section))]
  useEffect(() => {
    const book = getBook(bookId)!
    if (lang === book.language || book.kind === 'language') return
    let gone = false
    for (const section of pages) {
      api.translate(bookId, section, lang).then((page) => {
        if (!gone) setGot((old) => ({ ...old, ...Object.fromEntries(Object.entries(page.lines).map(([id, text]) => [`${lang} ${section} ${id}`, text])) }))
      }, () => {})
    }
    return () => { gone = true }
  }, [bookId, lang, pages.join(' ')])
  return (l: Line) => got[`${lang} ${l.section} ${l.id}`]
}

export function Threading({ bookId, held }: { bookId: string; held: Held | null }) {
  const still = useReducedMotion() ?? false
  const box = useRef<HTMLDivElement>(null)
  const lines = held ? linesOf(bookId, held) : []
  const lang = useReader((r) => r.lang)
  const theirs = useTheirs(bookId, lines, lang)
  const { w, h, at } = useKnots(box, lines.length)
  const [tied, setTied] = useState(still ? MOST : 0)
  useEffect(() => {
    if (still || !lines.length) return
    const timers = lines.map((_, i) => setTimeout(() => setTied(i + 1), (0.5 + i * EACH) * 1000))
    return () => timers.forEach(clearTimeout)
  }, [lines.length])

  const circle = held?.friends.length
  const x = at[0]?.x ?? 14
  const upTo = at.slice(0, Math.max(1, tied))
  return (
    <div className="Threading">
      <p className="Threading-says" role="status">{circle === 0 ? say('Your host is reading the book and what you said in it.') : say('Your host is reading the book and what your circle left in it.')}</p>
      <div className="Threading-lines" ref={box}>
        <svg width={w} height={h} aria-hidden="true">
          {/* The thread reaches the next line only when the one before it is tied. */}
          {at.length > 0 && upTo.map((p, i) => <Span key={i} from={i ? upTo[i - 1] : { x, y: -6 }} to={p} />)}
          {at.map((p, i) => lines[i] && <Knot key={i} x={p.x} y={p.y} r={lines[i].dyes.length > 1 ? 10 : 8} tied={tied > i} color={`var(--thread-${lines[i].dyes[0]})`} />)}
          {at.map((p, i) => lines[i]?.dyes.slice(1).map((dye, k) => <Knot key={`${i} ${dye}`} x={p.x} y={p.y + 17 + k * 15} r={6.5} tied={tied > i} color={`var(--thread-${dye})`} />))}
        </svg>
        <ol aria-hidden="true">
          {lines.map((l, i) => {
            const text = theirs(l), tongue = text ? lang : l.lang
            return (
              <motion.li key={l.key} initial={still ? false : { opacity: 0.18 }} animate={{ opacity: tied > i ? 1 : 0.18 }} transition={{ duration: 0.6 }}>
                <span data-knot />
                <p lang={tongue} style={faceOf(tongue)}>{text ?? l.text}</p>
              </motion.li>
            )
          })}
        </ol>
      </div>
      <Bead state="thinking" size={40} />
    </div>
  )
}

function Span({ from, to }: { from: { x: number; y: number }; to: { x: number; y: number } }) {
  const still = useReducedMotion()
  const [drawn, setDrawn] = useState(still ? 1 : 0)
  useEffect(() => setDrawn(1), [])
  return <ThreadPath d={threadThrough([from, to], 7)} progress={drawn} width={3} />
}
