// The chapters of a whole book as knots along the thread. The one the reader is in lies open with its parts;
// the others are one line each, and any of them can be opened.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { chapterName, chaptersOf } from '../../books/long/chapters'
import type { Book, Section, SectionProgress } from '../../engine/types'
import { say } from '../../engine/words'
import SectionKnots from './SectionKnots'
import './Chapters.css'

type Props = { book: Book; progress?: Record<string, SectionProgress>; hereId?: string; start?: number; onPick: (section: Section, done: boolean) => void }

// Under its chapter's name, a part needs only its number.
const partName = (s: Section) => {
  const part = /^Chapter \d+, part (\d+)$/.exec(s.title)?.[1]
  return part ? say('Part {n}', { n: part }) : say(s.title)
}

export default function Chapters({ book, progress, hereId, start, onPick }: Props) {
  const still = useReducedMotion()
  const chapters = chaptersOf(book)
  const [open, setOpen] = useState(start ? [start] : [])
  const list = useRef<HTMLOListElement>(null)
  const isDone = (s: Section) => !!progress?.[s.id]?.doneAt || progress?.[s.id]?.stage === 'done'

  // Where the list scrolls by itself (the wide door), it starts at the chapter the reader is in.
  useEffect(() => {
    const row = list.current?.querySelector('[data-here]'), box = row?.closest('.door-inside')
    if (row && box && getComputedStyle(box).overflowY === 'auto') box.scrollTop += row.getBoundingClientRect().top - box.getBoundingClientRect().top - 120
  }, [])

  return (
    <ol className="sectionknots chapters" ref={list} style={{ '--count': chapters.length } as CSSProperties}>
      {chapters.map((c) => {
        const read = c.sections.filter(isDone).length
        const all = c.sections.length
        const shown = open.includes(c.number)
        const here = read < all && c.sections.some((s) => s.id === hereId)
        return (
          <li key={c.number} data-done={read === all || undefined} data-here={here || undefined}>
            <button type="button" aria-expanded={shown} onClick={() => setOpen(shown ? open.filter((n) => n !== c.number) : [...open, c.number])}>
              <i aria-hidden="true" />
              <span className="sectionknots-title">{c.title && <span className="chapters-n">{c.number}</span>}{say(chapterName(c))}</span>
              <span className="sectionknots-minutes">{say('{n} of {all} read', { n: read, all })}</span>
            </button>
            <AnimatePresence initial={false}>
              {shown && (
                <motion.div className="chapters-parts" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: still ? 0 : 0.34, ease: [0.16, 1, 0.3, 1] }}>
                  <SectionKnots book={{ ...book, sections: c.sections }} progress={progress} hereId={hereId} onPick={onPick} label={partName} />
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        )
      })}
    </ol>
  )
}
