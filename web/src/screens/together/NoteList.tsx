// The notes in one book, one row each. A note whose line has not been read yet says whose it is and which section it waits in, and no more:
// that holds for a reader passing it on to someone else, too.
import { hasPassed, whereIs, type Dye } from '../../engine/together'
import type { SharedNote } from '../../engine/circle'
import { languageOf } from '../../engine/languages'
import type { SectionProgress } from '../../engine/types'
import { say } from '../../engine/words'
import { Knot } from '../../thread'
import { nameShown } from './sample'
import './NoteList.css'

export type Standing = 'mine' | 'opened' | 'ready' | 'shut'
export function standing(note: SharedNote, progress: Record<string, SectionProgress> | undefined): Standing {
  if (note.mine) return 'mine'
  if ('openedAt' in note && note.openedAt) return 'opened'
  return hasPassed(note, progress) ? 'ready' : 'shut'
}
export const inItsPlace = (note: SharedNote) => {
  const { section } = whereIs(note)
  return section.chapter ? say('chapter {c}', { c: section.chapter.number }) : say('section {n}', { n: section.number })
}

type Props = { notes: SharedNote[]; progress: Record<string, SectionProgress> | undefined; onVisit?: (n: SharedNote) => void }
export function NoteList({ notes, progress, onVisit }: Props) {
  return (
    <ul className="NoteList">
      {notes.map((n) => {
        const how = standing(n, progress)
        const open = how === 'mine' || how === 'opened'
        const who = n.mine ? say('You') : nameShown(n.from) || say('Someone')
        return (
          <li key={`${n.id} ${n.mine}`} data-how={how}>
            <svg width="38" height="30" aria-hidden="true"><Knot x={19} y={15} r={9} tied={open} color={`var(--${n.dye satisfies Dye})`} /></svg>
            <div>
              <p className="NoteList-who"><b>{who}</b>, {inItsPlace(n)}</p>
              {open
                ? <p className="NoteList-words" lang={n.lang} style={n.lang === 'en-IN' ? undefined : { fontFamily: `'${languageOf(n.lang).font}', var(--ui)` }}>{n.words}</p>
                : <p>{how === 'ready' ? say('You have read its line, so it is ready for you.') : say('Folded shut until you reach its line.')}</p>}
            </div>
            {onVisit && (how === 'ready' || how === 'opened') && <button type="button" onClick={() => onVisit(n)} aria-label={how === 'ready' ? say('Open the note from {name}', { name: who }) : say('Go to the note from {name}', { name: who })}>{how === 'ready' ? say('Open it') : say('Go to it')}</button>}
          </li>
        )
      })}
    </ul>
  )
}
