// The end of the book: the cloth, woven from what the reader said, and the one line they kept.
import { routes } from '../../engine/router'
import type { OwnBook } from '../../engine/store'
import type { Thought } from '../../engine/types'
import { MyCloth } from '../../thread/own'
import { OWN_KIND, threadId } from './own-books'
import { say } from '../../engine/words'

export default function Woven({ book, thoughts }: { book: OwnBook; thoughts: Thought[] }) {
  const kept = [...thoughts].reverse().find((t) => t.kind === 'keep')
  const chapters = new Set(thoughts.map((t) => t.sectionId)).size
  return (
    <div className="own-step own-woven">
      <figure data-kind={OWN_KIND}>
        <MyCloth book={{ id: threadId(book.id), kind: OWN_KIND }} className="own-woven__cloth" />
        {kept && <figcaption><blockquote lang={kept.lang}>{kept.text}</blockquote></figcaption>}
      </figure>
      <h1>{say('You finished {title}', { title: book.title })}</h1>
      <p className="own-lead">
        {say(thoughts.length === 1 ? 'This cloth is made of 1 knot, in your words.' : chapters === 1 ? 'This cloth is made of {n} knots from 1 chapter, all in your words.' : 'This cloth is made of {n} knots from {chapters} chapters, all in your words.', { n: thoughts.length, chapters })}
      </p>
      <div className="own-actions">
        <a className="kit-button kit-main" href={`#${routes.shelf}`}>{say('Pick the next book')}</a>
        <a className="kit-button kit-ghost" href={`#${routes.thread}`}>{say('See my whole thread')}</a>
      </div>
    </div>
  )
}
