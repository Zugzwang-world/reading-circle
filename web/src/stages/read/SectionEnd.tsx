// The end of the section: the thread makes a loop and leads to the one next step.
import type { Book, Section } from '../../engine/types'
import { Button } from '../../ui/kit'

function whatIsLeft(book: Book, section: Section) {
  const after = book.sections.slice(book.sections.findIndex((s) => s.id === section.id) + 1)
  const minutes = after.reduce((sum, s) => sum + s.minutes, 0)
  if (!after.length) return 'This is the last section here.'
  return `${after.length === 1 ? 'One section' : `${after.length} sections`} after this one, about ${minutes} ${minutes === 1 ? 'minute' : 'minutes'} of reading.`
}

export function SectionEnd({ book, section, onDone }: { book: Book; section: Section; onDone: () => void }) {
  return (
    <div className="read-end">
      <div className="read-end-loop" data-loop aria-hidden="true" />
      <Button type="button" className="read-end-next" onClick={onDone}>Say what you remember</Button>
      <p>{whatIsLeft(book, section)}</p>
    </div>
  )
}
