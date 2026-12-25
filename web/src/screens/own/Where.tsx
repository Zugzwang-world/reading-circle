// After a chapter is told: the reader's last words, and a way to the next chapter or to the end of the book.
import { useState, type FormEvent } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import type { OwnBook } from '../../engine/store'
import { Knot, ThreadPath } from '../../thread'
import { Button } from '../../ui/parts'
import { chapterAfter, tidyChapter } from './own-books'
import { say } from '../../engine/words'

type Props = { book: OwnBook; justTied: boolean; onNext: (chapter: string) => void; onEnd: () => void }

export default function Where({ book, justTied, onNext, onEnd }: Props) {
  const [next, setNext] = useState(() => chapterAfter(book.chapter))
  const still = useReducedMotion()
  const last = book.said[book.said.length - 1]
  const submit = (e: FormEvent) => { e.preventDefault(); if (next.trim()) onNext(tidyChapter(next)) }
  return (
    <div className="own-step">
      {justTied ? (
        <>
          <svg className="own-tied" viewBox="0 0 300 70" aria-hidden>
            <ThreadPath d="M0 34 C70 48 110 40 150 34 C190 28 230 26 300 38" width={5} />
            <motion.g initial={still ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 13, delay: 0.15 }} style={{ originX: '150px', originY: '34px', transformBox: 'view-box' }}>
              <Knot x={150} y={34} r={17} />
            </motion.g>
          </svg>
          <h1>{say('{chapter} is on your thread', { chapter: book.chapter })}</h1>
          <p className="own-lead">{say('Read on in your own copy. When you come back, I’ll start from what you said.')}</p>
        </>
      ) : (
        <>
          <p className="own-lead">{say('Last time you said')}</p>
          <blockquote className="own-last">{last?.text}</blockquote>
          <p className="own-lead">{say('That was {chapter}. Have you read on since then?', { chapter: last?.chapter ?? book.chapter })}</p>
        </>
      )}
      <form className="own-form own-next" onSubmit={submit}>
        <label>{say('Where you are next')}
          <input value={next} onChange={(e) => setNext(e.target.value)} maxLength={60} placeholder={say('The next chapter’s number or name')} autoComplete="off" />
        </label>
        <div className="own-actions">
          <Button type="submit" disabled={!next.trim()}>{say('Next chapter')}</Button>
          <Button type="button" tone="ghost" onClick={onEnd}>{say('I’ve finished the book')}</Button>
        </div>
      </form>
    </div>
  )
}
