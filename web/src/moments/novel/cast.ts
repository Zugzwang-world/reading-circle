// Who is on the stage, and what the steer asks of it.
import type { Book, Character, Section } from '../../engine/types'
import { dress, type Look } from './wardrobe.js'

export type Actor = { id: string; name: string; called?: string[]; look: Look }

// A puppet is dressed by its place in the book's own list of people, so it looks the same in every section.
export const actorFor = (book: Book, person: Character): Actor =>
  ({ id: person.id, name: person.name, called: person.called, look: dress(book.id, person.id, person.who, Math.max(0, book.characters?.indexOf(person) ?? 0)) })

// Only people the reader has met: named in this section or an earlier one. This section's people come first
// when there are too many for the stage. Everyone then stands in the book's own order.
export function castSoFar(book: Book, section: Section): Character[] {
  const all = book.characters ?? []
  const words = (s: Section) => s.paragraphs.flatMap((p) => p.lines.map((l) => l.text)).join(' ')
  const here = words(section)
  const before = book.sections.filter((s) => s.number <= section.number).map(words).join(' ')
  // The person telling the story is there from the first line, even when nobody says their name.
  const named = (text: string) => all.filter((c) => isNamed(c, text) || /\btells\b/.test(c.who))
  const speaking = all.filter((c) => c.speaksIn?.includes(section.id))
  const met = [...new Set([...speaking, ...named(here), ...named(before)])]
  const chosen = new Set((met.length ? met : all.slice(0, 2)).slice(0, 4))
  return all.filter((c) => chosen.has(c))
}

// Where the text first names someone, or -1. A person is named by their whole name, by what a book also calls
// them (a first name, "the Queen"), or, where it lists nothing, by the last word of the name. "Mr Bennet" is
// "Mr. Bennet". In a reader's own words, typed or spoken, capitals do not matter.
export function namedAt(person: { name: string; called?: string[] }, text: string, anyCase = false): number {
  const last = person.name.split(/\s+/).at(-1)!
  const forms = [person.name, ...(person.called ?? (last.length > 2 ? [last] : []))]
  const plain = (words: string) => words.replace(/\b(Mr|Mrs|Dr)\./g, '$1')
  const whole = new RegExp(`(?<![\\p{L}\\p{M}])(?:${forms.map(plain).join('|')})s?(?![\\p{L}\\p{M}])`, anyCase ? 'iu' : 'u')
  return whole.exec(plain(text))?.index ?? -1
}
export const isNamed = (person: { name: string; called?: string[] }, text: string, anyCase = false) => namedAt(person, text, anyCase) >= 0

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
