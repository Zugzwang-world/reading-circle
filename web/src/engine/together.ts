// A note left at one line of a book for someone else. The whole note travels inside the link, after the #,
// so it never reaches a server. Links come from strangers: everything in one is checked before it is used.
import { useSyncExternalStore } from 'react'
import { getSection, getBook } from '../books'
import { hasText } from '../books/long/load'
import { languages } from './languages'
import { numberedLines, type NumberedLine } from './lines'
import type { Book, LangCode, Section } from './types'

export const MOST_WORDS = 400 // letters in a note: as much as the voice reads aloud in one go
export const MOST_NAME = 24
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
}
export type Arrived = Note & { id: string; at: number; openedAt?: number; carried?: Partial<Record<LangCode, string>> }
export type Sent = Note & { id: string; at: number }

// ---- the words themselves ----

// Control characters, and the marks that make text run backwards, have no place in a note.
// The joiners (U+200C, U+200D) stay, because Indian scripts are written with them.
const unwanted = /[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g
const cut = (text: string, most: number) => [...text].slice(0, most).join('')
export const cleanWords = (text: string) => cut(text.replace(/\r\n?/g, '\n').replace(unwanted, '').replace(/\n{3,}/g, '\n\n').trim(), MOST_WORDS).trim()
export const cleanName = (text: string) => cut(text.replace(/\s+/g, ' ').replace(unwanted, '').trim(), MOST_NAME).trim()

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
const today = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000 }
/** Noon of that day where the reader is, so that it is written as the same date everywhere. */
export const dayOf = (note: Note) => { const d = new Date(note.day * 86_400_000); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12).getTime() }

export function pack(n: Note): string {
  const list = [1, n.bookId, n.sectionId, n.lineId, n.from, n.lang, n.to ?? '', n.words, n.day, dyes.indexOf(n.dye)]
  let bytes = ''
  for (const b of new TextEncoder().encode(JSON.stringify(list))) bytes += String.fromCharCode(b)
  return btoa(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export type Opened = { note: Note; id: string } | { problem: 'broken' | 'no-book' | 'no-line' }
export function unpack(packed: string): Opened {
  const broken = { problem: 'broken' } as const
  if (!packed || packed.length > LONGEST_LINK || !/^[A-Za-z0-9_-]+$/.test(packed)) return broken
  let list: unknown
  try {
    const bytes = Uint8Array.from(atob(packed.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
    list = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
  } catch { return broken }
  if (!Array.isArray(list) || list.length !== 10 || list[0] !== 1) return broken
  const [, bookId, sectionId, lineId, from, lang, to, words, day, dye] = list as unknown[]
  if (![bookId, sectionId, lineId, from, lang, to, words].every((t) => typeof t === 'string')) return broken
  const known = (code: unknown) => languages.find((l) => l.code === code)?.code
  const written = known(lang)
  const text = cleanWords(words as string)
  if (!written || !text) return broken
  if (!getBook(bookId as string)) return { problem: 'no-book' }
  const place = getSection(bookId as string, sectionId as string)
  if (!place || !numberedLines(place.section).some((l) => l.id === lineId)) return { problem: 'no-line' }
  const note: Note = {
    bookId: place.book.id, sectionId: place.section.id, lineId: lineId as string,
    from: cleanName(from as string), lang: written, to: known(to) ?? null, words: text,
    day: Number.isInteger(day) && (day as number) > 20_000 && (day as number) <= today() + 1 ? (day as number) : today(),
    dye: dyes[Number.isInteger(dye) ? (dye as number) : 0] ?? dyes[0],
  }
  return { note, id: idOf(note) }
}

// Which book a link's note is tied in, so that its words can be fetched before the note is opened.
export function bookOfPacked(packed: string): string | undefined {
  try {
    const bytes = Uint8Array.from(atob(packed.slice(0, LONGEST_LINK).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
    const list: unknown = JSON.parse(new TextDecoder().decode(bytes))
    return Array.isArray(list) && typeof list[1] === 'string' ? list[1] : undefined
  } catch { return undefined }
}

// The same link opened twice is the same note.
function idOf(note: Note): string {
  let a = 5381
  for (const c of pack(note)) a = ((a * 33) ^ c.charCodeAt(0)) >>> 0
  return a.toString(36) + note.words.length.toString(36)
}

export const linkTo = (note: Note) => `${location.origin}${location.pathname}#/note/${pack(note)}`

export function whereIs(note: Note): { book: Book; section: Section; line: NumberedLine } {
  const { book, section } = getSection(note.bookId, note.sectionId)!
  return { book, section, line: numberedLines(section).find((l) => l.id === note.lineId)! }
}

// ---- what this device keeps ----

type Kept = { v: 1; name: string; dye: Dye; arrived: Arrived[]; sent: Sent[] }
const KEY = 'reading-circle:together:v1'
const fresh = (): Kept => ({ v: 1, name: '', dye: dyes[Math.floor(Math.random() * dyes.length)], arrived: [], sent: [] })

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
function change(next: Partial<Kept>) {
  kept = { ...kept, ...next }
  try { localStorage.setItem(KEY, JSON.stringify(kept)) } catch { /* private mode: keep going in memory */ }
  listeners.forEach((l) => l())
}
addEventListener('storage', (e) => { if (e.key === KEY) { kept = load(); listeners.forEach((l) => l()) } })

export const getTogether = () => kept
export const useTogether = <R,>(pick: (k: Kept) => R): R => useSyncExternalStore(subscribe, () => pick(kept))

export function receive(note: Note, id: string): Arrived {
  const old = kept.arrived.find((n) => n.id === id)
  if (old) return old
  const arrived = { ...note, id, at: Date.now() }
  change({ arrived: [...kept.arrived, arrived].slice(-60) })
  return arrived
}
const alter = (id: string, how: (n: Arrived) => Arrived) => change({ arrived: kept.arrived.map((n) => (n.id === id ? how(n) : n)) })
export const markOpened = (id: string) => alter(id, (n) => ({ ...n, openedAt: n.openedAt ?? Date.now() }))
export const keepCarried = (id: string, lang: LangCode, text: string) => alter(id, (n) => ({ ...n, carried: { ...n.carried, [lang]: text } }))
export const removeArrived = (id: string) => change({ arrived: kept.arrived.filter((n) => n.id !== id) })

// The note a reader has just asked to be taken to. The reading page opens it as soon as it has its place.
let wanted: string | null = null
export const goingTo = () => wanted
export const goTo = (id: string | null) => { wanted = id }

/** Ties a note, remembers it, and gives back the link that carries it. */
export function send(draft: Omit<Note, 'day'>): { note: Sent; link: string } {
  const note: Note = { ...draft, from: cleanName(draft.from), words: cleanWords(draft.words), day: today() }
  const sent: Sent = { ...note, id: idOf(note), at: Date.now() }
  change({ name: note.from, dye: note.dye, sent: [...kept.sent.filter((n) => n.id !== sent.id), sent].slice(-60) })
  return { note: sent, link: linkTo(note) }
}
