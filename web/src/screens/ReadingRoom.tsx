// One section, all the way round: read, say, see something new, keep one line, done.
import { Suspense, useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Book, Section, Stage } from '../engine/types'
import type { StageComponent } from '../engine/stage-types'
import { getReader, updateSection, useReader } from '../engine/store'
import { hasPart } from '../engine/parts'
import { go, rename, routeNow, routes, useRoute } from '../engine/router'
import { orderFor } from '../engine/stage-order'
import { release, useVoice } from '../listening/voice'
import type { Route } from '../engine/router'
import { moments } from '../moments'
import { useCarriedThread } from '../thread'
import Read from '../stages/Read'
import Say from '../stages/Say'
import { prefetchQuestion } from '../stages/say/questions'
import { steersFor, wantsSteers } from '../moments/novel/steers'
import Keep from '../stages/Keep'
import Done from '../stages/Done'

export default function ReadingRoom({ book, section }: { book: Book; section: Section }) {
  const lang = useReader((s) => s.lang)
  const saved = useReader((s) => s.progress[book.id]?.[section.id]?.stage)
  // While this room fades out, the address already belongs to the next page, so only our own address counts.
  const ours = ({ path }: Route) => path[0] === 'read' && path[1] === book.id && (path[2] ?? 's1') === section.id
  const route = useRoute()
  const here = ours(route)
  const toNote = here && hasPart('voice') && route.params.has('note') // a way in to a note: the page itself, whatever step was saved
  const asked = toNote ? 'read' : here ? (route.params.get('stage') as Stage | null) : null // ?stage=see opens a stage directly
  const order = orderFor(book.kind)
  // While the voice is on this section, or has just read it to them, its text stays up whatever step is saved.
  const held = useVoice((v) => v.book?.id === book.id && v.section?.id === section.id)
  const speaking = useVoice((v) => v.status !== 'off')
  const keepOn = useReader((s) => s.listening.keepOn)
  const runningOn = speaking && keepOn
  const step: Stage = !held && !toNote && saved && order.includes(saved) ? saved : 'read'
  // The voice can move the address on while this room fades out, so a room that is leaving keeps the step it showed.
  const showing = useRef(step)
  if (here) showing.current = step
  const stage = showing.current
  // The address always names the stage, so back, forward, reload and a shared link land where the reader expects.
  useEffect(() => {
    if (!here || held) return
    if (asked && order.includes(asked)) return updateSection(book.id, section.id, { stage: asked })
    updateSection(book.id, section.id, { stage })
    rename(`${routes.read(book.id, section.id)}?stage=${stage}`)
  }, [book.id, section.id, asked, here])
  useEffect(() => {
    const at = getReader().progress[book.id]?.[section.id]?.stage
    if (!held && at && ours(routeNow()) && !routeNow().params.has('note') && routeNow().params.get('stage') !== at) go(`${routes.read(book.id, section.id)}?stage=${at}`)
  }, [saved])
  // A new stage takes the focus, so the next Tab, and a screen reader, start at its top.
  const room = useRef<HTMLDivElement>(null)
  const before = useRef(stage)
  useEffect(() => {
    if (before.current === stage) return
    before.current = stage
    room.current?.focus({ preventScroll: true })
  }, [stage])
  // The question is written while the reader reads, so nobody waits for it. A few seconds in, so a glance costs nothing.
  // Someone being read to from section to section may never ask, so none is written for them until they stop.
  useEffect(() => {
    if (stage !== 'read' || !order.includes('say') || runningOn) return
    const later = setTimeout(() => prefetchQuestion(book.id, section.id, lang), 4000)
    return () => clearTimeout(later)
  }, [book.id, section.id, lang, stage, runningOn])
  // While they answer the question, the theatre's choices are thought of, so nothing waits there.
  useEffect(() => {
    if (stage === 'say' && wantsSteers(book, section)) steersFor(book, section, lang).catch(() => {})
  }, [book, section, lang, stage])
  useCarriedThread('stage', stage)
  useEffect(() => { scrollTo({ top: 0 }) }, [section.id])
  useEffect(() => { void moments[book.kind].fetchAhead() }, [book.kind]) // the moment is ready before the reader gets to it

  const Now: StageComponent = { read: Read, say: Say, see: moments[book.kind], keep: Keep, done: Done }[stage]
  const onDone = () => {
    const next = order[Math.min(order.indexOf(stage) + 1, order.length - 1)]
    // Where the voice had the page, the next step may already be the saved one, so the address is moved on here.
    if (release(book.id, section.id)) {
      const page = routes.read(book.id, section.id)
      history.replaceState(history.state, '', `#${page}?stage=${stage}`)
      go(`${page}?stage=${next}`)
    }
    updateSection(book.id, section.id, { stage: next })
  }

  return (
    <div className="room" ref={room} tabIndex={-1} style={{ outline: 'none' }} data-kind={book.kind} data-stage={stage}>
      {/* The page goes back to its top between two stages, so the one that is leaving never jumps. */}
      <AnimatePresence mode="wait" initial={false} onExitComplete={() => scrollTo({ top: 0 })}>
        <motion.div data-screen="stage" key={stage} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.16 } }} transition={{ duration: 0.25 }}>
          <Suspense fallback={null}>
            <Now book={book} section={section} lang={lang} onDone={onDone} />
          </Suspense>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
