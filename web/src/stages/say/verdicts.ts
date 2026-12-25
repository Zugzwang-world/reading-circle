// What the companion says after comparing an answer with the text, and what the next button is called.
import type { MarkReply } from '../../engine/api-types'
import type { Kind, MarkResult } from '../../engine/types'
import type { SoundName } from '../../ui/sound'

// shown = the reader asked to see the line instead of answering; unreachable = the check did not come back.
// on_page = the page does say it, but nobody is sure that it is the whole answer. It is kept as "unsure".
export type Outcome = MarkResult | 'on_page' | 'shown' | 'unreachable'
export const outcomeOf = (reply: MarkReply): MarkResult | 'on_page' => (reply.borneOut ? 'on_page' : reply.result)

export const verdicts: Record<Outcome, { words: string; sound: SoundName; tryAgain?: string }> = {
  right: { words: 'Yes. The book bears you out.', sound: 'right' },
  partly: { words: 'Partly. There is more in this line.', sound: 'pluck', tryAgain: 'Add to my answer' },
  not_yet: { words: 'Not quite. Look at this line again.', sound: 'notyet', tryAgain: 'Try again' },
  no_answer: { words: "That's fine. This line will help.", sound: 'pluck', tryAgain: 'Try again' },
  unsure: { words: "I'm not sure about this one. You compare it with the line.", sound: 'pluck', tryAgain: 'Say it another way' },
  on_page: { words: "What you said is in the book. I'm not sure it is the whole answer, so compare it with this line.", sound: 'pluck', tryAgain: 'Add to my answer' },
  shown: { words: 'Here is the line I was asking about.', sound: 'pluck' },
  unreachable: { words: 'I could not check that just now. You compare it with the line.', sound: 'pluck' },
}

const next: Record<Kind, string> = {
  scripture: 'See how others read it',
  novel: 'Take the story somewhere',
  textbook: 'See what you missed',
  children: 'Draw it',
  language: 'What the line really means',
  selfhelp: 'Try it',
}
export const nextLabel = (kind: Kind, outcome?: Outcome) => (kind === 'textbook' && (outcome === 'right' || outcome === undefined) ? 'See the whole picture' : next[kind])
