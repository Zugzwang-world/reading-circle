// What someone sees when they open a link: who has left them a note, and in which book. Never the note, and never where.
import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { languageOf } from '../../engine/languages'
import { getReader, setLang, updateSection, useReader } from '../../engine/store'
import { getTogether, goTo, receive, unpack, useTogether, whereIs, type Arrived } from '../../engine/together'
import { numberedLines } from '../../engine/lines'
import { go, rename, routes } from '../../engine/router'
import { drawnIn, say, sayWith } from '../../engine/words'
import { Knot, ThreadPath } from '../../thread'
import { Button, LanguagePicker } from '../../ui/parts'
import { openSection, placeIn, startLabel } from '../shelf/place'
import { Arriving } from './Arriving'
import { Letter } from './Letter'
import './Arrive.css'

export default function Arrive({ packed }: { packed: string }) {
  const [opened] = useState(() => unpack(packed))
  if ('problem' in opened) {
    const why = {
      broken: say('This link did not arrive in one piece. Ask for it to be sent again.'),
      'no-book': say('This note is tied into a book that is not on this shelf.'),
      'no-line': say('This note is tied to a line this book does not have here.'),
    }[opened.problem]
    return (
      <main className="Arrive" data-lost>
        <h1>{say('This note could not be opened')}</h1>
        <p>{why}</p>
        <Button onClick={() => go(routes.shelf)}>{say('See the books')}</Button>
      </main>
    )
  }
  return <Arriving><Waiting {...opened} /></Arriving>
}

function Waiting({ note, id }: Extract<ReturnType<typeof unpack>, { id: string }>) {
  const still = useReducedMotion() ?? false
  const lang = useReader((s) => s.lang)
  const progress = useReader((s) => s.progress[note.bookId])
  const mine = useTogether((k) => k.sent.some((n) => n.id === id))
  const [asThem, setAsThem] = useState(false) // the writer opening their own link, to see what the other will see
  const { book, section, line } = whereIs(note)
  const place = placeIn(book, progress)
  const old = getTogether().arrived.find((n) => n.id === id)
  const [before] = useState<Arrived | undefined>(old) // read once: whether this very note was opened earlier
  const kept = mine && !asThem

  // On a phone that has never been used for reading here, the page opens in the language the writer said they read.
  const first = useRef(true)
  useEffect(() => {
    if (!first.current) return
    first.current = false
    if (note.to && !kept && !Object.keys(getReader().progress).length && !getReader().thoughts.length) setLang(note.to)
  }, [])
  useEffect(() => { if (!kept) receive(note, id) }, [kept, id])

  // Someone already past the line goes straight to it. Anyone else goes to their own place in the book.
  const past = useMemo(() => {
    const here = progress?.[section.id]
    if (!here) return false
    if (here.stage !== 'read' || here.doneAt) return true
    const lines = numberedLines(section)
    return lines.findIndex((l) => l.id === here.lineId) >= lines.findIndex((l) => l.id === line.id)
  }, [progress, section, line.id])
  const ready = past || !!before?.openedAt
  const start = () => {
    rename('/') // the link leaves the address bar, so a screenshot or a shared page does not carry the note
    if (!ready) return openSection(book, place.section, place.allDone)
    goTo(id)
    updateSection(book.id, section.id, { stage: 'read', lineId: line.id })
    go(`${routes.read(book.id, section.id)}?stage=read`)
  }

  const title = <span className="Arrive-book" lang={drawnIn(book.title, book.language)}>{say(book.title)}</span>
  const other = note.lang !== lang && <>{say('It was written in {language}, and you will have it in your language too.', { language: say(languageOf(note.lang).english) })}</>
  return (
    <main className="Arrive" data-dye={note.dye} data-kind={book.kind}>
      <div className="Arrive-hang" aria-hidden="true">
        <svg className="Arrive-thread" viewBox="0 0 390 120" preserveAspectRatio="none"><ThreadPath d="M-20 18C90 96 300 96 410 30" width={4} slack={0.1} /></svg>
        <motion.div className="Arrive-note" initial={still ? false : { rotate: 13, y: -60, opacity: 0 }} animate={{ rotate: -2.5, y: 0, opacity: 1 }} transition={{ rotate: { type: 'spring', stiffness: 34, damping: 3.4, mass: 0.8 }, y: { type: 'spring', stiffness: 160, damping: 17 }, opacity: { duration: 0.2 } }}>
          <Letter dye={note.dye} open={false} />
          <svg className="Arrive-knot" width="1" height="1"><Knot x={0} y={0} r={17} color="var(--theirs)" /></svg>
        </motion.div>
      </div>
      <motion.div className="Arrive-words" initial={still ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
        {kept ? (
          <>
            <h1>{say('This is a note you left')}</h1>
            <p>{sayWith('It waits in {title}. Send this link to the person it is for.', { title })}</p>
            <Button onClick={() => setAsThem(true)}>{say('Open it as they will')}</Button>
            <Button tone="ghost" onClick={() => go(routes.book(book.id))}>{say('Go to the book')}</Button>
          </>
        ) : (
          <>
            <h1>{note.from ? sayWith('{name} left you a note in {title}', { name: <b>{note.from}</b>, title }) : sayWith('Someone left you a note in {title}', { title })}</h1>
            <p>{before?.openedAt ? say('You have read this one. It is still tied to its line.') : past ? say('You have already read that line, so it is ready for you.') : section.chapter ? say('It is tied to one line, somewhere in chapter {c}. It opens when you get there.', { c: section.chapter.number }) : book.sections.length > 1 ? say('It is tied to one line, somewhere in section {n}. It opens when you get there.', { n: section.number }) : say('It is tied to one line of the book. It opens when you get there.')}{' '}{other}</p>
            <div className="Arrive-lang"><span>{say('You read in')}</span><LanguagePicker compact /></div>
            <Button className="Arrive-go" onClick={start}>{ready ? say('Go to the note') : startLabel(place)}</Button>
          </>
        )}
      </motion.div>
    </main>
  )
}
