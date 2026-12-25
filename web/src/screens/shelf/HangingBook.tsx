// One cloth-bound book hanging from the thread: boards, spine, page edges, and a loop of thread through the top.
import { memo } from 'react'
import type { CSSProperties } from 'react'
import type { Book, LangCode } from '../../engine/types'
import BookCover from './BookCover'

// Kept as it is while the line moves: only its place changes, and that is not React's work.
// It is drawn again when its words change, which is why the title and their language are handed in.
type Props = { book: Book; finished: boolean; knots?: number; title: string; lang: LangCode }

export default memo(function HangingBook({ book, finished, knots, title }: Props) {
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
        <span className="hangbook-spine"><span>{title}</span></span>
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
})
