// A whole book is read chapter by chapter: its chapters in order, and where one section stands in its chapter.
import type { Book, Section } from '../../engine/types.js'

export type Chapter = { number: number; title: string; sections: Section[] }

const made = new WeakMap<Book, Chapter[]>()
/** The book's chapters; none for a book that is not divided into them. */
export function chaptersOf(book: Book): Chapter[] {
  let chapters = made.get(book)
  if (!chapters) {
    chapters = []
    for (const section of book.sections) {
      if (!section.chapter) continue
      if (chapters.at(-1)?.number !== section.chapter.number) chapters.push({ ...section.chapter, sections: [] })
      chapters.at(-1)!.sections.push(section)
    }
    made.set(book, chapters)
  }
  return chapters
}

export function placeInChapter(book: Book, section: Section): { chapter: Chapter; part: number } | undefined {
  const chapter = chaptersOf(book).find((c) => c.number === section.chapter?.number)
  return chapter && { chapter, part: chapter.sections.findIndex((s) => s.id === section.id) + 1 }
}

/** What a chapter is called: its own title, or its number. */
export const chapterName = (c: { number: number; title: string }) => c.title || `Chapter ${c.number}`
