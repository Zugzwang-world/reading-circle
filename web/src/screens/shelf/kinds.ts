// The six kinds of book, in shelf order, and the one thing each kind does that the others do not.
import type { Book, Kind } from '../../engine/types'

export const kinds: { kind: Kind; name: string; moment: string }[] = [
  { kind: 'novel', name: 'Novel', moment: 'Take the story somewhere' },
  { kind: 'scripture', name: 'Scripture', moment: 'One verse, many readers' },
  { kind: 'textbook', name: 'Textbook', moment: 'A picture of what you missed' },
  { kind: 'children', name: 'Children’s', moment: 'Draw what you saw' },
  { kind: 'language', name: 'Hindi stories', moment: 'What the line really means' },
  { kind: 'selfhelp', name: 'Self-help', moment: 'Try it, then tell' },
]

export const kindOf = (kind: Kind) => kinds.find((k) => k.kind === kind)!

// Books of one kind hang next to each other. Inside a kind they keep the order they were added in.
export const inShelfOrder = (books: Book[]): Book[] => kinds.flatMap((k) => books.filter((b) => b.kind === k.kind))
