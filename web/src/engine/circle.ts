// A reading circle: people who read the same book, each at their own pace, and leave each other notes in it.
// There is no server and no account. One link carries every note of the circle in one book. Whoever opens it keeps them,
// adds their own, and passes a new link on, so the notes gather as the link goes round. What is shut stays shut on the way:
// a reader can carry a note to someone else without being shown it.
import { getBook } from '../books'
import { fromAddress, lengthen, shorten, toAddress } from './letters'
import { change, checked, cleanName, dyeAt, dyes, getTogether, newest, type Arrived, type Circle, type Dye, type Kept, type Note, type Sent } from './together'
import type { LangCode } from './types'

export const MOST_NOTES = 24 // in one link
export const LONGEST = 6000 // letters in a link: chat apps do not always make a very long one something to tap
export const SAMPLE = 'sample' // the circle made up to show how it works. It says so wherever it is shown

export type SharedNote = (Arrived | Sent) & { mine: boolean }

/** Every note this circle has in one book, as far as this device knows. The oldest comes first. */
export function notesOf(kept: Kept, circle: string, bookId: string): SharedNote[] {
  const ours = (n: Arrived | Sent) => n.circle === circle && n.bookId === bookId
  return [...kept.arrived.filter(ours).map((n) => ({ ...n, mine: false })), ...kept.sent.filter(ours).map((n) => ({ ...n, mine: true }))].sort((a, b) => a.day - b.day || a.at - b.at)
}
export const circlesIn = (kept: Kept, bookId: string) => kept.circles.filter((c) => c.books.includes(bookId))

// ---- the link ----

// "hi-IN" is written "hi": every language here is one of India.
const short = (lang: LangCode) => lang.slice(0, 2)
// The eighth element is the seal of a note that can be heard in its writer's voice. Older versions read seven and stop.
const packNote = (n: Note) => [n.sectionId, n.lineId, n.from, short(n.lang), n.words, n.day, dyes.indexOf(n.dye), ...(n.voice ? [n.voice] : [])]
const unsealed = <N extends Note>({ voice: _, ...note }: N) => note
export const pack = (circle: Circle, by: { name: string; dye: Dye }, notes: Note[]) =>
  toAddress(shorten(JSON.stringify([2, circle.id, circle.name, by.name, dyes.indexOf(by.dye), notes.map(packNote)])))

export type Bundle = { link: string; going: SharedNote[]; staying: SharedNote[] }
/** The link that carries this circle's notes in one book. The reader's own go first, then the newest; what does not fit is said, never dropped quietly. */
export function linkOf(kept: Kept, circle: Circle, bookId: string): Bundle {
  const all = notesOf(kept, circle.id, bookId)
  let going: SharedNote[] = []
  for (const note of [...all].reverse().sort((a, b) => Number(b.mine) - Number(a.mine))) {
    const more = [...going, note]
    // A note's place is decided without its seal, so that a voice never takes the place of somebody's words.
    if (more.length <= MOST_NOTES && pack(circle, kept, more.map(unsealed)).length <= LONGEST) going = more
  }
  going = all.filter((n) => going.includes(n))
  // Where the seals make the link too long, the oldest notes travel without theirs.
  const travels: Note[] = [...going]
  for (let i = 0; i < travels.length && pack(circle, kept, travels).length > LONGEST; i++) travels[i] = unsealed(travels[i])
  return { link: `${location.origin}${location.pathname}#/circle/${bookId}/${pack(circle, kept, travels)}`, going, staying: all.filter((n) => !going.includes(n)) }
}

