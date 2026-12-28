// The section as a long strip of cotton with the book's cloth down its edge. Every line can be picked.
import { useReader } from '../../engine/store'
import { languageOf } from '../../engine/languages'
import type { Book, LangCode, Line, Section } from '../../engine/types'
import { Meaning } from '../../stages/say/ProofLines'
import { useLines } from '../../stages/say/useLines'
import { Cloth, Knot } from '../../thread'
import { say } from '../../engine/words'

// opens: the lines that open even now, while Sarvam cannot be asked.
export function LineScroll({ book, section, lang, picked, opens, onPick }: { book: Book; section: Section; lang: LangCode; picked?: string; opens: Set<string>; onPick: (line: Line, top: number) => void }) {
  const lines = useLines(book, section, lang) // each with its meaning, once it comes, for a reader of another language
  const bookmarks = useReader((s) => s.bookmarks)
  const marked = new Set(bookmarks.filter((b) => b.bookId === book.id && b.sectionId === section.id).map((b) => b.lineId))
  return (
    <div className="language-scroll">
      <div className="language-selvedge" aria-hidden><Cloth seed={book.id} kind={book.kind} /></div>
      <ul lang={book.language} style={{ fontFamily: `'${languageOf(book.language).font}', var(--ui)` }} data-picked={picked ? true : undefined}>
        {lines.map((line) => (
          <li key={line.id}>
            <button type="button" data-line={line.id} aria-pressed={picked === line.id} data-opens={opens.has(line.id) || undefined} onClick={(e) => onPick(line, e.currentTarget.getBoundingClientRect().top)}>
              {marked.has(line.id) && <svg viewBox="-20 -20 40 40" role="img" aria-label={say('You marked this line')}><Knot x={0} y={0} r={10} /></svg>}
              {!marked.has(line.id) && opens.has(line.id) && <svg viewBox="-20 -20 40 40" role="img" aria-label={say('This line opens')}><Knot x={-3} y={0} r={11} tied={false} color="var(--turmeric-deep)" /></svg>}
              {line.text}
              <Meaning of={line} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
