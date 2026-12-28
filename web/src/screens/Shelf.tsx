// The shelf: every book hangs from one thread. The one in the middle faces you and says why to pick it up.
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Book } from '../engine/types'
import { books as allBooks } from '../books'
import { useReader } from '../engine/store'
import { useConnected } from '../offline/useConnected'
import { perhapsNewer } from '../offline/try-again'
import { go, routes } from '../engine/router'
import { Bead } from '../thread'
import { Button, LanguagePicker } from '../ui/parts'
import { play } from '../ui/sound'
import Strand from './shelf/Strand'
import type { StrandHandle } from './shelf/Strand'
import PickUp from './shelf/PickUp'
import Asleep from './shelf/Asleep'
import { useOut } from '../engine/awake'
import CutOff from './shelf/CutOff'
import PickUpOwn from './shelf/PickUpOwn'
import Land, { type LandHandle } from '../land/Land'
import { howFar } from '../land/how-far'
import { lift } from './shelf/handoff'
import { inShelfOrder, kindOf, kinds } from './shelf/kinds'
import { growPage } from './shelf/room'
import { placeIn } from './shelf/place'
import { broughtBook, currentBook } from '../engine/left-off'
import { SayOnce, TalkOver } from './together/WaysIn'
import './Shelf.css'
import { say, sayWith } from '../engine/words'

// The first visit gets the opening. After that the books are simply there.
const SEEN = 'reading-circle:opening-seen'
const seenOpening = () => { try { return !!localStorage.getItem(SEEN) } catch { return true } }
const markSeen = () => { try { localStorage.setItem(SEEN, '1') } catch { /* private mode: they see it again */ } }

let lastFocus: string | undefined // the book in the middle when they left, so coming back finds it there

export default function Shelf({ lost = false }: { lost?: boolean }) { // lost: the address named something that is not here
  const books = useMemo(() => inShelfOrder(allBooks), [])
  const progress = useReader((s) => s.progress)
  const finished = useReader((s) => s.finished)
  const lastPlace = useReader((s) => s.lastPlace)
  const ownBooks = useReader((s) => s.ownBooks)
  const [opening] = useState(() => !seenOpening())
  useEffect(markSeen, [])
  useEffect(() => { if (lost) void perhapsNewer() }, [lost])
  useEffect(() => { void import('./BookDoor'); void import('./ReadingRoom') }, []) // ready before the first tap, so the book never waits

  const current = currentBook({ lastPlace, finished, progress })
  const currentPlace = current && placeIn(current, progress[current.id])
  const brought = broughtBook({ ownBooks, finished, lastPlace })

  const [focus, setFocus] = useState(() => {
    const at = books.findIndex((b) => b.id === (lastFocus ?? current?.id ?? allBooks[0]?.id))
    return Math.max(0, at)
  })
  const book = books[focus]
  const cutOff = !useConnected()
  const asleep = useOut() && !cutOff
  useEffect(() => { lastFocus = book.id }, [book.id])
  const strand = useRef<StrandHandle>(null)
  const land = useRef<LandHandle>(null)

  function open(index: number) {
    const cover = strand.current?.coverOf(index)
    if (cover) lift(books[index].id, cover)
    play('open')
    go(routes.book(books[index].id))
  }
  const pickUp = () => {
    if (!current || !currentPlace) return
    const cover = strand.current?.coverOf(focus)
    if (cover) growPage(cover, current.kind, progress[current.id]?.[currentPlace.section.id]?.stage)
    go(routes.read(current.id, currentPlace.section.id))
  }

  const knots = (b: Book) => progress[b.id] && Object.values(progress[b.id]).filter((s) => s.doneAt || s.stage === 'done').length
  const isCurrent = current?.id === book.id
  const kindsHere = kinds.filter((k) => books.some((b) => b.kind === k.kind))

  return (
    <main className="shelf" data-opening={opening || undefined} data-asleep={((asleep || cutOff) && !brought) || undefined}>
      <Land ref={land} kind={book.kind} done={finished[book.id] ? 1 : howFar(book, progress[book.id])} className="shelf-land" />
      <Strand ref={strand} books={books} focus={focus} opening={opening} finished={finished} knots={knots} onFocus={setFocus} onOpen={open} onTravel={(at) => land.current?.travelTo(at * 0.8)} />

      <header className="shelf-top">
        <span className="shelf-name">Reading Circle</span>
        <a className="shelf-mine" href={`#${routes.thread}`}>{say('My thread')}</a>
        <LanguagePicker compact />
      </header>

      <section className="shelf-words">
        {lost && <p className="shelf-lost" role="status">{say('That link does not lead to a book here. This is the whole shelf.')}</p>}
        {brought ? (
          <>
            <h1 className="sr-only">{say('Pick up the thread')}</h1>
            <PickUpOwn book={brought} />{/* a brought book can be read on without Sarvam, so nothing is said about it here */}
          </>
        ) : current && currentPlace ? (
          <>
            <h1 className="sr-only">{say('Pick up the thread')}</h1>
            <PickUp book={current} place={currentPlace} onPickUp={pickUp} />
            {cutOff ? <CutOff midway /> : asleep && <Asleep />}
          </>
        ) : (
          <>
            <h1>{say('Pick any book.')}</h1>
            {cutOff ? <CutOff /> : asleep
              ? <Asleep books={books} onChoose={(at) => { strand.current?.glideTo(at); play('pluck') }} />
              : <><p className="shelf-promise"><Bead state="idle" size={16} /><span>{say('Read or listen in English or ten Indian languages, say something back out loud, and see something new.')}</span></p><SayOnce /><TalkOver /></>}
          </>
        )}
      </section>

      <section className="shelf-chosen" aria-label={say('The book in the middle')}>
        <span className="sr-only" aria-live="polite">{say(book.title)}. {say(book.author)}. {say(kindOf(book.kind).name)}.</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={book.id} className="shelf-hook" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.08 } }} transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}>
            {say(book.hook)}
          </motion.p>
        </AnimatePresence>
        {isCurrent
          ? <Button tone="main" onClick={pickUp}>{say('Pick up the thread')}</Button>
          : <Button tone="main" onClick={() => open(focus)}>{say('Open this book')}</Button>}
      </section>

      <nav className="shelf-kinds" aria-label={say('Kinds of book')}>
        {kindsHere.map((k) => (
          <button key={k.kind} type="button" data-kind={k.kind} aria-pressed={k.kind === book.kind} onClick={() => { strand.current?.glideTo(books.findIndex((b) => b.kind === k.kind)); play('pluck') }}>
            <i aria-hidden="true" /><b>{say(k.name)}</b><span>{say(k.moment)}</span>
          </button>
        ))}
        <p className="shelf-moment" aria-hidden="true">{say(kindOf(book.kind).moment)}</p>
      </nav>

      <a className="shelf-own" href={`#${routes.own()}`}>{sayWith('Reading something else? {own}', { own: <b>{say('Bring your own book')}</b> })}</a>
    </main>
  )
}
