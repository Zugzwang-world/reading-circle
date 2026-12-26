// Said on the shelf while Sarvam cannot answer, so that nobody finds out by tapping something that does not work.
import { useEffect, useState } from 'react'
import { api } from '../../engine/api'
import type { Book } from '../../engine/types'
import { say } from '../../engine/words'
import { Bead } from '../../thread'
import './Asleep.css'

export function useAsleep(): boolean {
  const [asleep, setAsleep] = useState(false)
  useEffect(() => {
    let here = true
    api.awake().then(({ awake }) => { if (here) setAsleep(!awake) }, () => {}) // no word from the server is no reason to alarm anyone
    return () => { here = false }
  }, [])
  return asleep
}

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
          ? 'Every book opens, to its last page. Sarvam cannot answer just now, so its voice, its translations and its checks will come later. Good to begin with today:'
          : 'Your page is here as you left it. Sarvam cannot answer just now, so its voice, its translations and its checks will come later.')}</span>
      </p>
      {fullest.length > 0 && (
        <div className="asleep-books">
          {fullest.map((b) => <button key={b.id} type="button" onClick={() => onChoose?.(b.at)}>{say(b.does)}</button>)}
        </div>
      )}
    </div>
  )
}
