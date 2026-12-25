// The end of the section: the thread makes a loop and leads to the one next step.
import type { Book, Section } from '../../engine/types'
import { Button } from '../../ui/parts'
import { say } from '../../engine/words'

function whatIsLeft(book: Book, section: Section) {
  const after = book.sections.slice(book.sections.findIndex((s) => s.id === section.id) + 1)
  if (!after.length) return say('This is the last section here')
  // In a whole book the hours left would only weigh on a reader, so it speaks of the chapter.
  const rest = section.chapter ? after.filter((s) => s.chapter?.number === section.chapter!.number) : after
  if (!rest.length) return say('This is the end of chapter {c}', { c: section.chapter!.number })
  const minutes = rest.reduce((sum, s) => sum + s.minutes, 0)
  if (section.chapter) return say(minutes === 1 ? 'About {n} minute left in this chapter' : 'About {n} minutes left in this chapter', { n: minutes })
  if (book.part) return say(minutes === 1 ? 'About {n} minute left of what is here' : 'About {n} minutes left of what is here', { n: minutes })
  return say(minutes === 1 ? 'About {n} minute left in this book' : 'About {n} minutes left in this book', { n: minutes })
}

// Scripture is never asked about and marked. There the reader gives their own reading, then meets other people's.
export function whatIsNext(book: Book, section: Section) {
  if (book.kind !== 'scripture') return { step: say('Say what you remember'), about: say('One question, by voice or by typing') }
  const others = section.moment?.views?.length ?? 0
  return {
    step: say('Say how you read it'),
    about: say(!others ? 'There is no right answer to give' : others === 1 ? 'Then meet another reader' : 'Then meet {n} other readers', { n: others }),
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
