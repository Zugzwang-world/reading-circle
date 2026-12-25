// The sections of a book as knots along its thread: tied where you have been, loose where you have not.
import type { CSSProperties } from 'react'
import type { Book, Section, SectionProgress } from '../../engine/types'
import { languageOf } from '../../engine/languages'
import { drawnIn, say, wordsLang } from '../../engine/words'

type Props = { book: Book; progress?: Record<string, SectionProgress>; hereId?: string; onPick: (section: Section, done: boolean) => void; label?: (section: Section) => string }

export default function SectionKnots({ book, progress, hereId, onPick, label }: Props) {
  const font = book.language === 'en-IN' ? undefined : `'${languageOf(book.language).font}', var(--ui)`
  return (
    <ol className="sectionknots" lang={book.language} style={{ '--count': book.sections.length, fontFamily: font } as CSSProperties}>
      {book.sections.map((s) => {
        const p = progress?.[s.id]
        const done = !!p?.doneAt || p?.stage === 'done'
        const here = s.id === hereId && !done
        return (
          <li key={s.id} data-done={done || undefined} data-here={here || undefined}>
            <button type="button" onClick={() => onPick(s, done)} aria-current={here ? 'step' : undefined}>
              <i aria-hidden="true" />
              <span className="sectionknots-title" lang={label ? wordsLang() : drawnIn(s.title, book.language)}>{label ? label(s) : say(s.title)}</span>
              <span className="sectionknots-minutes">{done ? say('Read') : say('{n} min', { n: s.minutes })}</span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
