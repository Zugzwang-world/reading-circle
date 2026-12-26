// Where this reader is in one book: which section comes next, and the exact line they stopped at.
import { placeInChapter } from '../../books/long/chapters'
import { leftIn, sectionFinished, unfinishedSection } from '../../engine/left-off'
import { numberedLines } from '../../engine/lines'
import type { NumberedLine } from '../../engine/lines'
import type { Book, Section, SectionProgress } from '../../engine/types'
import { go, routes } from '../../engine/router'
import { getReader, updateSection } from '../../engine/store'
import { say } from '../../engine/words'

export type Place = {
  started: boolean
  allDone: boolean
  section: Section // the section to open
  part?: number // which part of its chapter it is, in a book read by chapters
  line?: NumberedLine // the line they stopped at, when they stopped inside the text
  afterReading: boolean // they read the section and stopped before saying something about it
  heard: boolean // the voice read it to them, so they did not read it themselves
}

export function placeIn(book: Book, progress: Record<string, SectionProgress> | undefined): Place {
  const started = !!progress && Object.keys(progress).length > 0
  const isDone = (s: Section) => sectionFinished(progress?.[s.id])
  // The section they left unfinished. With none, it is the first one not yet done.
  const section = unfinishedSection(book, progress, getReader().lastPlace) ?? book.sections.find((s) => !isDone(s)) ?? book.sections[0]
  const here = progress?.[section.id]
  const line = here?.lineId ? numberedLines(section).find((l) => l.id === here.lineId) : undefined
  return {
    started,
    allDone: book.sections.every(isDone),
    section,
    part: placeInChapter(book, section)?.part,
    line,
    afterReading: leftIn(here) === 'after',
    heard: !!here?.heard,
  }
}

/** Open a section. A finished one opens on its first line again, not on its ending. */
export function openSection(book: Book, section: Section, done: boolean) {
  if (done) updateSection(book.id, section.id, { stage: 'read', lineId: undefined })
  go(routes.read(book.id, section.id))
}

export function startLabel(place: Place): string {
  if (place.allDone) return say('Read it again')
  if (place.line && !place.afterReading && place.line.n > 1) return say('Pick up at line {n}', { n: place.line.n })
  if (place.afterReading) return say('Pick up where you stopped')
  const chapter = place.section.chapter
  if (place.started) return chapter ? say('Start chapter {c}, part {p}', { c: chapter.number, p: place.part! }) : say('Start section {n}', { n: place.section.number })
  return say('Start reading')
}
