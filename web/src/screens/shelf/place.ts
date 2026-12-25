// Where this reader is in one book: which section comes next, and the exact line they stopped at.
import { numberedLines } from '../../engine/lines'
import type { NumberedLine } from '../../engine/lines'
import type { Book, Section, SectionProgress } from '../../engine/types'

export type Place = {
  started: boolean
  allDone: boolean
  section: Section // the section to open
  line?: NumberedLine // the line they stopped at, when they stopped inside the text
  afterReading: boolean // they read the section and stopped before saying something about it
}

export function placeIn(book: Book, progress: Record<string, SectionProgress> | undefined): Place {
  const started = !!progress && Object.keys(progress).length > 0
  const isDone = (s: Section) => !!progress?.[s.id]?.doneAt || progress?.[s.id]?.stage === 'done'
  // The section touched last wins, unless it is finished. Then it is the first one still open.
  const open = book.sections.filter((s) => progress?.[s.id] && !isDone(s))
  const latest = open.sort((a, b) => progress![b.id].startedAt - progress![a.id].startedAt)[0]
  const section = latest ?? book.sections.find((s) => !isDone(s)) ?? book.sections[0]
  const here = progress?.[section.id]
  const line = here?.lineId ? numberedLines(section).find((l) => l.id === here.lineId) : undefined
  return {
    started,
    allDone: book.sections.every(isDone),
    section,
    line,
    afterReading: !!here && here.stage !== 'read' && !isDone(section),
  }
}

export function startLabel(place: Place): string {
  if (place.allDone) return 'Read it again'
  if (place.line && !place.afterReading && place.line.n > 1) return `Pick up at line ${place.line.n}`
  if (place.afterReading) return 'Pick up where you stopped'
  if (place.started) return `Start section ${place.section.number}`
  return 'Start reading'
}
