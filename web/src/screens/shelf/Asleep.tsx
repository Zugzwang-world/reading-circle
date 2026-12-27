// Said on the shelf while Sarvam cannot answer, so that nobody finds out by tapping something that does not work.
import type { Book } from '../../engine/types'
import { say } from '../../engine/words'
import { Bead } from '../../thread'
import './Asleep.css'

// Two that lose the least: a picture to run by hand, and a drawing that walks.
const FULLEST = [
  { id: 'leaf', does: 'Run a leaf by hand' },
  { id: 'tiger-brahman', does: 'Draw a tiger that walks' },
]

/** With books, for a first visit: what works, and where to begin. Without, for someone in the middle of a book: one line. */
export default function Asleep({ books, onChoose }: { books?: Book[]; onChoose?: (at: number) => void }) {
  const fullest = FULLEST.map((b) => ({ ...b, at: books?.findIndex((x) => x.id === b.id) ?? -1 })).filter((b) => b.at >= 0)
  return (
    <div className="asleep" role="status">
      <p>
        <Bead state="idle" size={16} />
        <span>{say(fullest.length
          ? 'Every book opens, to its last page. Only Sarvam cannot answer just now. Good to begin with today:'
          : 'Sarvam cannot answer just now, but you can read on.')}</span>
      </p>
      {fullest.length > 0 && (
        <div className="asleep-books">
          {fullest.map((b) => <button key={b.id} type="button" onClick={() => onChoose?.(b.at)}>{say(b.does)}</button>)}
        </div>
      )}
    </div>
  )
}
