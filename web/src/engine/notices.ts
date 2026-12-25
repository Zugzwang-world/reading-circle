// What is waiting for the reader. Every notice comes from something that is really there: a line they stopped at,
// a sourced reading they have not opened, a note they wrote, a thing they said they would try, a book after this one.
import type { Book, Line, Notice, Section, Thought } from './types'
import { books, getSection } from '../books'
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
  const place = gap >= LONG_GAP ? placeIn(state) : undefined
  if (!place) return []
  return [{ kind: 'pick-up', title: say('Pick up the thread'), body: say('You stopped where “{line}”', { line: excerpt(place.line.text) }), to: toLine(place.book.id, place.section.id, place.line.id) }]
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
  const next = done && books.find((b) => b.id !== done.id && !state.finished[b.id] && !state.progress[b.id])
  if (!done || !next || now() - last[1] < DAY / 2) return []
  return [{ kind: 'next-book', title: say('Open {title}', { title: say(next.title) }), body: say(done.part ? 'You read all we hold of {done}, and {next} by {author} is on the shelf.' : '{done} is finished, and {next} by {author} is on the shelf.', { done: say(done.title), next: say(next.title), author: say(next.author) }), to: routes.book(next.id) }]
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
    if (!n.readAt && n.kind !== 'finished' && !waiting.some((w) => w.kind === n.kind && w.to === n.to)) readNotice(n.id)
  }
}

const ORDER: Notice['kind'][] = ['pick-up', 'try-check', 'view-waiting', 'note-waiting', 'next-book', 'finished']
export const waitingNotices = (notices: Notice[]) =>
  notices.filter((n) => !n.readAt).sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || a.at - b.at)

/** They went there by themselves, so there is nothing left to say. */
export function arriveAt(path: string[]) {
  const here = `/${path.join('/')}`
  for (const n of getReader().notices) if (!n.readAt && n.to.split('?')[0] === here) readNotice(n.id)
}

// ---- see what tomorrow looks like ----
export function moveClockOneDay(): Place | undefined {
  stillHere()
  setReader((s) => ({ ...s, simulatedDays: s.simulatedDays + 1 }))
  takeArrival()
  gatherNotices()
  return placeIn(arrival.state)
}
