// A note left at one line of a book for someone else. The whole note travels inside the link, after the #,
// so it never reaches a server. Links come from strangers: everything in one is checked before it is used.
import { useSyncExternalStore } from 'react'
import { getSection, getBook } from '../books'
import type { VoiceCopy } from './api-types'
import { hasText } from '../books/long/load'
import { languages } from './languages'
import { fromAddress, toAddress } from './letters'
import { numberedLines, type NumberedLine } from './lines'
import { cleanName, cleanWords, MOST_NAME, MOST_WORDS, plainWords } from './note-words'
import { routeNow } from './router'
import type { Book, LangCode, Section, SectionProgress } from './types'
import { isSeal } from './voice-seal'

const LONGEST_LINK = 8000

export const dyes = ['madder', 'teal', 'lac', 'leaf'] as const // the colours a person's thread can have
export type Dye = (typeof dyes)[number]

export type Note = {
  bookId: string
  sectionId: string
  lineId: string
  from: string // "Amma", or empty
  lang: LangCode // the language the words are written in
  to: LangCode | null // the language the other person reads in, when the writer knows it
  words: string
  day: number // the day it was written, counted from 1 January 1970
  dye: Dye
  voice?: string // the seal that lets this note be heard in its writer's own voice (api/voice.ts). It is never part of the note's id
  heard?: Version // the version its writer listened to, so that the friend is given those very words. Not part of the id either
}
/** A note's words in another language, with the server's word that they were checked (CarryReply). */
export type Version = { lang: LangCode; text: string; proof: string }
// circle: which circle the writer left it for. A note without one was for a single person, and is never passed on.
export type Arrived = Note & { id: string; at: number; circle?: string; openedAt?: number; carried?: Partial<Record<LangCode, string>>; proofs?: Partial<Record<LangCode, string>> } // proofs: see CarryReply
export type Sent = Note & { id: string; at: number; circle?: string }
/** People who read together and pass each other's notes on (circle.ts). */
export type Circle = { id: string; name: string; books: string[] }

// ---- the words themselves ----

export { cleanName, cleanWords, MOST_NAME, MOST_WORDS }

const scripts: [RegExp, LangCode][] = [
  [/[\u0900-\u097f]/g, 'hi-IN'], [/[\u0980-\u09ff]/g, 'bn-IN'], [/[\u0a00-\u0a7f]/g, 'pa-IN'], [/[\u0a80-\u0aff]/g, 'gu-IN'], [/[\u0b00-\u0b7f]/g, 'od-IN'],
  [/[\u0b80-\u0bff]/g, 'ta-IN'], [/[\u0c00-\u0c7f]/g, 'te-IN'], [/[\u0c80-\u0cff]/g, 'kn-IN'], [/[\u0d00-\u0d7f]/g, 'ml-IN'], [/[A-Za-z]/g, 'en-IN'],
]
/** The language of some words, read from their script. Hindi and Marathi share one, so the reader's own language decides. */
export function languageOfWords(text: string, reader: LangCode): LangCode {
  const [most, lang] = scripts.map(([script, code]) => [text.match(script)?.length ?? 0, code] as const).sort((a, b) => b[0] - a[0])[0]
  if (!most) return reader
  return lang === 'hi-IN' && reader === 'mr-IN' ? 'mr-IN' : lang
}

// ---- the link ----

// The day on the writer's own calendar. Counted in UTC, a note written at one in the morning in India would say yesterday.
export const today = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000 }
/** Noon of that day where the reader is, so that it is written as the same date everywhere. */
export const dayOf = (note: Note) => { const d = new Date(note.day * 86_400_000); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12).getTime() }

export function pack(n: Note): string {
  const list = [1, n.bookId, n.sectionId, n.lineId, n.from, n.lang, n.to ?? '', n.words, n.day, dyes.indexOf(n.dye)]
  return toAddress(new TextEncoder().encode(JSON.stringify(list)))
}

// The seal and the version its writer heard ride beside the note in the address and not inside it, so an older version
// of the app opens the note all the same.
function besideIt(packed: string): { voice?: unknown; heard?: unknown } {
  const { path, params } = routeNow()
  return path[0] === 'note' && path[1] === packed ? { voice: params.get('voice'), heard: unpackVersion(params.get('heard')) } : {}
}
const MOST_IN_VERSION = MOST_WORDS * 3 // letters: a translation may be longer than the note
const packVersion = (v: Version) => toAddress(new TextEncoder().encode(JSON.stringify([v.lang, v.text, v.proof])))
function unpackVersion(packed: string | null): unknown {
  if (!packed || packed.length > LONGEST_LINK) return undefined
  try {
    const [lang, text, proof] = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(fromAddress(packed)))
    return { lang, text, proof }
  } catch { return undefined }
}
// One that cannot be right is left off: the note is then translated when it is opened, like any other.
function versionOf(value: unknown, written: LangCode): Version | undefined {
  const { lang, text, proof } = (value ?? {}) as Partial<Record<keyof Version, unknown>>
  const code = languages.find((l) => l.code === lang)?.code
  if (!code || code === written || typeof text !== 'string' || typeof proof !== 'string' || !/^[A-Za-z0-9_-]{16,64}$/.test(proof)) return undefined
  return text && text === plainWords(text) && [...text].length <= MOST_IN_VERSION ? { lang: code, text, proof } : undefined
}

