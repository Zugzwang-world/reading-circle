// The book the reader brought, when it is the last thing they were in: its cloth, its name and the chapter.
import type { OwnBook } from '../../engine/store'
import { routes } from '../../engine/router'
import { chapterInWords, say } from '../../engine/words'
import { play } from '../../ui/sound'
import OwnCover from '../own/OwnCover'

export default function PickUpOwn({ book }: { book: OwnBook }) {
  return (
    <a className="pickup pickup-own" href={`#${routes.own(book.id)}`} onClick={() => play('open')}>
      <OwnCover title={book.title} author="" />
      <span>
        <span className="pickup-where">{say('The book you brought')}</span>
        <span className="pickup-own__title">{book.title}</span>
        <span className="pickup-where">{chapterInWords(book.chapter)}</span>
      </span>
    </a>
  )
}
