// The one way on from a sitting: back to the book they were in, at their line if they stopped inside the text.
import { getBook } from '../../books'
import { leftIn } from '../../engine/left-off'
import { follow, toLine } from '../../engine/notices'
import { go, routes } from '../../engine/router'
import { getReader } from '../../engine/store'
import { say } from '../../engine/words'
import { Button, Icon } from '../../ui/parts'

export default function WayBack() {
  const { lastPlace, progress } = getReader()
  const book = lastPlace && getBook(lastPlace.bookId)
  const leave = () => {
    if (!book) return go(routes.shelf)
    const saved = progress[book.id]?.[lastPlace.sectionId]
    if (leftIn(saved) === 'text') follow(toLine(book.id, lastPlace.sectionId, saved!.lineId))
    else go(routes.book(book.id))
  }
  return (
    <div className="words-foot">
      <Button type="button" tone="main" onClick={leave}>{book ? say('Back to {title}', { title: say(book.title) }) : say('Back to the shelf')}<Icon name="arrow" /></Button>
    </div>
  )
}
