// Everything the app remembers about the reader, kept on this device only (localStorage).
// Screens read it with useReader(...) and change it with the functions below.
import { useSyncExternalStore } from 'react'
import type { AnswerRecord, LangCode, Notice, SectionProgress, Stage, Thought } from './types'

export type OwnBook = { id: string; title: string; author: string; chapter: string; said: { chapter: string; text: string; at: number }[]; at: number }
// Its knots, its cloth and its end are kept under this name, so it can never be taken for a book on the shelf.
export const ownThread = (id: string) => `own:${id}`
// A word or an expression they asked about and kept, with what it meant in that line. Not something they said, so not a thought.
// step and day say when it comes back (words-due.ts). A word not yet asked about has neither.
export type KeptWord = { id: string; bookId: string; sectionId: string; lineId: string; phrase: string; means: string; lang: LangCode; at: number; step?: number; day?: number }
export type ReaderState = {
  v: 1
  startedAt: number
  lastSeenAt: number
  lang: LangCode
  sound: boolean
  textSize: number // 0.9 to 1.4
  progress: Record<string, Record<string, SectionProgress>> // book id -> section id
  lastPlace?: { bookId: string; sectionId: string; at: number }
  thoughts: Thought[]
  bookmarks: { bookId: string; sectionId: string; lineId: string; at: number }[]
  words: KeptWord[]
  finished: Record<string, number> // book id -> when
  notices: Notice[]
  ownBooks: OwnBook[]
  simulatedDays: number // "see tomorrow now", for trying the return without waiting a day
  listening: Listening
}
// How they like to be read to, and the line the voice got to in each section it did not finish (book id/section id -> line id).
export type Listening = { keepOn: boolean; rate: number; at: Record<string, string> }

const KEY = 'reading-circle:v1'
const fresh = (): ReaderState => ({
  v: 1, startedAt: Date.now(), lastSeenAt: Date.now(), lang: 'en-IN', sound: true, textSize: 1,
  progress: {}, thoughts: [], bookmarks: [], words: [], finished: {}, notices: [], ownBooks: [], simulatedDays: 0,
  listening: { keepOn: false, rate: 1, at: {} },
})

function load(): ReaderState {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (saved?.v === 1) return { ...fresh(), ...saved }
  } catch { /* a damaged save starts fresh */ }
  return fresh()
}

let state = load()
const listeners = new Set<() => void>()

export const getReader = () => state
export function setReader(change: (s: ReaderState) => ReaderState) {
  state = change(state)
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* private mode: keep going in memory */ }
  listeners.forEach((l) => l())
}
// The same app open in a second tab: take in what was said there, so neither tab writes over the other.
addEventListener('storage', (e) => {
  if (e.key !== KEY || !e.newValue) return
  state = load()
  listeners.forEach((l) => l())
})
const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l))
// The selector must return something stable (a field of the state), not a new object each time.
export const useReader = <R,>(pick: (s: ReaderState) => R): R => useSyncExternalStore(subscribe, () => pick(state))

export const now = () => Date.now() + state.simulatedDays * 86_400_000
const id = () => Math.random().toString(36).slice(2, 10)

export function updateSection(bookId: string, sectionId: string, change: Partial<SectionProgress>) {
  setReader((s) => {
    const old = s.progress[bookId]?.[sectionId] ?? { stage: 'read' as Stage, answers: [], startedAt: now() }
    return {
      ...s,
      progress: { ...s.progress, [bookId]: { ...s.progress[bookId], [sectionId]: { ...old, ...change } } },
      lastPlace: { bookId, sectionId, at: now() },
    }
  })
}
export function addAnswer(bookId: string, sectionId: string, answer: AnswerRecord) {
  updateSection(bookId, sectionId, { answers: [...(state.progress[bookId]?.[sectionId]?.answers ?? []), answer] })
}
export function addThought(t: Omit<Thought, 'id' | 'at'>): Thought {
  const thought = { ...t, id: id(), at: now() }
  setReader((s) => ({ ...s, thoughts: [...s.thoughts, thought] }))
  return thought
}
export const removeThought = (thoughtId: string) => setReader((s) => ({ ...s, thoughts: s.thoughts.filter((t) => t.id !== thoughtId) }))
export function toggleBookmark(bookId: string, sectionId: string, lineId: string) {
  setReader((s) => {
    const same = (b: { bookId: string; sectionId: string; lineId: string }) => b.bookId === bookId && b.sectionId === sectionId && b.lineId === lineId
    return { ...s, bookmarks: s.bookmarks.some(same) ? s.bookmarks.filter((b) => !same(b)) : [...s.bookmarks, { bookId, sectionId, lineId, at: now() }] }
  })
}
type Where = Pick<KeptWord, 'bookId' | 'sectionId' | 'lineId' | 'phrase'>
export const sameWord = (a: Where, b: Where) => a.bookId === b.bookId && a.sectionId === b.sectionId && a.lineId === b.lineId && a.phrase.toLowerCase() === b.phrase.toLowerCase()
// Kept once for a line. Keeping it again, in another language say, only brings its meaning up to date.
export function keepWord(word: Omit<KeptWord, 'id' | 'at'>) {
  setReader((s) => {
    const old = s.words.find((w) => sameWord(w, word))
    return { ...s, words: old ? s.words.map((w) => (w === old ? { ...w, means: word.means, lang: word.lang } : w)) : [...s.words, { ...word, id: id(), at: now() }] }
  })
}
export const removeWord = (wordId: string) => setReader((s) => ({ ...s, words: s.words.filter((w) => w.id !== wordId) }))
// Of an answer about a kept word, only this is remembered.
export const scheduleWord = (wordId: string, next: Required<Pick<KeptWord, 'step' | 'day'>>) =>
  setReader((s) => ({ ...s, words: s.words.map((w) => (w.id === wordId ? { ...w, ...next } : w)) }))
export const restoreWord = (word: KeptWord) => setReader((s) => ({ ...s, words: [...s.words.filter((w) => !sameWord(w, word)), word] }))
export const finishBook = (bookId: string) => setReader((s) => ({ ...s, finished: { ...s.finished, [bookId]: s.finished[bookId] ?? now() } }))
export function addNotice(n: Omit<Notice, 'id' | 'at'>) {
  // The same notice is never stacked twice while the first one is unread.
  if (state.notices.some((o) => !o.readAt && o.kind === n.kind && o.to === n.to)) return
  setReader((s) => ({ ...s, notices: [...s.notices, { ...n, id: id(), at: now() }].slice(-30) }))
}
export const readNotice = (noticeId: string) =>
  setReader((s) => ({ ...s, notices: s.notices.map((n) => (n.id === noticeId ? { ...n, readAt: now() } : n)) }))
export const setLang = (lang: LangCode) => setReader((s) => ({ ...s, lang }))
export const setSetting = (change: Partial<Pick<ReaderState, 'sound' | 'textSize' | 'simulatedDays' | 'lastSeenAt'>>) => setReader((s) => ({ ...s, ...change }))
export const setListening = (change: Partial<Listening>) => setReader((s) => ({ ...s, listening: { ...s.listening, ...change } }))
export const startOver = () => setReader(() => fresh())
