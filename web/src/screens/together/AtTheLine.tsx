// The small signs of other people's notes on the reading page: a word that one waits, their knots, and the way back to one passed by.
import type { Arrived, Sent } from '../../engine/together'
import { say } from '../../engine/words'
import type { Places } from '../../stages/read/usePlaces'
import { Knot } from '../../thread'

export const BELOW_BEAD = 18 // their knot sits just under the reader's own bead, so both can be seen
const dyeOf = (n: Sent) => `var(--${n.dye})`

/** At the top of a section: that something waits, never where. */
export function TheirWait({ notes }: { notes: Arrived[] }) {
  if (!notes.length) return null
  const names = [...new Set(notes.map((n) => n.from).filter(Boolean))]
  const words = notes.length > 1 ? say('{n} notes for you are tied in here. Each opens when you reach its line.', { n: notes.length })
    : names[0] ? say('A note from {name} is tied in here. It opens when you reach its line.', { name: names[0] })
    : say('A note for you is tied in here. It opens when you reach its line.')
  return (
    <p className="TheirWait">
      <svg width={18 + notes.slice(0, 4).length * 14} height="24" aria-hidden="true">{notes.slice(0, 4).map((n, i) => <Knot key={n.id} x={15 + i * 14} y={12} r={6.5} color={dyeOf(n)} />)}</svg>
      <span>{words}</span>
    </p>
  )
}

/** One knot for each note already met, and one for each the reader left here for someone. x says where the thread is at a height. */
export function TheirKnots({ notes, sent, places, x, onOpen, onAgain }: { notes: Arrived[]; sent: Sent[]; places: Places; x: (y: number) => number; onOpen: (n: Arrived) => void; onAgain: (n: Sent) => void }) {
  const used = new Map<string, number>()
  const placed = [...notes.map((n) => ({ n, mine: false, tied: !!n.openedAt })), ...sent.map((n) => ({ n, mine: true, tied: true }))].filter(({ n }) => places.lines[n.lineId]).map((k) => {
    const { n } = k
    // A second knot on the same line sits just below the first.
    const before = used.get(n.lineId) ?? 0
    used.set(n.lineId, before + 1)
    return { ...k, key: `${n.id}${k.mine ? ' mine' : ''}`, y: places.lines[n.lineId].first + BELOW_BEAD + before * 17 }
  })
  return (
    <div className="TheirKnots">
      <svg width={places.width} height={places.height} aria-hidden="true">
        {placed.map(({ n, y, key, tied }) => <Knot key={key} x={x(y)} y={y} r={8.5} tied={tied} color={dyeOf(n)} />)}
      </svg>
      {placed.map(({ n, y, key, mine }) => (
        <button key={key} type="button" style={{ top: y, width: places.textLeft }} onClick={() => (mine ? onAgain(n) : onOpen(n))} aria-label={mine ? say('The note you left here. Get its link again') : n.from ? say('Open the note from {name}', { name: n.from }) : say('Open the note left for you')} />
      ))}
    </div>
  )
}

export function Missed({ note, onBack }: { note: Arrived; onBack: () => void }) {
  return (
    <div className="Missed" data-dye={note.dye} role="status">
      <button type="button" onClick={onBack}>
        <svg width="26" height="20" aria-hidden="true"><Knot x={13} y={10} r={8} tied={false} color="var(--cotton)" /></svg>
        <span>{note.from ? say('{name} left you a note a little way back. Go to it', { name: note.from }) : say('There is a note for you a little way back. Go to it')}</span>
      </button>
    </div>
  )
}
