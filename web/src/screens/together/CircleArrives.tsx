// What someone sees when they open a circle's link: whose notes it carries and in which book. Never the notes, and never the lines.
import { useEffect, useState, type CSSProperties } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { useSarvam } from '../../engine/awake'
import { keepCircle, notesOf, openCircle, SAMPLE, type OpenedCircle } from '../../engine/circle'
import { languageOf } from '../../engine/languages'
import { go, rename, routes } from '../../engine/router'
import { useReader } from '../../engine/store'
import { getTogether, useTogether } from '../../engine/together'
import { getBook } from '../../books'
import { drawnIn, say, sayWith } from '../../engine/words'
import { Knot, ThreadPath } from '../../thread'
import { Button, LanguagePicker } from '../../ui/parts'
import { openSection, placeIn, startLabel } from '../shelf/place'
import { Arriving } from './Arriving'
import { Letter } from './Letter'
import { NoteList, standing } from './NoteList'
import { nameOf } from './PassOn'
import { isSound, nameShown } from './sample'
import { visit } from './visit'
import { MeetHost } from '../../stages/done/host/MeetHost'
import './Arrive.css'
import './CircleArrives.css'

export default function CircleArrives({ bookId, packed }: { bookId: string; packed: string }) {
  const [opened] = useState(() => { const o = openCircle(bookId, packed); return 'problem' in o || isSound(o) ? o : { problem: 'broken' as const } })
  if ('problem' in opened) {
    return (
      <main className="Arrive" data-lost>
        <h1>{say('These notes could not be opened')}</h1>
        <p>{opened.problem === 'no-book' ? say('They are tied into a book that is not on this shelf.') : say('This link did not arrive in one piece. Ask for it to be sent again.')}</p>
        <Button onClick={() => go(routes.shelf)}>{say('See the books')}</Button>
      </main>
    )
  }
  return <Arriving><Gathered bookId={bookId} opened={opened} /></Arriving>
}

const listed = (names: string[]) => (names.length < 2 ? names[0] : say('{names} and {last}', { names: names.slice(0, -1).join(', '), last: names.at(-1)! }))

