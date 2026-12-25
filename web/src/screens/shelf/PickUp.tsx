// What a returning reader sees first: the book they were in, and the exact line they stopped at.
import type { Book } from '../../engine/types'
import { languageOf } from '../../engine/languages'
import { numberedLines } from '../../engine/lines'
import type { Place } from './place'

export default function PickUp({ book, place, onPickUp }: { book: Book; place: Place; onPickUp: () => void }) {
  const { section, line, afterReading, started } = place
  const where = afterReading
    ? <>You read “{section.title}” in <b>{book.title}</b>. Next, say what you made of it.</>
    : line
      ? <>You stopped at line {line.n} of <b>{book.title}</b></>
      : <>{started ? 'Next' : 'First'} in <b>{book.title}</b>: “{section.title}”</>
  const text = (line ?? numberedLines(section)[0])?.text
  const font = book.language === 'en-IN' ? undefined : `'${languageOf(book.language).font}', var(--read)`
  return (
    <button type="button" className="pickup" onClick={onPickUp}>
      <span className="pickup-where">{where}</span>
      <span className="pickup-line" lang={book.language} style={{ fontFamily: font }} data-long={(text?.length ?? 0) > 110 || undefined}>{text}</span>
    </button>
  )
}
