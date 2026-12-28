// What the server is asked to prepare a talk from. The friends' names are not part of it: they stay on the phone,
// in the same order as their notes, so that a screen can put them back.
import { getBook } from '../../../books'
import type { HostNote, HostReadyRequest } from '../../../engine/api-types'
import { SAMPLE } from '../../../engine/circle'
import { hasHost, MOST_NOTES_READ, MOST_SAID_READ } from '../../../engine/host'
import { getReader } from '../../../engine/store'
import { getTogether, idOf, type Note } from '../../../engine/together'
import type { LangCode } from '../../../engine/types'
import { inOurWords, nameShown, SAMPLE_BOOK, sampleNotes } from '../../../screens/together/sample'
import { saidWhileReading } from '../talk'

/** also: the note in the reader's language, where the phone has it and the note was written in another. byAI: Sarvam carried it over. */
export type Friend = { name: string; note: Note & { also?: string; byAI?: boolean } }
export type Material = { request: HostReadyRequest; friends: Friend[] }

const FEWEST = 3 // things to go on: with fewer there is no talk to prepare

// Their friends' notes at this book, the newest first, and what they said themselves while reading it.
function gather(bookId: string) {
  const book = getBook(bookId)
  const { arrived, sent } = getTogether()
  const notes = arrived
    .filter((n) => n.bookId === bookId && n.circle !== SAMPLE && !sent.some((mine) => mine.id === n.id))
    .sort((a, b) => b.day - a.day || b.at - a.at)
    .slice(0, MOST_NOTES_READ)
  const said = book ? saidWhileReading(getReader(), book).slice(0, MOST_SAID_READ) : []
  return { notes, said }
}

/** Whether there is enough for a talk about this book. Nothing is asked of the server. */
export function canHost(bookId: string): boolean {
  const { notes, said } = gather(bookId)
  return hasHost(bookId) && notes.length + said.length >= FEWEST
}

export function forReader(bookId: string, lang: LangCode): Material {
  const { notes, said } = gather(bookId)
  const friends = notes.map((n) => ({ name: n.from, note: { ...n, also: n.lang === lang ? undefined : n.carried?.[lang], byAI: true } }))
  const sent: HostNote[] = friends.map(({ note }) => ({ section: note.sectionId, line: note.lineId, lang: note.lang, text: note.words, ...(note.also && { also: note.also }) }))
  return { request: { book: bookId, lang, said: said.map(({ section, line, text }) => ({ section, line, text })), notes: sent }, friends }
}

// The circle we wrote ourselves. The server has its notes already, so nothing of the reader's is sent.
export function forSample(lang: LangCode): Material {
  return {
    request: { book: SAMPLE_BOOK, lang, said: [], notes: [], sample: true },
    friends: sampleNotes.map((note) => ({ name: nameShown(note.from), note: { ...note, also: note.lang === lang ? undefined : inOurWords(idOf(note), lang) } })),
  }
}