function Gathered({ bookId, opened }: { bookId: string; opened: OpenedCircle }) {
  const still = useReducedMotion() ?? false
  const book = getBook(bookId)!
  const lang = useReader((s) => s.lang)
  const progress = useReader((s) => s.progress[bookId])
  const sarvam = useSarvam()
  const kept = useTogether((k) => k)
  // Counted before they are kept: how many this reader has never had.
  const [fresh] = useState(() => opened.notes.filter(({ id }) => ![...getTogether().arrived, ...getTogether().sent].some((n) => n.id === id)).length)
  useEffect(() => { keepCircle(bookId, opened) }, [])

  const place = placeIn(book, progress)
  const all = notesOf(kept, opened.circle.id, bookId)
  const inLink = all.filter((n) => opened.notes.some((o) => o.id === n.id))
  const theirs = inLink.filter((n) => !n.mine)
  const ready = theirs.filter((n) => standing(n, progress) === 'ready')
  const names = [...new Set(theirs.map((n) => nameShown(n.from)).filter(Boolean))]
  const tongues = [...new Set(theirs.map((n) => n.lang).filter((l) => l !== lang))].map((l) => say(languageOf(l).english))
  const sample = opened.circle.id === SAMPLE
  const circle = <b>{nameOf(opened.circle)}</b>
  const title = <span className="Arrive-book" lang={drawnIn(book.title, book.language)}>{say(book.title)}</span>

  // The link leaves the address bar, so a screenshot or a shared page does not carry the notes.
  const leave = (then: () => void) => { rename('/'); then() }
  const shown = theirs.slice(-3) // three cloths are enough to see; the list below has them all
  return (
    <main className="Arrive CircleArrives" data-dye={opened.by.dye} data-kind={book.kind}>
      <div className="Arrive-hang" aria-hidden="true" style={{ '--cloths': Math.max(1, shown.length) } as CSSProperties}>
        <svg className="Arrive-thread" viewBox="0 0 390 120" preserveAspectRatio="none"><ThreadPath d="M-20 18C90 78 300 78 410 30" width={4} slack={0.1} /></svg>
        {shown.length ? shown.map((n, i) => (
          <motion.div
            key={n.id} className="Arrive-note" data-dye={n.dye} style={{ '--at': shown.length > 1 ? i / (shown.length - 1) : 0.5 } as CSSProperties}
            initial={still ? false : { rotate: 13 - i * 9, y: -60, opacity: 0 }} animate={{ rotate: [-2.5, 1.5, -1][i], y: 0, opacity: 1 }}
            transition={{ rotate: { type: 'spring', stiffness: 34, damping: 3.4, mass: 0.8, delay: i * 0.16 }, y: { type: 'spring', stiffness: 160, damping: 17, delay: i * 0.16 }, opacity: { duration: 0.2, delay: i * 0.16 } }}
          >
            <Letter dye={n.dye} open={false} />
            <svg className="Arrive-knot" width="1" height="1"><Knot x={0} y={0} r={14} color="var(--theirs)" /></svg>
          </motion.div>
        )) : <svg className="CircleArrives-loops" width="100%" height="120">{[24, 50, 76].map((x, i) => <svg key={x} x={`${x}%`} y={[66, 74, 68][i]} overflow="visible"><Knot x={0} y={0} r={17} tied={false} color={['var(--madder)', 'var(--turmeric)', 'var(--teal)'][i]} /></svg>)}</svg>}
      </div>
      <motion.div className="Arrive-words" initial={still ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
        {sample && <p className="Arrive-sample">{say('A sample. We wrote these notes ourselves, to show how a circle reads together.')}</p>}
        {!theirs.length ? (
          <>
            <h1>{inLink.length ? sayWith('These are your notes in {title}', { title }) : opened.by.name ? sayWith('{name} asks you to read {title} together', { name: <b>{opened.by.name}</b>, title }) : sayWith('Come and read {title} together', { title })}</h1>
            <p>{inLink.length ? say('Send this link to the others. Each note opens for them when they reach its line.') : <>{sayWith('In a circle called {circle}.', { circle })} {say('Each of you reads at your own pace. At any line you can leave a note, and it opens for the others when they get there.')}</>}</p>
          </>
        ) : (
          <>
            <h1>{theirs.length === 1 ? sayWith('A note for your circle in {title}', { title }) : sayWith('{n} notes for your circle in {title}', { n: theirs.length, title })}</h1>
            <p>
              {sample ? '' : names.length ? sayWith('In {circle}, from {names}.', { circle, names: listed(names) }) : sayWith('In {circle}.', { circle })}{' '}
              {!fresh ? say('You have had all of these before.') : fresh < theirs.length ? (fresh === 1 ? say('One is new to you.') : say('{n} are new to you.', { n: fresh })) : ''}{' '}
              {theirs.length === 1 ? say('It is tied to one line, and stays folded until you have read that line.') : say('Each is tied to one line, and stays folded until you have read that line.')}{' '}
              {sarvam && tongues.length > 0 && say('Written in {languages}: you will have it in your language too.', { languages: listed(tongues) })}
            </p>
          </>
        )}
        {opened.lost > 0 && <p>{opened.lost === 1 ? say('One note in this link could not be read, and is left out.') : say('{n} notes in this link could not be read, and are left out.', { n: opened.lost })}</p>}
        <div className="Arrive-lang"><span>{say('You read in')}</span><LanguagePicker compact /></div>
        {ready.length > 0
          ? <Button className="Arrive-go" onClick={() => leave(() => visit(ready[0], ready[0].id))}>{ready.length > 1 ? say('Go to the first note') : ready[0].from ? say('Open the note from {name}', { name: nameShown(ready[0].from) }) : say('Open it')}</Button>
          : <Button className="Arrive-go" onClick={() => leave(() => openSection(book, place.section, place.allDone))}>{startLabel(place)}</Button>}
        {sample && <MeetHost onGo={() => rename('/')} />}
        {theirs.length > 0 && <NoteList notes={theirs} progress={progress} onVisit={(n) => leave(() => visit(n, n.id))} />}
        <Button tone="ghost" onClick={() => leave(() => go(routes.book(bookId)))}>{say('Go to the book')}</Button>
      </motion.div>
    </main>
  )
}
