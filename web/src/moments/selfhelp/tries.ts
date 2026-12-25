// A small thing the reader said they would try. While it is open it is a loose thread (kind "try").
// When they say what happened, the loose thread is taken down and a knot with both halves takes its place.
import { addThought, removeThought } from '../../engine/store'
import type { LangCode, Thought } from '../../engine/types'
import { say } from '../../engine/words'

type Place = { bookId: string; sectionId: string; lang: LangCode }

// The one from this section first, because a reminder may have brought them back to it. Otherwise the newest in the book.
export function openTry(thoughts: Thought[], bookId: string, sectionId: string): Thought | undefined {
  const open = thoughts.filter((t) => t.kind === 'try' && t.bookId === bookId)
  return open.filter((t) => t.sectionId === sectionId).at(-1) ?? open.at(-1)
}

export const whens = ['Right after this', 'Tonight', 'Tomorrow morning', 'Some time this week']

// "Pick one worry to put down until breakfast (tonight)". The time is left out when the words already say it.
export function hangTry(place: Place, text: string, when: string, by: 'voice' | 'typing') {
  const plain = text.trim().replace(/[.।]+$/, '')
  const time = when.toLowerCase()
  return addThought({ ...place, kind: 'try', text: plain.toLowerCase().includes(time) ? plain : `${plain} (${time})`, by })
}

export function tieTry(open: Thought, happened: string, lang: LangCode, by: 'voice' | 'typing') {
  addThought({ bookId: open.bookId, sectionId: open.sectionId, kind: 'note', text: say('I tried this: {what}. {happened}', { what: open.text, happened }), lang, by })
  removeThought(open.id)
}

export const letGo = (open: Thought) => removeThought(open.id)
