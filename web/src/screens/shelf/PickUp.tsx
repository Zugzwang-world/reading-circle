// What a returning reader sees first: the book they were in, and the exact line they stopped at.
import type { Book } from '../../engine/types'
import { languageOf } from '../../engine/languages'
import { numberedLines } from '../../engine/lines'
import type { Place } from './place'
import { say, sayWith } from '../../engine/words'

export default function PickUp({ book, place, onPickUp }: { book: Book; place: Place; onPickUp: () => void }) {
  const { section, line, afterReading, heard, started } = place
  const where = afterReading
    ? sayWith(heard ? 'You heard “{section}” in {book}. Next, say what you made of it.' : 'You read “{section}” in {book}. Next, say what you made of it.', { section: say(section.title), book: <b>{say(book.title)}</b> })
    : line
      ? sayWith('You stopped at line {n} of {book}', { n: line.n, book: <b>{say(book.title)}</b> })
      : sayWith(started ? 'Next in {book}: “{section}”' : 'First in {book}: “{section}”', { section: say(section.title), book: <b>{say(book.title)}</b> })
  const text = (line ?? numberedLines(section)[0])?.text
  const font = book.language === 'en-IN' ? undefined : `'${languageOf(book.language).font}', var(--read)`
  return (
    <button type="button" className="pickup" onClick={onPickUp}>
      <span className="pickup-where">{where}</span>
      <span className="pickup-line" lang={book.language} style={{ fontFamily: font }} data-long={(text?.length ?? 0) > 110 || undefined}>{text}</span>
    </button>
  )
}
