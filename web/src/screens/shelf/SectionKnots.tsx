// The sections of a book as knots along its thread: tied where you have been, loose where you have not.
import type { CSSProperties } from 'react'
import type { Book, SectionProgress } from '../../engine/types'
import { go, routes } from '../../engine/router'

type Props = { book: Book; progress?: Record<string, SectionProgress>; hereId?: string }

export default function SectionKnots({ book, progress, hereId }: Props) {
  return (
    <ol className="sectionknots" style={{ '--count': book.sections.length } as CSSProperties}>
      {book.sections.map((s) => {
        const p = progress?.[s.id]
        const done = !!p?.doneAt || p?.stage === 'done'
        const here = s.id === hereId && !done
        return (
          <li key={s.id} data-done={done || undefined} data-here={here || undefined}>
            <button type="button" onClick={() => go(routes.read(book.id, s.id))} aria-current={here ? 'step' : undefined}>
              <i aria-hidden="true" />
              <span className="sectionknots-title">{s.title}</span>
              <span className="sectionknots-minutes">{done ? 'Read' : `${s.minutes} min`}</span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
