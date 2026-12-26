// What is waiting for the reader. Every notice comes from something that is really there: a line they stopped at,
// a sourced reading they have not opened, a note they wrote, a thing they said they would try, a book after this one.
import type { Book, Line, Notice, Section, Thought } from './types'
import { books, getSection } from '../books'
import { broughtBook, leftIn, unfinishedSection } from './left-off'
import { nextInOrder, offeredAfter } from './next-book'
import { dayNumber } from './words-due'
import { waitingWords } from './words-place'
import { addNotice, getReader, now, readNotice, setReader, setSetting, updateSection } from './store'
import type { ReaderState } from './store'
import { go, routes } from './router'
import { dayInWords, say } from './words'

export const HOUR = 3_600_000
export const DAY = 24 * HOUR
export const LONG_GAP = 20 * HOUR // away this long, and the thread needs picking up

export type Place = { book: Book; section: Section; line: Line }
type Waiting = Omit<Notice, 'id' | 'at'>

/** A few words of a line, cut at a word, for a note that has to stay one sentence. */
export function excerpt(text: string, most = 64): string {
  const clean = text.trim()
  if (clean.length <= most) return clean
  const cut = clean.slice(0, most)
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), most - 16)).replace(/[\s,;:.]+$/, '')}…`
}

/** The same, to stand inside double quotation marks. A line that is all speech loses its own; speech in part of it gets single ones, always in pairs. */
export function inQuotes(text: string, most = 64): string {
  const short = excerpt(text.replace(/(^|[\s(—])"/g, '$1“').replace(/"/g, '”'), most)
  const bare = short.replace(/^“/, '').replace(/”$/, '')
  if (!/[“”]/.test(bare)) return bare
  const spare = short.split('“').length - short.split('”').length
  return `${spare < 0 ? '“' : ''}${short}${spare > 0 ? '”' : ''}`.replace(/“/g, '‘').replace(/”/g, '’')
}

export const lineOf = (section: Section, lineId?: string): Line | undefined =>
  section.paragraphs.flatMap((p) => p.lines).find((l) => l.id === lineId)

export const toLine = (bookId: string, sectionId: string, lineId?: string) =>
  `${routes.read(bookId, sectionId)}?stage=read${lineId ? `&line=${lineId}` : ''}`

/** Open the page at one exact line. The page looks for the saved line when it opens, so that is set first. */
export function goToLine(bookId: string, sectionId: string, lineId?: string) {
  if (lineId) updateSection(bookId, sectionId, { stage: 'read', lineId })
  go(toLine(bookId, sectionId, lineId))
  // Already on that page: it will not open again, so ask it to go there. It knows where the reader's eye is taken to be.
  if (lineId && location.hash.startsWith(`#${routes.read(bookId, sectionId)}`)) dispatchEvent(new CustomEvent(GO_TO_LINE, { detail: lineId }))
}
export const GO_TO_LINE = 'reading-circle:go-to-line'

/** Follow a notice or a knot to where it points. */
export function follow(to: string) {
  const [path, query] = to.split('?')
  const [, screen, bookId, sectionId] = path.split('/')
  const line = new URLSearchParams(query).get('line')
  if (screen === 'read' && line) goToLine(bookId, sectionId, line)
  else go(to)
}

/** The half-read section they were in last, with the exact line. Nothing when they stopped between sections. */
export function placeIn(state: ReaderState, bookId?: string, sectionId?: string): Place | undefined {
  const saved = Object.entries(state.progress).flatMap(([b, sections]) =>
    Object.entries(sections).map(([s, progress]) => ({ b, s, progress })))
  const open = saved
    .filter(({ b, s, progress }) => progress.stage === 'read' && !progress.doneAt && progress.lineId && (!bookId || (b === bookId && s === sectionId)))
    .sort((x, y) => rank(y) - rank(x))
  for (const { b, s, progress } of open) {
    const found = getSection(b, s)
    const line = found && lineOf(found.section, progress.lineId)
    if (found && line) return { ...found, line }
  }
  // The place they touched last comes first, then the section they opened most recently.
  function rank(x: (typeof saved)[number]) {
    return state.lastPlace?.bookId === x.b && state.lastPlace.sectionId === x.s ? Infinity : x.progress.startedAt
  }
}

export type LeftOff = { book: Book; section: Section; line?: Line } // a line only when they stopped inside the text

/** What they left unfinished, in the book they were in last and then in any other. A section read to its end but
    not yet talked about counts, the same as one left half way. */