export type OpenedCircle = { circle: { id: string; name: string }; by: { name: string; dye: Dye }; notes: { note: Note; id: string }[]; lost: number }
/** Reads a link. A note that is not sound is left out and counted, and the others stay. */
export function openCircle(bookId: string, packed: string): OpenedCircle | { problem: 'broken' | 'no-book' } {
  if (!getBook(bookId)) return { problem: 'no-book' }
  if (!packed || packed.length > LONGEST * 1.5 || !/^[A-Za-z0-9_-]+$/.test(packed)) return { problem: 'broken' }
  let list: unknown
  try { list = JSON.parse(lengthen(fromAddress(packed))) } catch { return { problem: 'broken' } }
  if (!Array.isArray(list) || list[0] !== 2) return { problem: 'broken' }
  const [, id, name, by, dye, notes] = list as unknown[]
  if (typeof id !== 'string' || !/^[a-z0-9]{4,12}$/.test(id) || typeof name !== 'string' || typeof by !== 'string' || !Array.isArray(notes)) return { problem: 'broken' }
  const read = notes.slice(0, MOST_NOTES).map((n) => {
    if (!Array.isArray(n)) return { problem: 'broken' as const }
    const [sectionId, lineId, from, lang, words, day, nth, voice] = n as unknown[]
    return checked({ bookId, sectionId, lineId, from, lang: `${lang}-IN`, to: '', words, day, dye: nth, voice })
  })
  const sound = read.filter((n) => 'note' in n)
  return { circle: { id, name: cleanName(name) }, by: { name: cleanName(by), dye: dyeAt(dye) }, notes: sound.filter((n, i) => sound.findIndex((o) => o.id === n.id) === i), lost: notes.length - sound.length }
}

// ---- what this device keeps ----

const MOST_CIRCLES = 20
/** Starts a circle, or lets one read another book. */
export function startCircle(name: string, bookId: string): Circle {
  const id = [...crypto.getRandomValues(new Uint8Array(8))].map((n) => (n % 36).toString(36)).join('')
  return joinCircle({ id, name: cleanName(name) }, bookId)
}
export function joinCircle({ id, name }: Pick<Circle, 'id' | 'name'>, bookId: string): Circle {
  const old = getTogether().circles.find((c) => c.id === id)
  if (old?.books.includes(bookId)) return old
  const circle = { id, name: old?.name || name, books: [...(old?.books ?? []), bookId] }
  change({ circles: [...getTogether().circles.filter((c) => c.id !== id), circle].slice(-MOST_CIRCLES) })
  return circle
}

/** Keeps the notes of a link beside those already here. Gives back the ones that are new. */
export function keepCircle(bookId: string, opened: OpenedCircle): string[] {
  joinCircle(opened.circle, bookId)
  const { arrived, sent } = getTogether()
  // A note already here stays as it is, and the reader's own come back to them in every link. One that had no seal
  // takes the link's. The reader's own never do: a voice they took back must not come back with an old link.
  const fresh = opened.notes.filter(({ id }) => !arrived.some((n) => n.id === id) && !sent.some((n) => n.id === id))
  const seals = new Map(opened.notes.map(({ note, id }) => [id, note.voice]))
  const had = arrived.map((n) => (!n.voice && seals.get(n.id) ? { ...n, voice: seals.get(n.id) } : n))
  if (fresh.length || had.some((n, i) => n !== arrived[i])) change({ arrived: newest([...had, ...fresh.map(({ note, id }) => ({ ...note, id, at: Date.now(), circle: opened.circle.id }))]) })
  return fresh.map((n) => n.id)
}

/** Takes one circle's notes in one book off this device. They come back if one of its links is opened again. */
export function forgetCircle(id: string, bookId: string) {
  const { arrived, sent, circles } = getTogether()
  const other = (n: Arrived | Sent) => n.circle !== id || n.bookId !== bookId
  change({
    arrived: arrived.filter(other), sent: sent.filter(other),
    circles: circles.map((c) => (c.id === id ? { ...c, books: c.books.filter((b) => b !== bookId) } : c)).filter((c) => c.books.length),
  })
}

/** What the others call this reader, and their colour. */
export const rememberMe = (name: string, dye: Dye) => change({ name: cleanName(name), dye })
