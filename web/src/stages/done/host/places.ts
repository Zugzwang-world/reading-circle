// One line of the talk as a screen draws it: the line of the book, and the people whose words stand there, each with a
// thread of their own colour.
import { getSection } from '../../../books'
import type { HostPoint } from '../../../engine/api-types'
import { languageOf } from '../../../engine/languages'
import { numberedLines } from '../../../engine/lines'
import { dyes, languageOfWords, type Dye } from '../../../engine/together'
import type { LangCode } from '../../../engine/types'
import { say } from '../../../engine/words'
import type { Friend } from './material'

/** Undyed cotton is for the reader only when all four dyes are somebody else's. */
export type Colour = Dye | 'cotton'
/** also: the same words in the reader's language, when the phone already has them. */
export type Person = { key: string; name: string; dye: Colour; words: string; lang: LangCode; also?: string; note?: Friend['note']; mine?: boolean }
export type Place = { point: HostPoint; section: string; line: string; lineLang: LangCode; people: Person[]; differ: boolean }

type From = { bookId: string; lang: LangCode; friends: (w: HostPoint) => Friend[]; own: (point: HostPoint) => string | undefined; dye: Colour }

export function placeOf(point: HostPoint, { bookId, lang, friends, own, dye }: From): Place {
  const { book, section } = getSection(bookId, point.sectionId)!
  const original = numberedLines(section).find((l) => l.id === point.lineId)?.text
  const theirs = friends(point)
  // Two friends who gave no name must still be two different people on the screen.
  const nameless = [say('A friend'), say('Another friend'), say('A third friend')]
  let unnamed = 0
  const people: Person[] = theirs.map((f, i) => ({
    key: `${i} ${f.note.words}`, name: f.name || nameless[Math.min(unnamed++, 2)], dye: f.note.dye,
    words: f.note.words, lang: f.note.lang, also: f.note.also, note: f.note,
  }))
  const said = point.whose.includes('reader') ? own(point) : undefined
  if (said) people.push({ key: `you ${said}`, name: say('You'), dye, words: said, lang: languageOfWords(said, lang), mine: true })
  return {
    point, section: section.title,
    line: point.line, lineLang: point.line === original ? book.language : lang,
    people, differ: point.differ && people.length > 1,
  }
}

/** The reader's own colour for one talk: the one they chose, unless a friend at these lines has it too. */
export function readerDye(points: HostPoint[], friends: (p: HostPoint) => Friend[], chosen: Dye): Colour {
  const taken = (list: HostPoint[]) => new Set(list.flatMap((p) => friends(p).map((f) => f.note.dye)))
  const all = taken(points)
  if (!all.has(chosen)) return chosen
  const first = taken(points.slice(0, 1))
  return dyes.find((d) => !all.has(d)) ?? dyes.find((d) => !first.has(d)) ?? 'cotton'
}

export const faceOf = (lang: LangCode) => ({ fontFamily: lang === 'en-IN' ? 'var(--read)' : `'${languageOf(lang).font}', var(--ui)` })

/** Whole sentences, so that the last one can be shown apart. */
export const sentences = (text: string): string[] => text.match(/[^.?!।]+(?:[.?!।]+["”'’]?|$)\s*/g)?.map((s) => s.trim()).filter(Boolean) ?? []
