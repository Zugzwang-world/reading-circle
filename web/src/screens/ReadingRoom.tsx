// One section, all the way round: read, say, see something new, keep one line, done.
import { Suspense, useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Book, Kind, Section, Stage } from '../engine/types'
import type { StageComponent } from '../engine/stage-types'
import { getReader, updateSection, useReader } from '../engine/store'
import { go, rename, routeNow, routes, useRoute } from '../engine/router'
import type { Route } from '../engine/router'
import { moments } from '../moments'
import { useCarriedThread } from '../thread'
import Read from '../stages/Read'
import Say from '../stages/Say'
import { prefetchQuestion } from '../stages/say/questions'
import { steersFor, wantsSteers } from '../moments/novel/steers'
import Keep from '../stages/Keep'
import Done from '../stages/Done'

const everyStage: Stage[] = ['read', 'say', 'see', 'keep', 'done']
// A verse has no right answer, so scripture is never questioned and marked: it goes straight to its readers.
const orderFor = (kind: Kind) => (kind === 'scripture' ? everyStage.filter((s) => s !== 'say') : everyStage)

export default function ReadingRoom({ book, section }: { book: Book; section: Section }) {
  const lang = useReader((s) => s.lang)
  const saved = useReader((s) => s.progress[book.id]?.[section.id]?.stage)
  // While this room fades out, the address already belongs to the next page, so only our own address counts.
  const ours = ({ path }: Route) => path[0] === 'read' && path[1] === book.id && (path[2] ?? 's1') === section.id
  const route = useRoute()
  const here = ours(route)
  const asked = here ? (route.params.get('stage') as Stage | null) : null // ?stage=see opens a stage directly
  const order = orderFor(book.kind)
  const stage: Stage = saved && order.includes(saved) ? saved : 'read'
  // The address always names the stage, so back, forward, reload and a shared link land where the reader expects.
  useEffect(() => {
    if (!here) return
    if (asked && order.includes(asked)) return updateSection(book.id, section.id, { stage: asked })
    updateSection(book.id, section.id, { stage })
    rename(`${routes.read(book.id, section.id)}?stage=${stage}`)
  }, [book.id, section.id, asked, here])
  useEffect(() => {
    const at = getReader().progress[book.id]?.[section.id]?.stage
    if (at && ours(routeNow()) && routeNow().params.get('stage') !== at) go(`${routes.read(book.id, section.id)}?stage=${at}`)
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
  useEffect(() => {
    if (stage !== 'read' || !order.includes('say')) return
    const later = setTimeout(() => prefetchQuestion(book.id, section.id, lang), 4000)
    return () => clearTimeout(later)
  }, [book.id, section.id, lang, stage])
  // While they answer the question, the theatre's choices are thought of, so nothing waits there.
  useEffect(() => {
    if (stage === 'say' && wantsSteers(book, section)) steersFor(book, section, lang).catch(() => {})
  }, [book, section, lang, stage])
  useCarriedThread('stage', stage)
  useEffect(() => { scrollTo({ top: 0 }) }, [section.id])
  useEffect(() => moments[book.kind].fetchAhead(), [book.kind]) // the moment is ready before the reader gets to it

  const Now: StageComponent = { read: Read, say: Say, see: moments[book.kind], keep: Keep, done: Done }[stage]
  const onDone = () => updateSection(book.id, section.id, { stage: order[Math.min(order.indexOf(stage) + 1, order.length - 1)] })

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