type Problem = { problem: 'broken' | 'no-book' | 'no-line' }
export type Opened = { note: Note; id: string } | Problem
export function unpack(packed: string, beside: { voice?: unknown; heard?: unknown } = besideIt(packed)): Opened {
  const broken = { problem: 'broken' } as const
  if (!packed || packed.length > LONGEST_LINK || !/^[A-Za-z0-9_-]+$/.test(packed)) return broken
  let list: unknown
  try {
    list = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(fromAddress(packed)))
  } catch { return broken }
  if (!Array.isArray(list) || list.length !== 10 || list[0] !== 1) return broken
  const [, bookId, sectionId, lineId, from, lang, to, words, day, dye] = list as unknown[]
  return checked({ bookId, sectionId, lineId, from, lang, to, words, day, dye, ...beside })
}

/** Everything a link says about a note is looked at here before it is used. */
export function checked(n: Record<Exclude<keyof Note, 'voice' | 'heard'>, unknown> & { voice?: unknown; heard?: unknown }): Opened {
  const broken = { problem: 'broken' } as const
  if (![n.bookId, n.sectionId, n.lineId, n.from, n.lang, n.to, n.words].every((t) => typeof t === 'string')) return broken
  const known = (code: unknown) => languages.find((l) => l.code === code)?.code
  const written = known(n.lang)
  const text = cleanWords(n.words as string)
  if (!written || !text) return broken
  if (!getBook(n.bookId as string)) return { problem: 'no-book' }
  const place = getSection(n.bookId as string, n.sectionId as string)
  if (!place || !numberedLines(place.section).some((l) => l.id === n.lineId)) return { problem: 'no-line' }
  const heard = versionOf(n.heard, written)
  const note: Note = {
    bookId: place.book.id, sectionId: place.section.id, lineId: n.lineId as string,
    from: cleanName(n.from as string), lang: written, to: known(n.to) ?? null, words: text,
    day: Number.isInteger(n.day) && (n.day as number) > 20_000 && (n.day as number) <= today() + 1 ? (n.day as number) : today(),
    dye: dyeAt(n.dye),
    ...(isSeal(n.voice) && { voice: n.voice }), // a seal that cannot be one is left off, and the note is as good as ever
    ...(heard && { heard }),
  }
  return { note, id: idOf(note) }
}
export const dyeAt = (nth: unknown): Dye => dyes[Number.isInteger(nth) ? (nth as number) : 0] ?? dyes[0]

// Which book a link's note is tied in, so that its words can be fetched before the note is opened.
export function bookOfPacked(packed: string): string | undefined {
  try {
    const list: unknown = JSON.parse(new TextDecoder().decode(fromAddress(packed.slice(0, LONGEST_LINK))))
    return Array.isArray(list) && typeof list[1] === 'string' ? list[1] : undefined
  } catch { return undefined }
}

// The same link opened twice is the same note.
export function idOf(note: Note): string {
  let a = 5381
  for (const c of pack(note)) a = ((a * 33) ^ c.charCodeAt(0)) >>> 0
  return a.toString(36) + note.words.length.toString(36)
}

export function linkTo(note: Note): string {
  const beside = [note.voice && `voice=${note.voice}`, note.heard && `heard=${packVersion(note.heard)}`].filter(Boolean).join('&')
  return `${location.origin}${location.pathname}#/note/${pack(note)}${beside && `?${beside}`}`
}

export function whereIs(note: Note): { book: Book; section: Section; line: NumberedLine } {
  const { book, section } = getSection(note.bookId, note.sectionId)!
  return { book, section, line: numberedLines(section).find((l) => l.id === note.lineId)! }
}

/** Whether this reader has already read the line a note is tied to. Until then the note stays shut. */
export function hasPassed(note: Note, progress: Record<string, SectionProgress> | undefined): boolean {
  const lines = numberedLines(whereIs(note).section)
  const nth = (lineId?: string) => lines.findIndex((l) => l.id === lineId)
  // Whoever tied a note of their own to this line, or to a later one, has read it.
  if (getTogether().sent.some((mine) => mine.bookId === note.bookId && mine.sectionId === note.sectionId && nth(mine.lineId) >= nth(note.lineId))) return true
  const here = progress?.[note.sectionId]
  if (!here) return false
  if (here.stage !== 'read' || here.doneAt) return true
  return nth(here.lineId) >= nth(note.lineId)
}

// ---- what this device keeps ----

