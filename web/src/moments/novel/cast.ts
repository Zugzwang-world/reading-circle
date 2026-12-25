// Who is on the stage, and what the steer asks of it.
import type { Book, Character, Section } from '../../engine/types'
import { dress, type Look } from './wardrobe'

export type Actor = { id: string; name: string; look: Look }

// A puppet is dressed by its place in the book's own list of people, so it looks the same in every section.
export const actorFor = (book: Book, person: Character): Actor =>
  ({ id: person.id, name: person.name, look: dress(book.id, person.id, person.who, Math.max(0, book.characters?.indexOf(person) ?? 0)) })

// Only people the reader has met: named in this section or an earlier one. This section's people come first
// when there are too many for the stage. Everyone then stands in the book's own order.
export function castSoFar(book: Book, section: Section): Character[] {
  const all = book.characters ?? []
  const words = (s: Section) => s.paragraphs.flatMap((p) => p.lines.map((l) => l.text)).join(' ')
  const here = words(section)
  const before = book.sections.filter((s) => s.number <= section.number).map(words).join(' ')
  // The person telling the story is there from the first line, even when nobody says their name.
  const named = (text: string) => all.filter((c) => isNamed(c.name, text) || /\btells\b/.test(c.who))
  const met = [...new Set([...named(here), ...named(before)])]
  const chosen = new Set((met.length ? met : all.slice(0, 2)).slice(0, 4))
  return all.filter((c) => chosen.has(c))
}

// "Mrs. Bennet" is met when the text says "Bennet": try the name, then its last word.
export function isNamed(name: string, text: string): boolean {
  const last = name.split(/\s+/).at(-1) ?? name
  return text.includes(name) || (last.length > 2 && text.includes(last))
}

// The light follows the reader's steer, read from its plain words.
export type Mood = 'plain' | 'soft' | 'storm' | 'strange'
export function moodOf(steer: string): Mood {
  if (/\b(angry|anger|fights?|runs?|shouts?|thrash|breaks?|storm|falls?|fire|hits?|cries|refuses?|steals?|argu\w+|trap|army|fever)\b/i.test(steer)) return 'storm'
  if (/\b(stranger|night|tonight|dark|secret|boat|letter|note|mask|dream|vanish(es)?|ghost|leaves?|lost|hidden|veil)\b/i.test(steer)) return 'strange'
  if (/\b(sorry|forgives?|tells?|mother|helps?|laughs?|friends?|home|gives?|shares?|hugs?|softens|promises|remembers)\b/i.test(steer)) return 'soft'
  return 'plain'
}

// Some steers bring in a person who is not in the cast yet. They walk on as an extra puppet.
export function guestFor(book: Book, steer: string): Actor | undefined {
  const who = /\b(stranger|visitor|mother|father|aunt|uncle|cousin|teacher|constable|clerk|landlady|old man|old woman|neighbour|friend)\b/i.exec(steer)?.[1]
  return who ? { id: 'guest', name: who, look: dress(book.id, 'guest', who, book.characters?.length ?? 0) } : undefined
}
