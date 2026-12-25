// Puts a book's words into the sections the rest of the app already holds.
import type { Ask, Book } from '../../engine/types.js'

// One section's words: each paragraph as its name and its lines, and whether it is verse.
export type SectionText = { ask?: Ask; text: [paragraph: string, lines: string[], verse?: true][] }
export type BookText = Record<string, SectionText>

export function fill(book: Book, words: BookText) {
  for (const section of book.sections) {
    const own = words[section.id]
    section.ask = own.ask ?? section.ask
    section.paragraphs = own.text.map(([id, lines, verse]) => ({ id, verse, lines: lines.map((text, i) => ({ id: `${id}.l${i + 1}`, text })) }))
  }
}
