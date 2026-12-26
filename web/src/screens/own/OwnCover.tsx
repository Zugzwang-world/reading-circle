// The cover of a book the app does not hold: a cloth of its own, patterned from the title, with a cotton label.
import { say } from '../../engine/words'
import { Cloth } from '../../thread'
import { OWN_KIND } from './own-books'
import './OwnCover.css'

export default function OwnCover({ title, author, progress, animate }: { title: string; author: string; progress?: number; animate?: boolean }) {
  const longest = Math.max(1, ...title.split(/[\s-]+/).map((w) => w.length))
  // Small enough for the longest word to fit, but never so small it cannot be read: a longer word than that breaks.
  const size = Math.max(5.5, Math.min(title.length <= 14 ? 15 : title.length <= 30 ? 11.5 : 8.8, 104 / longest))
  return (
    <div className="own-cover" data-kind={OWN_KIND}>
      <Cloth seed={title.trim() || 'your book'} kind={OWN_KIND} progress={progress} animate={animate} className="own-cover__cloth" />
      <div className="own-cover__label">
        <span className="own-cover__title" style={{ fontSize: `${size}cqw` }}>{title.trim() || say('Your book')}</span>
        {author.trim() && <span className="own-cover__author">{author}</span>}
      </div>
    </div>
  )
}
