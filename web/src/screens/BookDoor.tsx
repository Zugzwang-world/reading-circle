// The moment between choosing a book and reading it. The cover opens; inside is what the book is and where you are in it.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import type { Book } from '../engine/types'
import { useReader } from '../engine/store'
import { go, routes } from '../engine/router'
import { languageOf } from '../engine/languages'
import { Cloth } from '../thread'
import { MyCloth } from '../thread/own'
import { Button, Icon } from '../ui/parts'
import BookCover from './shelf/BookCover'
import SectionKnots from './shelf/SectionKnots'
import Chapters from './shelf/Chapters'
import { chaptersOf } from '../books/long/chapters'
import { carrying, land, letGo } from './shelf/handoff'
import { growPage } from './shelf/room'
import { kindOf } from './shelf/kinds'
import { openSection, placeIn, startLabel } from './shelf/place'
import { TheirNotes } from './together/TheirNotes'
import './BookDoor.css'
import { dayInWords, drawnIn, say, sayWith } from '../engine/words'

export default function BookDoor({ book }: { book: Book }) {
  const progress = useReader((s) => s.progress[book.id])
  const finishedAt = useReader((s) => s.finished[book.id])
  const thoughts = useReader((s) => s.thoughts)
  const place = placeIn(book, progress)
  const kept = thoughts.filter((t) => t.bookId === book.id && t.kind === 'keep')
  const minutes = book.sections.reduce((sum, s) => sum + s.minutes, 0)
  const chapters = chaptersOf(book).length // a whole book is shown chapter by chapter
  const still = useReducedMotion()

  const cover = useRef<HTMLDivElement>(null)
  const page = useRef<HTMLDivElement>(null)
  const startRow = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [waiting, setWaiting] = useState(() => carrying(book.id)) // hidden until the carried book lands here

  useEffect(() => { void import('./ReadingRoom') }, []) // ready before the first tap, so the page never waits

  // Wait for the book carried over from the shelf to land on this one, then open the cover.
  useLayoutEffect(() => {
    scrollTo({ top: 0 })
    let gone = false
    let wait: ReturnType<typeof setTimeout>
    if (still) { letGo(); setWaiting(false); setOpen(true); return }
    void land(book.id, cover.current!).then((carried) => {
      if (gone) return
      setWaiting(false)
      wait = setTimeout(() => { letGo(); setOpen(true) }, carried ? 60 : 320)
    })
    return () => { gone = true; clearTimeout(wait) }
  }, [book.id])

  // Enter opens a book on the shelf; Enter again starts it.
  const [cameFromShelf] = useState(waiting)
  useEffect(() => { if (open && cameFromShelf) startRow.current?.querySelector('button')?.focus({ preventScroll: true }) }, [open, cameFromShelf])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('[role=dialog], dialog[open]')) go(routes.shelf)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  const shownLine = place.line && !place.afterReading && !place.allDone ? place.line.text : undefined
  const start = (section = place.section, done = place.allDone) => {
    growPage(page.current!, book.kind, done ? 'read' : progress?.[section.id]?.stage)
    openSection(book, section, done)
  }
  const saysLicence = book.credit.text.toLowerCase().includes(book.credit.licence.toLowerCase())
  const closed = (text: string) => (/[.।]$/.test(text) ? text : `${text}.`) // a Hindi line ends in its own mark
  const font = book.language === 'en-IN' ? undefined : `'${languageOf(book.language).font}', var(--ui)`

  return (
    <main className="door" data-kind={book.kind} data-open={open || undefined} data-waiting={waiting || undefined} data-line={shownLine ? '' : undefined}>
      <svg className="door-thread" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path data-thread="" data-thread-behind=".door[data-open] .door-book" d="M-2,9 Q26,17 50,12 T102,8" vectorEffect="non-scaling-stroke" /></svg>
      <a className="door-back" href={`#${routes.shelf}`}><Icon name="back" /> {say('All books')}</a>

      <div className="door-stage">
        <article className="door-book" aria-label={say(book.title)}>
          <div className="door-block" ref={page} aria-hidden="true" />

          <div className="door-about">
            {finishedAt && (
              <figure className="door-woven">
                <MyCloth book={book} className="door-woven-cloth" />
                <figcaption>{say('The cloth you wove, finished {day}', { day: dayInWords(finishedAt) })}</figcaption>
              </figure>
            )}
            <h1 lang={drawnIn(book.title, book.language)} data-long={say(book.title).length > 24 || undefined}>{say(book.title)}</h1>
            <p className="door-by">{say(book.author)}{book.translator && say(', translated by {name}', { name: say(book.translator) })}. {book.year}.{book.language !== 'en-IN' && sayWith(' In {language}.', { language: <span lang={book.language} style={{ fontFamily: font }}>{languageOf(book.language).name}</span> })}</p>
            {!finishedAt && <p className="door-blurb">{say(book.blurb)}</p>}
          </div>

          <div className="door-inside">
            {finishedAt && kept.length > 0 && (
              <section className="door-kept">
                <h2>{say('What you kept')}</h2>
                <ul>{kept.slice(-4).map((t) => <li key={t.id} lang={t.lang}>{t.text}</li>)}</ul>
              </section>
            )}
            <TheirNotes book={book} />
            <section className="door-sections">
              <h2>{chapters ? say('{n} chapters, about {hours} hours', { n: chapters, hours: Math.round(minutes / 60) }) : say(book.sections.length === 1 ? 'One short section, {minutes} minutes in all' : '{n} short sections, {minutes} minutes in all', { n: book.sections.length, minutes })}</h2>
              {chapters
                ? <Chapters book={book} progress={progress} hereId={place.started ? place.section.id : undefined} start={finishedAt || place.allDone ? undefined : place.section.chapter?.number} onPick={start} />
                : <SectionKnots book={book} progress={progress} hereId={place.started ? place.section.id : undefined} onPick={start} />}
            </section>
            <p className="door-moment"><i aria-hidden="true" />{say('After each section: {moment}.', { moment: say(kindOf(book.kind).moment).toLowerCase() })}</p>
          </div>

          <p className="door-credit">
            {closed(say(book.credit.text))}{saysLicence ? ' ' : ` ${closed(say(book.credit.licence))} `}
            {book.credit.url.startsWith('http') && <a href={book.credit.url} target="_blank" rel="noreferrer">{book.credit.source}</a>}
          </p>

          <motion.div
            className="door-cover" ref={cover} aria-hidden="true"
            initial={false}
            animate={{ rotateY: open ? -180 : 0 }}
            transition={still ? { duration: 0 } : { type: 'spring', stiffness: 46, damping: 13, mass: 1 }}
          >
            <div className="door-front"><BookCover book={book} finished={!!finishedAt} /></div>
            <div className="door-lining"><Cloth seed={book.id} kind={book.kind} className="door-turnin" /><span className="door-endpaper" /></div>
          </motion.div>
        </article>
      </div>

      <div className="door-go" ref={startRow}>
        {shownLine && <p className="door-line" lang={book.language}>{shownLine}</p>}
        <Button tone="main" onClick={() => start()}>{startLabel(place)}</Button>
      </div>
    </main>
  )
}
