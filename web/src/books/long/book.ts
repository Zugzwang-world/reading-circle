// A whole book as the shelf knows it: every section's number, title, minutes and chapter, and none of its words.
import type { Book, Section } from '../../engine/types.js'

// A chapter: its title ('' when it has only its number), then the minutes of each of its parts.
export type ChapterShape = [title: string, minutes: number[]]

// named: the few sections that have a title of their own. The others are called by their chapter and part.
export function longBook(about: Omit<Book, 'sections'>, chapters: ChapterShape[], named: Record<string, string> = {}): Book {
  let number = 0
  const sections = chapters.flatMap(([title, parts], c) => {
    const chapter = { number: c + 1, title }
    return parts.map((minutes, p): Section => {
      const id = `s${++number}`
      return { id, number, title: named[id] ?? `Chapter ${chapter.number}, part ${p + 1}`, minutes, chapter, paragraphs: [] }
    })
  })
  return { ...about, sections }
}
