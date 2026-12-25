// One cloth-bound book hanging from the thread: boards, spine, page edges, and a loop of thread through the top.
import type { CSSProperties } from 'react'
import type { Book } from '../../engine/types'
import { say } from '../../engine/words'
import BookCover from './BookCover'

export default function HangingBook({ book, finished, knots }: { book: Book; finished: boolean; knots?: number }) {
  // A longer read is a thicker book.
  const minutes = book.sections.reduce((sum, s) => sum + s.minutes, 0)
  const thick = Math.round(Math.min(46, 24 + minutes * 0.8))
  return (
    <span className="hangbook" style={{ '--thick': `${thick}px` } as CSSProperties}>
      <svg className="hangbook-loop" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
        <path d="M50,0 L20,40 M50,0 L80,40" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="hangbook-knot" />
      <span className="hangbook-body">
        <span className="hangbook-back" />
        <span className="hangbook-spine"><span>{say(book.title)}</span></span>
        <span className="hangbook-edge" />
        <span className="hangbook-page" />
        <span className="hangbook-front">
          <BookCover book={book} finished={finished} />
          <span className="hangbook-dim" />
        </span>
        {!finished && knots !== undefined && (
          // A book you have opened keeps your thread in it, with one knot for each section you finished.
          <span className="hangbook-mark">{Array.from({ length: Math.min(knots, 5) }, (_, i) => <i key={i} />)}</span>
        )}
      </span>
    </span>
  )
}
