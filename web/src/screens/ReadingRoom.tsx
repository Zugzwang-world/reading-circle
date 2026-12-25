// One section, all the way round: read, say, see something new, keep one line, done.
import { Suspense, useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Book, Kind, Section, Stage } from '../engine/types'
import type { StageComponent } from '../engine/stage-types'
import { updateSection, useReader } from '../engine/store'
import { useRoute } from '../engine/router'
import { moments } from '../moments'
import Read from '../stages/Read'
import Say from '../stages/Say'
import { prefetchQuestion } from '../stages/say/questions'
import Keep from '../stages/Keep'
import Done from '../stages/Done'

const everyStage: Stage[] = ['read', 'say', 'see', 'keep', 'done']
// A verse has no right answer, so scripture is never questioned and marked: it goes straight to its readers.
const orderFor = (kind: Kind) => (kind === 'scripture' ? everyStage.filter((s) => s !== 'say') : everyStage)

export default function ReadingRoom({ book, section }: { book: Book; section: Section }) {
  const lang = useReader((s) => s.lang)
  const saved = useReader((s) => s.progress[book.id]?.[section.id]?.stage)
  const asked = useRoute().params.get('stage') as Stage | null // ?stage=see opens a stage directly
  const order = orderFor(book.kind)
  const stage: Stage = saved && order.includes(saved) ? saved : 'read'
  useEffect(() => {
    updateSection(book.id, section.id, { stage: asked && order.includes(asked) ? asked : (saved ?? 'read') })
  }, [book.id, section.id, asked])
  // The question is written while the reader reads, so nobody waits for it. A few seconds in, so a glance costs nothing.
  useEffect(() => {
    if (stage !== 'read' || !order.includes('say')) return
    const later = setTimeout(() => prefetchQuestion(book.id, section.id, lang), 4000)
    return () => clearTimeout(later)
  }, [book.id, section.id, lang, stage])
  useEffect(() => { scrollTo({ top: 0 }) }, [stage, section.id])

  const Now: StageComponent = { read: Read, say: Say, see: moments[book.kind], keep: Keep, done: Done }[stage]
  const onDone = () => updateSection(book.id, section.id, { stage: order[Math.min(order.indexOf(stage) + 1, order.length - 1)] })

  return (
    <div className="room" data-kind={book.kind} data-stage={stage}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={stage} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          <Suspense fallback={null}>
            <Now book={book} section={section} lang={lang} onDone={onDone} />
          </Suspense>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
