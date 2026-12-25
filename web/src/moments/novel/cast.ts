// Who is on the stage and what they look like. A puppet's look comes from the plain words in the book's
// own note on that character, and a seed made from their name settles the rest, so it is the same every time.
import type { Book, Character, Section } from '../../engine/types'

export type Look = {
  size: number
  head: 'tuft' | 'topknot' | 'cap' | 'turban' | 'bun' | 'braid'
  dress: 'dhoti' | 'sari' | 'coat'
  beard: boolean
  cloth: string
  sash: string
  pattern: number
}
export type Actor = { id: string; name: string; look: Look }

const dyes = ['var(--madder)', 'var(--teal)', 'var(--leaf)', 'var(--lac)', 'var(--indigo-500)', 'var(--walnut)']

export function seedOf(text: string): number {
  let h = 2166136261
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0)!, 16777619)
  return h >>> 0
}

// place keeps two puppets on the same stage from sharing a colour or a headdress.
export function lookOf(name: string, who: string, place: number): Look {
  const seed = seedOf(name)
  const woman = /\b(she|her|mother|aunt|wife|sister|girl|grandmother|daughter|queen|lady|woman|widow|granny)\b/i.test(who)
  const child = /\b(boys?|girl|brother|sister|son|child|young(er)?|grandson|orphan)\b/i.test(who)
  const old = /\b(old|elder|grandmother|grandfather|granny)\b/i.test(who)
  const heads: Look['head'][] = woman ? ['bun', 'braid'] : child ? ['tuft', 'cap', 'topknot'] : ['turban', 'cap', 'topknot']
  return {
    size: (child ? 0.88 : 1) + ((seed >> 4) % 5) * 0.015,
    head: heads[(seed + place) % heads.length],
    dress: woman ? 'sari' : child ? 'dhoti' : seed % 2 ? 'coat' : 'dhoti',
    beard: !woman && !child && (old || seed % 3 === 0),
    cloth: dyes[place % dyes.length],
    sash: dyes[(place + 2 + (seed % 2)) % dyes.length],
    pattern: (seed + place) % 3,
  }
}

// Only people the reader has met: named in this section or an earlier one. This section's people come first.
export function castSoFar(book: Book, section: Section): Character[] {
  const all = book.characters ?? []
  const words = (s: Section) => s.paragraphs.flatMap((p) => p.lines.map((l) => l.text)).join(' ')
  const here = words(section)
  const before = book.sections.filter((s) => s.number <= section.number).map(words).join(' ')
  // The person telling the story is there from the first line, even when nobody says their name.
  const named = (text: string) => all.filter((c) => isNamed(c.name, text) || /\btells\b/.test(c.who))
  const met = [...new Set([...named(here), ...named(before)])]
  return (met.length ? met : all.slice(0, 2)).slice(0, 4)
}

// "Mrs. Bennet" is met when the text says "Bennet": try the name, then its last word.
export function isNamed(name: string, text: string): boolean {
  const last = name.split(/\s+/).at(-1) ?? name
  return text.includes(name) || (last.length > 2 && text.includes(last))
}

// The light follows the reader's steer, read from its plain words.
export type Mood = 'plain' | 'soft' | 'storm' | 'strange'
export function moodOf(steer: string): Mood {
  if (/\b(angry|anger|fight|runs?|shouts?|thrash|breaks?|storm|falls?|fire|hits?|cries|refuses?|steals?)\b/i.test(steer)) return 'storm'
  if (/\b(stranger|night|dark|secret|boat|letter|dream|vanish(es)?|ghost|leaves?|lost)\b/i.test(steer)) return 'strange'
  if (/\b(sorry|forgives?|tells?|mother|helps?|laughs?|friends?|home|gives?|shares?|hugs?)\b/i.test(steer)) return 'soft'
  return 'plain'
}

// Some steers bring in a person who is not in the cast yet. They walk on as an extra puppet.
export function guestFor(steer: string, place: number): Actor | undefined {
  const who = /\b(stranger|visitor|mother|father|aunt|uncle|teacher|old man|old woman|neighbour|policeman|friend)\b/i.exec(steer)?.[1]
  return who ? { id: 'guest', name: who, look: lookOf(who, who, place) } : undefined
}
