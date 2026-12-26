// The talk about a book the reader brought. The app has not read it, so the questions are ones we wrote, and what
// stands beside their words is something else they said while reading, never a line of the book.
import { getReader, type OwnBook } from '../../engine/store'
import type { LangCode } from '../../engine/types'
import { say, wordsLang } from '../../engine/words'
import type { Reply, Source } from '../../stages/done/talk'
import { besideOf } from './beside'
import { sayInTalk, threadId } from './own-books'

export function ownTalk(book: OwnBook, lang: LangCode): Source {
  const { thoughts, finished } = getReader()
  const closed = finished[threadId(book.id)] ?? Infinity
  // Oldest first. What they say in this talk comes after the book was closed, so it is not among these.
  const earlier = thoughts.filter((t) => t.bookId === threadId(book.id) && t.by !== 'together' && t.at <= closed).sort((a, b) => a.at - b.at)
  // One for each answer. They suit any book and cannot give anything away.
  const questions = [
    say('Now that you have finished it, what is still on your mind?'),
    say('Which part of it would you tell a friend about first?'),
    say('Is there anything you see differently now than when you began it?'),
  ]
  // Each thing is shown once at most. With nothing left, nothing stands beside their words.
  const beside = (words: string, shown: string[]) => {
    const found = besideOf(words, earlier.filter((t) => t.text !== words && !shown.includes(t.text)))
    return found && { text: found.text, lang: found.lang, where: found.sectionId }
  }
  const reply = (turn: Omit<Reply, 'lang'>): Reply => ({ ...turn, lang: wordsLang() })

  return {
    key: `${threadId(book.id)} ${lang}`,
    partner: {
      open: async () => {
        const first = earlier.at(0)
        return reply({ said: first ? { text: first.text, lang: first.lang, where: first.sectionId } : null, say: null, ask: questions[0], beside: first && beside(first.text, []) })
      },
      answer: async (rounds, words) => {
        const next = questions.at(rounds.length)
        // The last word is theirs: two sentences of ours round the first and the last thing they said.
        const close = next ? null : `${say('You started here:')} “${rounds[0].words || rounds[1].words}”\n${say('And you came to this:')} “${words}”`
        return reply({ said: null, say: close, ask: next ?? null, beside: beside(words, rounds.flatMap((p) => [p.words, p.reply.beside?.text ?? ''])) })
      },
    },
    invite: say(earlier.length ? 'Before the next book, one short talk about all of this one. It starts from something you said.' : 'Before the next book, one short talk about all of this one.'),
    looking: say('Looking back over what you said'),
    placeholder: say('Say it in your own words'),
    voice: {},
    whose: (chapter) => say('You said this in {chapter}', { chapter }),
    under: (chapter) => say('What you said in {chapter}', { chapter }),
    tie: (words, language, by) => sayInTalk(book, words, by, language),
  }
}
