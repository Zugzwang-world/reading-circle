// A circle for someone who has nobody to try it with yet. We wrote these five notes, and every screen that shows them says so.
// Nothing can be added to it, so that those words are never said about somebody else's note.
import { pack, SAMPLE, type OpenedCircle } from '../../engine/circle'
import { routes } from '../../engine/router'
import { SAMPLE_BOOK, sampleWritten as written } from '../../engine/sample-notes'
import { idOf, type Note } from '../../engine/together'
import type { LangCode } from '../../engine/types'
import { say } from '../../engine/words'

export { SAMPLE_BOOK }

/** A name as the page shows it. Those of our sample readers are words, and are translated. A person's own name never is. */
export function nameShown(from: string): string {
  const letter = /^Sample reader ([A-D])$/.exec(from)?.[1]
  return letter ? say('Sample reader {letter}', { letter }) : from
}

const day = Date.UTC(2026, 11, 27) / 86_400_000
const noteOf = (n: (typeof written)[number], from = n.from): Note => ({ bookId: SAMPLE_BOOK, sectionId: n.sectionId, lineId: n.lineId, lang: n.lang, dye: n.dye, words: n.words, from, to: null, day })
/** The five notes in the order the host was given them (engine/prepared.ts counts by it). */
export const sampleNotes = written.map((n) => noteOf(n))
// The readers had one name between them at first. A link made then still opens.
const ours = new Map(written.flatMap((n) => [n.from, 'Sample reader'].map((from) => [idOf(noteOf(n, from)), n.also] as const)))

export const sampleRoute = () => routes.circle(SAMPLE_BOOK, pack({ id: SAMPLE, name: '', books: [] }, { name: '', dye: 'madder' }, sampleNotes))
/** False for a link that calls itself the sample and holds anything we did not write. */
export const isSound = (opened: OpenedCircle) => opened.circle.id !== SAMPLE || opened.notes.every((n) => ours.has(n.id))
/** One of our five notes in another language, for when Sarvam cannot carry it over. */
export const inOurWords = (id: string, lang: LangCode) => ours.get(id)?.[lang]
