// A whole book as the shelf knows it: every section's number, title, minutes and chapter, and none of its words.
import type { Book, Section, View } from '../../engine/types.js'

// A chapter: its title ('' when it has only its number), then the minutes of each of its parts.
export type ChapterShape = [title: string, minutes: number[]]

// named: the few sections that have a title of their own. The others are called by their chapter and part.
// views: what a real reader once wrote, beside the page it is about.
export function longBook(about: Omit<Book, 'sections'>, chapters: ChapterShape[], named: Record<string, string> = {}, views: Record<string, View[]> = {}): Book {
  let number = 0
  const sections = chapters.flatMap(([title, parts], c) => {
    const chapter = { number: c + 1, title }
    return parts.map((minutes, p): Section => {
      const id = `s${++number}`
      return { id, number, title: named[id] ?? `Chapter ${chapter.number}, part ${p + 1}`, minutes, chapter, paragraphs: [], ...(views[id] && { moment: { views: views[id] } }) }
    })
  })
  return { ...about, sections }
}
