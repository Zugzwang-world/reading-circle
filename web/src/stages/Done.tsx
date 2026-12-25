// The end of a section: what they said is tied into the thread, a band of the book's cloth is woven,
// and the next section opens. The last section finishes the whole cloth.
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { StageProps } from '../engine/stage-types'
import { finishBook, getReader, now, updateSection, useReader } from '../engine/store'
import { nextSection } from '../books'
import { play } from '../ui/sound'
import { Cloth } from '../thread'
import SaidThread from './done/SaidThread'
import NextUp from './done/NextUp'
import Finished from './done/Finished'
import { saidIn } from './done/words'
import './Done.css'

export default function Done({ book, section, lang }: StageProps) {
  const still = useReducedMotion()
  const progress = useReader((s) => s.progress[book.id])
  const thoughts = useReader((s) => s.thoughts)
  const next = nextSection(book, section.id)
  const cloth = useRef<HTMLElement>(null)
  const said = useMemo(
    () => saidIn(thoughts, progress?.[section.id]?.answers ?? [], lang, book.id, section.id).slice(-4),
    [thoughts, progress, section.id, book.id, lang],
  )
  const doneNow = book.sections.filter((s) => s.id === section.id || progress?.[s.id]?.doneAt).length

  useEffect(() => {
    const before = getReader().progress[book.id]?.[section.id]
    if (!before?.doneAt) updateSection(book.id, section.id, { stage: 'done', doneAt: now() })
    if (!next) finishBook(book.id)
  }, [book.id, section.id])

  // The thread is pulled through first, then the band is woven, then the way on appears.
  const pullTime = still ? 0 : 500 + said.length * 380
  const [step, setStep] = useState<'pull' | 'weave' | 'on'>(still ? 'on' : 'pull')
  useEffect(() => {
    if (still) return
    const weave = setTimeout(() => { setStep('weave'); play('weave') }, pullTime)
    const on = setTimeout(() => setStep('on'), pullTime + 900)
    return () => { clearTimeout(weave); clearTimeout(on) }
  }, [])

  if (!next) return <Finished book={book} section={section} said={said} woven={step !== 'pull'} open={step === 'on'} />

  const bands = book.sections.length
  return (
    <main className="done">
      <div className="done-said">
        <h1 className="done-title">{section.title}, tied off</h1>
        <SaidThread said={said} into={cloth} />
        {said.length === 0 && <p className="done-none">You read this one without saying anything, and that is fine. The band is plain.</p>}
      </div>
      <figure className="done-cloth" ref={cloth} data-woven={step !== 'pull' || undefined}>
        <Cloth seed={book.id} kind={book.kind} progress={(step === 'pull' ? doneNow - 1 : doneNow) / bands} animate className="done-weave" />
        <figcaption>{doneNow} of {bands} bands woven for {book.title}</figcaption>
      </figure>
      <AnimatePresence>
        {step === 'on' && (
          <motion.div className="done-on" initial={still ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}>
            <NextUp book={book} next={next} />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
