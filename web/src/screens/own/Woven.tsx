// The end of the book: the cloth, woven from what the reader said, and the one line they kept.
import { routes } from '../../engine/router'
import type { OwnBook } from '../../engine/store'
import type { Thought } from '../../engine/types'
import { Cloth } from '../../thread'
import { OWN_KIND } from './own-books'

export default function Woven({ book, thoughts }: { book: OwnBook; thoughts: Thought[] }) {
  const kept = [...thoughts].reverse().find((t) => t.kind === 'keep')
  const chapters = new Set(thoughts.map((t) => t.sectionId)).size
  return (
    <div className="own-step own-woven">
      <figure data-kind={OWN_KIND}>
        <Cloth seed={book.title} kind={OWN_KIND} progress={1} animate className="own-woven__cloth" />
        {kept && <figcaption><blockquote lang={kept.lang}>{kept.text}</blockquote></figcaption>}
      </figure>
      <h1>You finished {book.title}</h1>
      <p className="own-lead">
        This cloth is made of {thoughts.length} {thoughts.length === 1 ? 'knot' : 'knots'} from {chapters} {chapters === 1 ? 'chapter' : 'chapters'}, all in your words.
      </p>
      <div className="own-actions">
        <a className="kit-button kit-main" href={`#${routes.shelf}`}>Pick the next book</a>
        <a className="kit-button kit-ghost" href={`#${routes.thread}`}>See my whole thread</a>
      </div>
    </div>
  )
}
