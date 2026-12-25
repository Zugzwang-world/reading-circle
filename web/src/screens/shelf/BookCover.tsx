// The front of a cloth-bound book: the textile, and a cotton label sewn on with running stitch.
// A finished book wears a band of the cloth its reader wove.
// Everything is sized from the cover's own width, so the same cover works at any size.
import type { Book } from '../../engine/types'
import { Cloth } from '../../thread'
import { MyCloth } from '../../thread/own'
import './BookCover.css'
import { say } from '../../engine/words'

// Long titles get smaller letters, by the longest word as well as by the whole length.
function titleSize(title: string) {
  const longest = Math.max(...title.split(/[\s-]+/).map((w) => w.length))
  const byLength = title.length <= 8 ? 19 : title.length <= 16 ? 14.5 : title.length <= 26 ? 11.8 : title.length <= 36 ? 9.8 : 8.6
  return Math.min(byLength, 118 / longest)
}

export default function BookCover({ book, finished }: { book: Book; finished?: boolean }) {
  return (
    <div className="bookcover" data-kind={book.kind}>
      <Cloth seed={book.id} kind={book.kind} className="bookcover-cloth" />
      {finished && <MyCloth book={book} className="bookcover-woven" />}
      <div className="bookcover-label">
        <span className="bookcover-title" style={{ fontSize: `${titleSize(say(book.title))}cqw` }}>{say(book.title)}</span>
        <span className="bookcover-author">{say(book.author)}</span>
        {finished && <span className="bookcover-finished">{say(book.part ? 'You read what is here' : 'You finished this')}</span>}
      </div>
      <span className="bookcover-hinge" />
    </div>
  )
}
