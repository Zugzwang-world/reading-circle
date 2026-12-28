// The small signs of other people's notes on the reading page: a word that one waits, their knots, and the way back to one passed by.
import { useState } from 'react'
import type { Arrived, Sent } from '../../engine/together'
import { languageOf } from '../../engine/languages'
import { say } from '../../engine/words'
import type { Places } from '../../stages/read/usePlaces'
import { Knot } from '../../thread'
import { Sheet } from '../../ui/parts'
import { nameShown } from './sample'
import './NoteList.css'

export const BELOW_BEAD = 18 // their knot sits just under the reader's own bead, so both can be seen
const TOO_CLOSE = 24 // knots nearer than this cannot each have a finger's room
const dyeOf = (n: Sent) => `var(--${n.dye})`

/** At the top of a section: that something waits, never where. */
export function TheirWait({ notes }: { notes: Arrived[] }) {
  if (!notes.length) return null
  const names = [...new Set(notes.map((n) => nameShown(n.from)).filter(Boolean))]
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

/** One knot for each note already met, and one for each the reader left here for someone. x says where the thread is at a height.
    Knots too close together to be told apart by a finger open a list of what is tied there. */
export function TheirKnots({ notes, sent, places, x, onOpen, onAgain }: { notes: Arrived[]; sent: Sent[]; places: Places; x: (y: number) => number; onOpen: (n: Arrived) => void; onAgain: (n: Sent) => void }) {
  const [among, setAmong] = useState<string | null>(null) // the group whose list is open
  const used = new Map<string, number>()
  const placed = [...notes.map((n) => ({ n, mine: false, tied: !!n.openedAt })), ...sent.map((n) => ({ n, mine: true, tied: true }))].filter(({ n }) => places.lines[n.lineId]).map((k) => {
    const { n } = k
    // A second knot on the same line sits just below the first.
    const before = used.get(n.lineId) ?? 0
    used.set(n.lineId, before + 1)
    return { ...k, key: `${n.id}${k.mine ? ' mine' : ''}`, y: places.lines[n.lineId].first + BELOW_BEAD + before * 17 }
  }).sort((a, b) => a.y - b.y)
  const groups: (typeof placed)[] = []
  for (const k of placed) {
    const last = groups.at(-1)
    if (last && k.y - last.at(-1)!.y < TOO_CLOSE) last.push(k)
    else groups.push([k])
  }
  const openOne = ({ n, mine }: (typeof placed)[number]) => (mine ? onAgain(n) : onOpen(n))
  const together = groups.find((g) => g.length > 1 && g[0].key === among)
  return (
    <>
      <div className="TheirKnots">
        <svg width={places.width} height={places.height} aria-hidden="true">
          {placed.map(({ n, y, key, tied }) => <Knot key={key} x={x(y)} y={y} r={8.5} tied={tied} color={dyeOf(n)} />)}
        </svg>
        {groups.map((g) => {
          const [{ n, y, key, mine }] = g, reach = g.at(-1)!.y - y
          const words = g.length > 1 ? say('{n} notes are tied in here. See them', { n: g.length })
            : mine ? say('The note you left here. Get its link again') : n.from ? say('Open the note from {name}', { name: nameShown(n.from) }) : say('Open the note left for you')
          return <button key={key} type="button" style={{ top: y + reach / 2, width: places.textLeft, height: 48 + reach }} onClick={() => (g.length > 1 ? setAmong(key) : openOne(g[0]))} aria-label={words} />
        })}
      </div>
      <Sheet open={!!together} onClose={() => setAmong(null)} title={say('Tied in here')}>
        <ul className="NoteList">
          {together?.map((k) => (
            <li key={k.key}>
              <svg width="38" height="30" aria-hidden="true"><Knot x={19} y={15} r={9} tied={k.tied} color={dyeOf(k.n)} /></svg>
              <div>
                <p className="NoteList-who"><b>{k.mine ? say('You') : nameShown(k.n.from) || say('Someone')}</b></p>
                {k.tied && <p className="NoteList-words" lang={k.n.lang} style={k.n.lang === 'en-IN' ? undefined : { fontFamily: `'${languageOf(k.n.lang).font}', var(--ui)` }}>{k.n.words}</p>}
              </div>
              <button type="button" onClick={() => { setAmong(null); openOne(k) }}>{k.mine ? say('Get its link') : say('Open it')}</button>
            </li>
          ))}
        </ul>
      </Sheet>
    </>
  )
}

export function Missed({ note, onBack }: { note: Arrived; onBack: () => void }) {
  return (
    <div className="Missed" data-dye={note.dye} role="status">
      <button type="button" onClick={onBack}>
        <svg width="26" height="20" aria-hidden="true"><Knot x={13} y={10} r={8} tied={false} color="var(--cotton)" /></svg>
        <span>{note.from ? say('{name} left you a note a little way back. Go to it', { name: nameShown(note.from) }) : say('There is a note for you a little way back. Go to it')}</span>
      </button>
    </div>
  )
}
