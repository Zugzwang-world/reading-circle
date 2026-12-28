// The last page of a book. The whole cloth is woven from what they said, then hangs there to be touched and kept.
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { drawnIn, say, sayWith } from '../../engine/words'
import { useSarvam } from '../../engine/awake'
import { hasPart } from '../../engine/parts'
import { canHost } from './host/material'
import type { Book, Section } from '../../engine/types'
import { getReader, useReader } from '../../engine/store'
import { knotsOf } from '../../screens/mythread/knots'
import { ClothShow, eveningsOf } from '../../thread/own'
import { Button, Icon } from '../../ui/parts'
import Land from '../../land/Land'
import NextBooks from './NextBooks'
import SaidThread from './SaidThread'
import BookTalk from './BookTalk'
import { shelfTalk } from './shelfTalk'
import { Procession } from '../../moments/children/Procession'
import { savePicture } from './picture'
import { keptIn } from './words'
import type { Said } from './words'

const Host = lazy(() => import('./host/Host'))

export default function Finished({ book, section, said, woven, open }: { book: Book; section: Section; said: Said[]; woven: boolean; open: boolean }) {
  const still = useReducedMotion()
  const thoughts = useReader((s) => s.thoughts)
  const progress = useReader((s) => s.progress)
  const reader = useReader((s) => s)
  const [hung, setHung] = useState(false) // the cloth is off the loom, so the rest of the page may come
  const ready = open && hung
  const [saving, setSaving] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle')
  // The cloth and the words above it stay as they were woven, so the page holds still while they talk the book over.
  const [kept] = useState(() => keptIn({ thoughts }, book.id))
  const [first] = useState(said)
  const lang = useReader((s) => s.lang)
  const [talked, setTalked] = useState(false)
  const next = useRef<HTMLDivElement>(null)
  // The host talks about some books, when there is enough to go on and Sarvam answers. Once it is here it stays.
  const [hosted] = useState(() => hasPart('host') && canHost(book.id))
  const sarvam = useSarvam()
  const [hosting, setHosting] = useState(false)
  useEffect(() => { if (hosted && sarvam) setHosting(true) }, [sarvam])
  const [written, setWritten] = useState<'asked' | 'failed' | null>(null) // the written talk opens by itself
  const [spoken, setSpoken] = useState(false) // and is not offered once they have talked the book over out loud
  const toNext = () => next.current?.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' })
  const words = thoughts.filter((t) => t.bookId === book.id && t.by !== 'together').map((t) => t.text)
  // Counted the same way as on their thread: every answer and every thought, once each.
  const knots = useMemo(() => knotsOf(getReader()).filter((k) => k.type === 'said' && k.bookId === book.id).length, [thoughts, progress, book.id])

  const save = async () => {
    setSaving('saving')
    try {
      const done = await savePicture({ reader: getReader(), book, kept: kept.at(-1) })
      setSaving(done ? 'saved' : 'idle')
    } catch { setSaving('failed') }
  }

  return (
    <main className="finished">
      <header className="finished-head">
        <h1 className="finished-title">{sayWith(book.part ? 'You read all we hold of {title}' : 'You finished {title}', { title: <span lang={drawnIn(book.title, book.language)}>{say(book.title)}</span> })}</h1>
        <SaidThread said={first} />
      </header>
      <div className="finished-loom">
        <ClothShow book={book} reader={reader} nowDone={section.id} go={woven} onHung={() => setHung(true)}
          behind={<Land className="finished-land" kind={book.kind} done={hung ? 1 : 0.99} travel={hung ? 1 : 0} seconds={3.2} horizon={0.7} />} />
      </div>
      <motion.div className="finished-mine" initial={still ? false : { opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} transition={{ duration: 0.5 }}>
        <p>{clothLine(eveningsOf(reader, book.id, section.id).length, knots, !!section.chapter)}</p>
        <Button tone="quiet" onClick={save} disabled={saving === 'saving'}><Icon name="share" /> {say({ idle: 'Save it as a picture', saving: 'Drawing it', saved: 'Saved', failed: 'It did not save. Try again' }[saving])}</Button>
      </motion.div>
      {book.kind === 'children' && ready && <div className="finished-drawings"><Procession book={book} /></div>}
      {hosting && <Suspense fallback={null}><Host key={lang} bookId={book.id} show={ready} onWritten={setWritten} onOver={() => { setSpoken(true); setTalked(true) }} next={{ label: say('On to the next book'), go: toNext }} /></Suspense>}
      <BookTalk key={`talk ${lang}`} source={() => shelfTalk(book, section, lang)} lang={lang} show={ready} begun={written} spoken={spoken} onOver={() => setTalked(true)} onSkip={toNext} />
      {/* After the talk the next book is looked for again, because what they just said is a better reason. */}
      <div ref={next}><NextBooks key={talked ? 'talked' : 'finished'} finished={book.id} words={words} show={ready} /></div>
    </main>
  )
}

// Whole sentences, one for each case, because other languages do not build a plural the way English does.
const clothLine = (bands: number, knots: number, byChapter: boolean) =>
  knots === 0 ? say(byChapter ? 'This cloth is yours: {n} bands, one for each chapter you read.' : bands === 1 ? 'This cloth is yours: one band, for the one section you read.' : 'This cloth is yours: {n} bands, one for each section you read.', { n: bands })
    : say(knots === 1 ? 'This cloth is yours. Bands: {n}. It is tied with one thing you said.' : 'This cloth is yours. Bands: {n}. Things you said, tied into it: {knots}.', { n: bands, knots })
