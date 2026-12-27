// On a wide screen the right margin holds the reader's notes, each beside its line.
import type { Thought } from '../../engine/types'
import type { Places } from './usePlaces'
import { say } from '../../engine/words'

export function MarginNotes({ notes, places, words, canHear, onOpen }: { notes: Thought[]; places: Places; words: boolean; canHear: boolean; onOpen: (lineId: string) => void }) {
  const inOrder = notes
    .filter((n) => n.lineId && places.lines[n.lineId])
    .sort((a, b) => places.lines[a.lineId!].top - places.lines[b.lineId!].top || a.at - b.at)
  // Two notes on nearby lines would sit on top of each other, so a later one moves down past the one before it.
  let free = 0
  const firstLine = Math.min(...Object.values(places.lines).map((l) => l.top))
  return (
    <aside className="read-margin" aria-label={say('Your notes on this section')} style={{ left: places.textRight }}>
      {!inOrder.length && <p className="read-margin-empty" style={{ top: firstLine }}>{canHear ? say('Tap a line to hear it, mark it, or write a note that stays here beside it.') : say('Tap a line to mark it, or write a note that stays here beside it.')}{words && ` ${say('Tap a word to ask what it means.')}`}</p>}
      {inOrder.map((n) => {
        const top = Math.max(places.lines[n.lineId!].top, free)
        free = top + Math.ceil(n.text.length / 26) * 23 + 34
        return <button type="button" key={n.id} className="read-margin-note" lang={n.lang} style={{ top }} onClick={() => onOpen(n.lineId!)}>{n.text}</button>
      })}
    </aside>
  )
}