export function leftOff(state: ReaderState): LeftOff | undefined {
  const last = state.lastPlace
  const newest = (b: Book) => Math.max(0, ...Object.values(state.progress[b.id] ?? {}).map((p) => p.startedAt))
  const order = [...books].sort((a, b) => Number(b.id === last?.bookId) - Number(a.id === last?.bookId) || newest(b) - newest(a))
  for (const book of order) {
    const section = unfinishedSection(book, state.progress[book.id], last)
    const progress = section && state.progress[book.id]?.[section.id]
    const how = leftIn(progress)
    const line = section && how === 'text' ? lineOf(section, progress!.lineId) : undefined
    if (section && (how === 'after' || line)) return { book, section, line }
  }
}

// ---- the time they were away ----
// Taken when the app opens, before any screen saves a new place over the old one.
export type Arrival = { gap: number; state: ReaderState; at: number }
let arrival: Arrival = { gap: now() - getReader().lastSeenAt, state: getReader(), at: now() }
export const getArrival = () => arrival
export function takeArrival(): Arrival {
  arrival = { gap: now() - getReader().lastSeenAt, state: getReader(), at: now() }
  return arrival
}
export const stillHere = () => setSetting({ lastSeenAt: now() })

// ---- what is waiting ----
const placeOf = (t: { bookId: string; sectionId: string }) => getSection(t.bookId, t.sectionId)

function pickUp({ gap, state }: Arrival): Waiting[] {
  if (gap < LONG_GAP) return []
  const own = broughtBook(state)
  if (own) {
    const last = own.said.at(-1)
    return [{ kind: 'pick-up', title: say('Pick up the thread'), body: last ? say('In {book}, you last said: “{words}”', { book: excerpt(own.title, 40), words: inQuotes(last.text) }) : say('{book} is waiting for its first chapter.', { book: excerpt(own.title, 40) }), to: routes.own(own.id) }]
  }
  const at = leftOff(state)
  if (!at) return []
  const { book, section, line } = at
  return [{
    kind: 'pick-up', title: say('Pick up the thread'),
    body: line ? say('You stopped where “{line}”', { line: inQuotes(line.text) }) : say(state.progress[book.id]?.[section.id]?.heard ? 'You heard “{section}” in {book}. Next, say what you made of it.' : 'You read “{section}” in {book}. Next, say what you made of it.', { section: say(section.title), book: say(book.title) }),
    to: line ? toLine(book.id, section.id, line.id) : routes.read(book.id, section.id),
  }]
}

function viewsWaiting(state: ReaderState): Waiting[] {
  const out: Waiting[] = []
  for (const book of books) {
    for (const section of book.sections) {
      const progress = state.progress[book.id]?.[section.id]
      const view = section.moment?.views?.[0]
      // Reached, but not yet past the question that opens the readings.
      if (!view || !progress || progress.doneAt || !['read', 'say'].includes(progress.stage)) continue
      const verse = !!section.moment?.verse
      const inYear = /^\d{4}$/.test(view.when)
      const body = verse
        ? inYear ? '{who} left a reading of this verse in {when}. It opens when you have given yours.' : '{who} left a reading of this verse ({when}). It opens when you have given yours.'
        : inYear ? '{who} wrote about this in {when}. It opens when you have given yours.' : '{who} wrote about this ({when}). It opens when you have given yours.'
      out.push({ kind: 'view-waiting', title: say(verse ? 'Go to the verse' : 'Go to the page'), body: say(body, { who: view.who, when: view.when }), to: routes.read(book.id, section.id) })
    }
  }
  return out
}

function notesWaiting(state: ReaderState): Waiting[] {
  return state.thoughts
    .filter((t) => t.kind === 'note' && t.lineId && now() - t.at >= 2 * DAY && placeOf(t))
    .map((t) => ({ kind: 'note-waiting', title: say('See what you wrote'), body: say('You left a note here {when}: “{note}”', { when: howLongAgo(t.at), note: excerpt(t.text, 56) }), to: toLine(t.bookId, t.sectionId, t.lineId) }))
}

// A try comes off the thread once they say what happened, so any that is still there is open. The newest one in a section is asked about.
export const openTries = (state: ReaderState): Thought[] =>
  state.thoughts.filter((t) => t.kind === 'try' && placeOf(t) && !state.thoughts.some((o) => o.kind === 'try' && o.sectionId === t.sectionId && o.bookId === t.bookId && o.at > t.at))

function triesToCheck(state: ReaderState): Waiting[] {
  return openTries(state)
    .filter((t) => now() - t.at >= DAY / 2)
    .map((t) => ({ kind: 'try-check', title: say('Say how it went'), body: say('You said you would try this: “{what}” How did it go?', { what: excerpt(t.text, 60) }), to: `${routes.read(t.bookId, t.sectionId)}?stage=see` }))
}

