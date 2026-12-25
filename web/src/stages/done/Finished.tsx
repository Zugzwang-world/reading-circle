// The last page of a book. The whole cloth is there, large, with the lines they kept sewn into it.
import { useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { say, sayWith } from '../../engine/words'
import type { Book, Section } from '../../engine/types'
import { languageOf } from '../../engine/languages'
import { getReader, useReader } from '../../engine/store'
import { knotsOf } from '../../screens/mythread/knots'
import { Cloth } from '../../thread'
import { Button, Icon } from '../../ui/parts'
import NextBooks from './NextBooks'
import SaidThread from './SaidThread'
import BookTalk from './BookTalk'
import { savePicture } from './picture'
import { keptIn } from './words'
import type { Said } from './words'

export default function Finished({ book, section, said, woven, open }: { book: Book; section: Section; said: Said[]; woven: boolean; open: boolean }) {
  const still = useReducedMotion()
  const thoughts = useReader((s) => s.thoughts)
  const progress = useReader((s) => s.progress)
  const cloth = useRef<HTMLDivElement>(null)
  const [saving, setSaving] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle')
  // The cloth and the words above it stay as they were woven, so the page holds still while they talk the book over.
  const [kept] = useState(() => keptIn({ thoughts }, book.id))
  const [first] = useState(said)
  const lang = useReader((s) => s.lang)
  const [talked, setTalked] = useState(false)
  const next = useRef<HTMLDivElement>(null)
  // Counted the same way as on their thread: every answer and every thought, once each.
  const knots = useMemo(() => knotsOf(getReader()).filter((k) => k.type === 'said' && k.bookId === book.id).length, [thoughts, progress, book.id])

  const save = async () => {
    setSaving('saving')
    try {
      const done = await savePicture({ cloth: cloth.current, book, kept: kept.at(-1) })
      setSaving(done ? 'saved' : 'idle')
    } catch { setSaving('failed') }
  }

  return (
    <main className="finished">
      <header className="finished-head">
        <h1 className="finished-title">{sayWith('You finished {title}', { title: <span lang={book.language}>{book.title}</span> })}</h1>
        <SaidThread said={first} />
      </header>
      <motion.div className="finished-loom" initial={still ? false : { opacity: 0.35 }} animate={{ opacity: woven ? 1 : 0.35 }} transition={{ duration: 0.4 }}>
        <div className="finished-cloth" ref={cloth}>
          <Cloth seed={`${book.id}-woven`} kind={book.kind} progress={woven ? 1 : (book.sections.length - 1) / book.sections.length} animate className="finished-weave" />
          <div className="finished-patches">
            {kept.map((t, i) => (
              <motion.p
                key={t.id}
                className="finished-patch"
                lang={t.lang}
                style={t.lang === 'en-IN' ? undefined : { fontFamily: `'${languageOf(t.lang).font}', var(--ui)` }}
                initial={still ? false : { opacity: 0, scale: 1.06 }}
                animate={woven ? { opacity: 1, scale: 1 } : {}}
                transition={{ delay: 0.7 + i * 0.22, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                {t.text}
              </motion.p>
            ))}
          </div>
        </div>
      </motion.div>
      <motion.div className="finished-mine" initial={still ? false : { opacity: 0 }} animate={{ opacity: open ? 1 : 0 }} transition={{ duration: 0.5 }}>
        <p>{clothLine(book.sections.length, knots)}</p>
        <Button tone="quiet" onClick={save} disabled={saving === 'saving'}><Icon name="share" /> {say({ idle: 'Save it as a picture', saving: 'Drawing it', saved: 'Saved', failed: 'It did not save. Try again' }[saving])}</Button>
      </motion.div>
      <BookTalk key={lang} book={book} section={section} lang={lang} show={open} onOver={() => setTalked(true)} onSkip={() => next.current?.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' })} />
      {/* After the talk the next book is looked for again, because what they just said is a better reason. */}
      <div ref={next}><NextBooks key={talked ? 'talked' : 'finished'} finished={book} from={section} show={open} /></div>
    </main>
  )
}

// Whole sentences, one for each case, because other languages do not build a plural the way English does.
const clothLine = (sections: number, knots: number) =>
  knots === 0 ? say(sections === 1 ? 'This cloth is yours: one band, for the one section you read.' : 'This cloth is yours: {n} bands, one for each section you read.', { n: sections })
    : say(knots === 1 ? 'This cloth is yours. Bands: {n}. It is tied with one thing you said.' : 'This cloth is yours. Bands: {n}. Things you said, tied into it: {knots}.', { n: sections, knots })