/** A copy of their voice that this phone had made (my-voice.ts), and the note it was made for. */
export type MyCopy = VoiceCopy & { noteId?: string; at: number }
export type Kept = { v: 1; name: string; dye: Dye; arrived: Arrived[]; sent: Sent[]; circles: Circle[]; voices: MyCopy[] }
const KEY = 'reading-circle:together:v1'
const fresh = (): Kept => ({ v: 1, name: '', dye: dyes[Math.floor(Math.random() * dyes.length)], arrived: [], sent: [], circles: [], voices: [] })

function load(): Kept {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (saved?.v !== 1) return fresh()
    // A book can change between two visits. A note whose line is gone is left out, so nothing can break on it.
    // A whole book's words may not have been fetched yet: its notes are kept, never dropped for that.
    const holds = (n: Note) => {
      const place = getSection(n.bookId, n.sectionId)
      return !!place && (!hasText(n.bookId) || numberedLines(place.section).some((l) => l.id === n.lineId))
    }
    return { ...fresh(), ...saved, arrived: (saved.arrived ?? []).filter(holds), sent: (saved.sent ?? []).filter(holds) }
  } catch { return fresh() }
}
let kept = load()
const listeners = new Set<() => void>()
const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l))
export function change(next: Partial<Kept>) {
  kept = { ...kept, ...next }
  try { localStorage.setItem(KEY, JSON.stringify(kept)) } catch { /* private mode: keep going in memory */ }
  listeners.forEach((l) => l())
}
addEventListener('storage', (e) => { if (e.key === KEY) { kept = load(); listeners.forEach((l) => l()) } })

/** Starting over: the name, the notes left and received, and the circles. Copies of a voice stay on the list until Sarvam has deleted them. */
export const forgetTogether = () => change({ ...fresh(), voices: kept.voices })

export const getTogether = () => kept
export const useTogether = <R,>(pick: (k: Kept) => R): R => useSyncExternalStore(subscribe, () => pick(kept))

// The newest are kept. Notes for one person and notes for a circle are counted apart,
// so that a link full of notes can never push out something meant for this reader alone.
const MOST_ALONE = 60, MOST_IN_CIRCLES = 240
export function newest<N extends Arrived | Sent>(notes: N[]): N[] {
  const alone = notes.filter((n) => !n.circle).slice(-MOST_ALONE), shared = notes.filter((n) => n.circle).slice(-MOST_IN_CIRCLES)
  return notes.filter((n) => (n.circle ? shared : alone).includes(n))
}

export function receive({ heard, ...note }: Note, id: string): Arrived {
  // The version its writer heard is kept like one that was carried over here.
  const over = heard && { carried: { [heard.lang]: heard.text }, proofs: { [heard.lang]: heard.proof } }
  const old = kept.arrived.find((n) => n.id === id)
  if (old) {
    // The same note, opened this time from a link that carries a seal: it takes the seal if it had none.
    if (old.voice || !note.voice) return old
    const now = { ...old, voice: note.voice, carried: { ...old.carried, ...over?.carried }, proofs: { ...old.proofs, ...over?.proofs } }
    alter(id, () => now)
    return now
  }
  const arrived: Arrived = { ...note, ...over, id, at: Date.now() }
  change({ arrived: newest([...kept.arrived, arrived]) })
  return arrived
}
const alter = (id: string, how: (n: Arrived) => Arrived) => change({ arrived: kept.arrived.map((n) => (n.id === id ? how(n) : n)) })
export const markOpened = (id: string) => alter(id, (n) => ({ ...n, openedAt: n.openedAt ?? Date.now() }))
// The proof stays with its words, so that a note opened again later can still be heard in its writer's voice.
export const keepCarried = (id: string, lang: LangCode, text: string, proof?: string) =>
  alter(id, (n) => ({ ...n, carried: { ...n.carried, [lang]: text }, ...((proof || n.proofs) && { proofs: { ...n.proofs, [lang]: proof } }) }))
export const removeArrived = (id: string) => change({ arrived: kept.arrived.filter((n) => n.id !== id) })

// The note a reader has just asked to be taken to. The reading page opens it as soon as it has its place.
let wanted: string | null = null
export const goingTo = () => wanted
export const goTo = (id: string | null) => { wanted = id }

/** Ties a note and remembers it. Its link is made by linkTo, or by linkOf (circle.ts) when it is for a circle. */
export function send(draft: Omit<Note, 'day'>, circle?: string): Sent {
  const { voice, ...written } = draft
  const note: Note = { ...written, from: cleanName(draft.from), words: cleanWords(draft.words), day: today(), ...(isSeal(voice) && { voice }) }
  const id = idOf(note)
  const old = kept.sent.find((n) => n.id === id)
  const sent: Sent = { ...note, id, at: Date.now(), ...((circle ?? old?.circle) && { circle: circle ?? old?.circle }) }
  change({ name: note.from, dye: note.dye, sent: newest([...kept.sent.filter((n) => n.id !== id), sent]) })
  return sent
}