function nextBooks(state: ReaderState): Waiting[] {
  const [last] = Object.entries(state.finished).sort((a, b) => b[1] - a[1])
  const done = last && books.find((b) => b.id === last[0])
  if (!done || now() - last[1] < DAY / 2) return []
  // The book the finish screen showed them, unless they have been to it since.
  const unopened = books.filter((b) => b.id !== done.id && !state.finished[b.id] && !state.progress[b.id])
  const next = unopened.find((b) => b.id === offeredAfter(done.id)) ?? nextInOrder(done, unopened)[0]
  if (!next) return []
  return [{ kind: 'next-book', title: say('Open {title}', { title: say(next.title) }), body: say(done.part ? 'You read all we hold of {done}, and {next} is on the shelf.' : '{done} is finished, and {next} is on the shelf.', { done: say(done.title), next: say(next.title) }), to: routes.book(next.id) }]
}

function wordsWaiting(state: ReaderState): Waiting | undefined {
  const n = waitingWords(state.words, now()).length
  if (!n) return undefined
  return { kind: 'words', title: say(n === 1 ? 'Go to the word' : 'Go to the words'), body: say(n === 1 ? '1 word you kept is waiting.' : '{n} words you kept are waiting.', { n }), to: routes.words }
}

// The words' note has its own rule: said at most once a day, always with the number that is true now, and not on a
// day they have already been to them.
export function tellOfWords() {
  const { notices, words } = getReader()
  const waiting = wordsWaiting(getReader())
  const unread = notices.find((n) => n.kind === 'words' && !n.readAt)
  if (unread) {
    if (!waiting) readNotice(unread.id)
    else if (unread.body !== waiting.body) setReader((s) => ({ ...s, notices: s.notices.map((n) => (n.id === unread.id ? { ...n, ...waiting } : n)) }))
    return
  }
  const today = dayNumber(now())
  const saidToday = notices.some((n) => n.kind === 'words' && [n.at, n.readAt].some((t) => t !== undefined && dayNumber(t) === today))
  if (!waiting || saidToday || words.some((w) => w.day === today)) return
  // The last one goes first, so a note a day never pushes other notes out of the few that are kept.
  setReader((s) => ({ ...s, notices: s.notices.filter((n) => n.kind !== 'words') }))
  addNotice(waiting)
}

const DAYS_IN_WORDS = ['today', 'yesterday', 'two days ago', 'three days ago', 'four days ago', 'five days ago', 'six days ago']
export function howLongAgo(at: number): string {
  const days = Math.floor((now() - at) / DAY)
  return say(DAYS_IN_WORDS[days] ?? (days < 14 ? 'last week' : 'on {day}'), { day: dayInWords(at) })
}

/** Look at the store and the books once, and put anything new on the thread. */
export function gatherNotices() {
  const state = getReader()
  const waiting = [...pickUp(arrival), ...triesToCheck(state), ...viewsWaiting(state), ...notesWaiting(state), ...nextBooks(state)]
  for (const w of waiting) {
    // Said once is enough. Only "you stopped here" can come again, after a new time away.
    const said = state.notices.some((n) => n.kind === w.kind && n.to === w.to && (w.kind !== 'pick-up' || n.at >= arrival.at - arrival.gap))
    if (!said) addNotice(w)
  }
  // A notice that is no longer true comes off the thread.
  for (const n of getReader().notices) {
    if (!n.readAt && n.kind !== 'finished' && n.kind !== 'words' && !waiting.some((w) => w.kind === n.kind && w.to === n.to)) readNotice(n.id)
  }
  tellOfWords()
}

const ORDER: Notice['kind'][] = ['pick-up', 'try-check', 'words', 'view-waiting', 'note-waiting', 'next-book', 'finished']
export const waitingNotices = (notices: Notice[]) =>
  notices.filter((n) => !n.readAt).sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || a.at - b.at)

/** They went there by themselves, so there is nothing left to say. */
export function arriveAt(path: string[]) {
  const here = `/${path.join('/')}`
  for (const n of getReader().notices) if (!n.readAt && n.to.split('?')[0] === here) readNotice(n.id)
}

// ---- see what tomorrow looks like ----
export function moveClockOneDay(): LeftOff | undefined {
  stillHere()
  setReader((s) => ({ ...s, simulatedDays: s.simulatedDays + 1 }))
  takeArrival()
  gatherNotices()
  return leftOff(arrival.state)
}
