// The end of a section: what they said is tied into the thread, a band of the book's cloth is woven,
// and the next section opens. The last section finishes the whole cloth.
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { chapterName, chaptersOf, placeInChapter } from '../books/long/chapters'
import type { StageProps } from '../engine/stage-types'
import type { Section } from '../engine/types'
import { finishBook, getReader, now, updateSection, useReader } from '../engine/store'
import { say } from '../engine/words'
import { nextSection } from '../books'
import { play } from '../ui/sound'
import { BandOnLoom } from '../thread/own'
import SaidThread from './done/SaidThread'
import NextUp from './done/NextUp'
import Finished from './done/Finished'
import { saidIn } from './done/words'
import type { Said } from './done/words'
import './Done.css'

export default function Done({ book, section, lang }: StageProps) {
  const still = useReducedMotion()
  const progress = useReader((s) => s.progress[book.id])
  const thoughts = useReader((s) => s.thoughts)
  const next = nextSection(book, section.id)
  const cloth = useRef<HTMLElement>(null)
  const said = useMemo(
    () => saidIn(thoughts, progress?.[section.id]?.answers ?? [], lang, book.id, section.id),
    [thoughts, progress, section.id, book.id, lang],
  )
  const shown = threeOf(said)
  const doneNow = book.sections.filter((s) => s.id === section.id || progress?.[s.id]?.doneAt).length

  useEffect(() => {
    const before = getReader().progress[book.id]?.[section.id]
    if (!before?.doneAt) updateSection(book.id, section.id, { stage: 'done', doneAt: now() })
    if (!next) finishBook(book.id)
  }, [book.id, section.id])

  // The thread is pulled through first, then the band is woven, then the way on appears.
  const pullTime = still ? 0 : 500 + shown.length * 380
  const [step, setStep] = useState<'pull' | 'weave' | 'on'>(still ? 'on' : 'pull')
  useEffect(() => {
    if (still) return
    const weave = setTimeout(() => { setStep('weave'); play('weave') }, pullTime)
    const on = setTimeout(() => setStep('on'), pullTime + 1300)
    return () => { clearTimeout(weave); clearTimeout(on) }
  }, [])

  // On a small screen the way on is below the cloth, so the page follows the thread down to it.
  const way = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (step === 'on' && !still && scrollY < 8) way.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [step])

  if (!next) return <Finished book={book} section={section} said={shown} woven={step !== 'pull'} open={step === 'on'} />

  const at = placeInChapter(book, section)
  const bands = at ? chaptersOf(book).length : book.sections.length
  const read = (s: Section) => s.id === section.id || !!progress?.[s.id]?.doneAt
  // The last part of a chapter to be read finishes it, and the page says so and how far the book has come.
  const chapterDone = !!at && at.chapter.sections.every(read)
  const caption = !at ? say('{n} of {bands} bands woven for {title}', { n: doneNow, bands, title: say(book.title) })
    : chapterDone ? say('Chapter {c} has its band. That is {n} of {all} chapters of {title} read.', { c: at.chapter.number, n: chaptersOf(book).filter((c) => c.sections.every(read)).length, all: bands, title: say(book.title) })
    : say('Parts of chapter {c} read: {n} of {all}. Its band grows as you go.', { c: at.chapter.number, n: at.chapter.sections.filter(read).length, all: at.chapter.sections.length })
  return (
    <main className="done">
      <div className="done-said">
        <h1 className="done-title">{say('{title}, tied off', { title: say(chapterDone ? chapterName(at.chapter) : section.title) })}</h1>
        {said.length === 0 && <p className="done-none">{say('You read this one without saying anything, and that is fine.')}</p>}
        <SaidThread said={shown} into={cloth} woven={0.8} />
      </div>
      <figure className="done-cloth" ref={cloth} data-woven={step !== 'pull' || undefined}>
        <BandOnLoom book={book} sectionId={section.id} go={step !== 'pull'} className="done-weave" />
        <figcaption>{caption}</figcaption>
      </figure>
      <AnimatePresence>
        {step === 'on' && (
          <motion.div className="done-on" ref={way} initial={still ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}>
            <NextUp book={book} next={next} />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}

// Three knots are enough to look at: the line they kept, and the last two other things they said.
function threeOf(said: Said[]): Said[] {
  const others = said.filter((s) => !s.keep).slice(said.some((s) => s.keep) ? -2 : -3)
  const kept = said.filter((s) => s.keep).slice(-1)
  return [...others, ...kept].sort((a, b) => a.at - b.at)
}
