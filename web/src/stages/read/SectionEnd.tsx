// The end of the section: the thread makes a loop and leads to the one next step.
import type { Book, Section } from '../../engine/types'
import { Button } from '../../ui/parts'

function whatIsLeft(book: Book, section: Section) {
  const after = book.sections.slice(book.sections.findIndex((s) => s.id === section.id) + 1)
  const minutes = after.reduce((sum, s) => sum + s.minutes, 0)
  if (!after.length) return 'This is the last section here'
  return `About ${minutes} ${minutes === 1 ? 'minute' : 'minutes'} left in this book`
}

// Scripture is never asked about and marked. There the reader gives their own reading, then meets other people's.
function whatIsNext(book: Book, section: Section) {
  if (book.kind !== 'scripture') return { step: 'Say what you remember', about: 'One question, by voice or by typing' }
  const others = section.moment?.views?.length ?? 0
  return {
    step: 'Say how you read it',
    about: !others ? 'There is no right answer to give' : others === 1 ? 'Then meet another reader' : `Then meet ${others} other readers`,
  }
}

export function SectionEnd({ book, section, onDone }: { book: Book; section: Section; onDone: () => void }) {
  const next = whatIsNext(book, section)
  return (
    <div className="read-end">
      <div className="read-end-loop" data-loop aria-hidden="true" />
      <Button type="button" className="read-end-next" onClick={onDone}>{next.step}</Button>
      <p>{next.about}</p>
      <p>{whatIsLeft(book, section)}</p>
    </div>
  )
}
