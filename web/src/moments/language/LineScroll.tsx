// The section as a long strip of cotton with the book's cloth down its edge. Every line can be picked.
import { useReader } from '../../engine/store'
import { languageOf } from '../../engine/languages'
import { numberedLines } from '../../engine/lines'
import type { Book, Line, Section } from '../../engine/types'
import { Cloth, Knot } from '../../thread'
import { say } from '../../engine/words'

export function LineScroll({ book, section, picked, onPick }: { book: Book; section: Section; picked?: string; onPick: (line: Line, top: number) => void }) {
  const bookmarks = useReader((s) => s.bookmarks)
  const marked = new Set(bookmarks.filter((b) => b.bookId === book.id && b.sectionId === section.id).map((b) => b.lineId))
  return (
    <div className="language-scroll">
      <div className="language-selvedge" aria-hidden><Cloth seed={book.id} kind={book.kind} /></div>
      <ul lang={book.language} style={{ fontFamily: `'${languageOf(book.language).font}', var(--ui)` }} data-picked={picked ? true : undefined}>
        {numberedLines(section).map((line) => (
          <li key={line.id}>
            <button type="button" aria-pressed={picked === line.id} onClick={(e) => onPick(line, e.currentTarget.getBoundingClientRect().top)}>
              {marked.has(line.id) && <svg viewBox="-20 -20 40 40" role="img" aria-label={say('You marked this line')}><Knot x={0} y={0} r={10} /></svg>}
              {line.text}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
