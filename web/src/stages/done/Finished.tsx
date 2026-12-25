// The last page of a book. The whole cloth is there, large, with the lines they kept sewn into it.
import { useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import type { Book, Section } from '../../engine/types'
import { languageOf } from '../../engine/languages'
import { getReader, useReader } from '../../engine/store'
import { knotsOf } from '../../screens/mythread/knots'
import { Cloth } from '../../thread'
import { Button, Icon } from '../../ui/parts'
import NextBooks from './NextBooks'
import SaidThread from './SaidThread'
import { savePicture } from './picture'
import { keptIn } from './words'
import type { Said } from './words'

export default function Finished({ book, section, said, woven, open }: { book: Book; section: Section; said: Said[]; woven: boolean; open: boolean }) {
  const still = useReducedMotion()
  const thoughts = useReader((s) => s.thoughts)
  const progress = useReader((s) => s.progress)
  const cloth = useRef<HTMLDivElement>(null)
  const [saving, setSaving] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle')
  const kept = keptIn({ thoughts }, book.id)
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
        <h1 className="finished-title">You finished <span lang={book.language}>{book.title}</span></h1>
        <SaidThread said={said} />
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
        <Button tone="quiet" onClick={save} disabled={saving === 'saving'}><Icon name="share" /> {{ idle: 'Save it as a picture', saving: 'Drawing it', saved: 'Saved', failed: 'It did not save. Try again' }[saving]}</Button>
      </motion.div>
      <NextBooks finished={book} from={section} show={open} />
    </main>
  )
}

const clothLine = (sections: number, knots: number) => {
  const bands = `This cloth is yours: ${sections} band${sections === 1 ? '' : 's'}`
  return knots ? `${bands}, tied with ${knots} thing${knots === 1 ? '' : 's'} you said.` : `${bands}, one for each section you read.`
}
