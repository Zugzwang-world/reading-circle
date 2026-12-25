// Whose side the reader has taken so far in this book, read back from what they saved on this device.
import type { Book, Character, Thought } from '../../engine/types'
import { say } from '../../engine/words'

const FORM = 'With {name}: {text}'
export const sideText = (name: string, text: string) => say(FORM, { name, text })

// A side is saved as one sentence, "With Phatik: ...", in the language the app was in. This finds the name and their words again.
function readSide(saved: string, people: Character[]): { who: Character; words: string } | undefined {
  for (const form of new Set([FORM, say(FORM)]))
    for (const who of people)
      for (const name of new Set([who.name, say(who.name)])) { // the name may have been saved in either script
        const [before, after = ''] = form.replace('{name}', name).split('{text}')
        if (saved.startsWith(before) && saved.endsWith(after)) return { who, words: saved.slice(before.length, saved.length - after.length).trim() }
      }
}

export type Side = { who: Character; words: string; section: string; number: number }
// The last side they took in each section, in the book's order.
export function sidesSoFar(book: Book, thoughts: Thought[]): Side[] {
  return book.sections.flatMap((section) => {
    const last = thoughts.filter((t) => t.bookId === book.id && t.sectionId === section.id && t.kind === 'view').flatMap((t) => readSide(t.text, book.characters ?? []) ?? []).at(-1)
    return last?.words ? [{ ...last, section: section.title, number: section.number }] : []
  })
}

// Their own words, cut at a word when they run long.
const brief = (words: string) => (words.length <= 84 ? words.replace(/[.।]$/, '') : `${words.slice(0, 84).replace(/\s+\S*$/, '')}…`)

// One line, and only once there are two sections to set side by side.
export function shiftLine(sides: Side[]): string | undefined {
  const now = sides.at(-1)
  if (!now || sides.length < 2) return
  const before = sides.filter((s) => s.who.id !== now.who.id).at(-1)
  if (before) return say('In “{then}” you stood with {first}: “{firstWords}”. By “{now}” it was {second}: “{secondWords}”.', {
    then: say(before.section), first: say(before.who.name), firstWords: brief(before.words), now: say(now.section), second: say(now.who.name), secondWords: brief(now.words) })
  return say('You have stood with {name} since “{then}”: “{firstWords}”. Most lately: “{secondWords}”.', {
    name: say(now.who.name), then: say(sides[0].section), firstWords: brief(sides[0].words), secondWords: brief(now.words) })
}
