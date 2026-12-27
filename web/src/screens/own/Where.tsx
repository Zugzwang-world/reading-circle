// After a chapter is told: what they said, and a way to the next chapter or to the end of the book. Just after an
// answer it stands beside something they said about another chapter. Coming back, it is the story so far.
import { useState, type FormEvent } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import type { OwnBook } from '../../engine/store'
import type { Thought } from '../../engine/types'
import { Knot, ThreadPath } from '../../thread'
import { Button } from '../../ui/parts'
import { pairFor } from './beside'
import { chapterAfter, tidyChapter } from './own-books'
import Quote from './Quote'
import SoFar from './SoFar'
import { chapterInWords, say } from '../../engine/words'

type Props = { book: OwnBook; thoughts: Thought[]; justTied: boolean; onNext: (chapter: string) => void; onEnd: () => void }

export default function Where({ book, thoughts, justTied, onNext, onEnd }: Props) {
  const [next, setNext] = useState(() => chapterInWords(chapterAfter(book.chapter)))
  const still = useReducedMotion()
  const last = book.said[book.said.length - 1]
  const submit = (e: FormEvent) => { e.preventDefault(); if (next.trim()) onNext(tidyChapter(next)) }
  const pair = justTied ? pairFor(thoughts, book.chapter) : undefined
  const tied = say('{chapter} is on your thread', { chapter: book.chapter })
  const readOn = say('Read on in your own copy. When you come back, I’ll start from what you said.')
  return (
    <div className="own-step">
      {pair ? (
        // The pair takes the room of the big knot, so the way on stays on a phone's first screen.
        <>
          <h1 className="own-named" data-long={book.chapter.length > 24 || undefined}>{tied}</h1>
          <Quote label={say('Your answer')} text={pair.mine.text} lang={pair.mine.lang} />
          <Quote label={say('Beside it, what you said in {chapter}', { chapter: pair.other.sectionId })} text={pair.other.text} lang={pair.other.lang} />
        </>
      ) : justTied ? (
        <>
          <svg className="own-tied" viewBox="0 0 300 70" aria-hidden>
            <ThreadPath d="M0 34 C70 48 110 40 150 34 C190 28 230 26 300 38" width={5} />
            <motion.g initial={still ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 13, delay: 0.15 }} style={{ originX: '150px', originY: '34px', transformBox: 'view-box' }}>
              <Knot x={150} y={34} r={17} />
            </motion.g>
          </svg>
          <h1>{tied}</h1>
          <p className="own-lead">{readOn}</p>
        </>
      ) : (
        <>
          <SoFar book={book} thoughts={thoughts} />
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
      {pair && <p className="own-lead">{readOn}</p>}
    </div>
  )
}
