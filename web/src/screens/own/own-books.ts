// Everything about books the app does not hold: finding one, adding one, and what the reader has said about it.
// What a reader says is kept twice, for two uses: as a knot on their thread, and in `said`, which is all Sarvam is told.
import { addThought, finishBook, getReader, now, ownThread, setReader, type OwnBook } from '../../engine/store'
import type { LangCode, Thought } from '../../engine/types'

export const threadId = ownThread
// The cover is woven from this family of cloth; the title decides the pattern.
export const OWN_KIND = 'novel' as const

export function addOwnBook(title: string, author: string, chapter: string): string {
  const id = Math.random().toString(36).slice(2, 10)
  const book: OwnBook = { id, title, author, chapter, said: [], at: now() }
  setReader((s) => ({ ...s, ownBooks: [...s.ownBooks, book] }))
  return id
}
const changeBook = (id: string, change: (b: OwnBook) => OwnBook) =>
  setReader((s) => ({ ...s, ownBooks: s.ownBooks.map((b) => (b.id === id ? change(b) : b)) }))

export const moveToChapter = (id: string, chapter: string) => changeBook(id, (b) => ({ ...b, chapter }))

export function say(book: OwnBook, kind: 'note' | 'answer' | 'view', text: string, by: Thought['by'], lang: LangCode) {
  changeBook(book.id, (b) => ({ ...b, said: [...b.said, { chapter: b.chapter, text, at: now() }] }))
  addThought({ bookId: threadId(book.id), sectionId: book.chapter, kind, text, by, lang })
}
// What they say while talking the finished book over goes the same two ways, under the last chapter.
// A talk can start again after a reload, so the same words are never tied a second time.
export function sayInTalk(book: OwnBook, text: string, by: Thought['by'], lang: LangCode) {
  const had = getReader().thoughts.some((t) => t.bookId === threadId(book.id) && t.kind === 'view' && t.text.trim() === text.trim())
  if (!had) say(book, 'view', text, by, lang)
}

export function keepAndFinish(book: OwnBook, text: string, by: Thought['by'], lang: LangCode) {
  addThought({ bookId: threadId(book.id), sectionId: book.chapter, kind: 'keep', text, by, lang })
  finishBook(threadId(book.id))
}

// "3", "chapter 3", "अध्याय 3" and "३" are all kept as "Chapter 3", so a chapter stays the same one when the reader changes
// the app's language. chapterInWords shows it in theirs. A chapter with a name keeps its name.
export function tidyChapter(typed: string): string {
  const text = typed.trim().replace(/\s+/g, ' ')
  const number = /^(?:chapter\s*|अध्याय\s*)?([\d०-९]+)$/i.exec(text)
  return number ? `Chapter ${number[1].replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966))}` : text
}
// The next chapter can only be guessed when this one has a number.
export function chapterAfter(chapter: string): string {
  const number = /^(.*?)(\d+)$/.exec(chapter)
  return number ? `${number[1]}${Number(number[2]) + 1}` : ''
}

export const MOST_WORDS = 60
export const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length
