// The talk about a book from the shelf: Sarvam answers each pull with one exact line of the book.
import { api } from '../../engine/api'
import type { DiscussReply } from '../../engine/api-types'
import { addThought, getReader } from '../../engine/store'
import type { Book, LangCode, Section } from '../../engine/types'
import { say } from '../../engine/words'
import { knotKind, saidWhileReading, type Reply, type Source } from './talk'

export function shelfTalk(book: Book, section: Section, lang: LangCode): Source {
  const earlier = saidWhileReading(getReader(), book)
  const said = earlier.map(({ section, line, text }) => ({ section, line, text }))
  const titleOf = (id?: string) => book.sections.find((s) => s.id === id)?.title
  const lines = book.sections.reduce((n, s) => n + s.paragraphs.reduce((m, p) => m + p.lines.length, 0), 0)

  // The line is shown in the reader's language, with the book's own words under it when the two differ.
  const replyOf = (r: DiscussReply, title: string): Reply => {
    const original = book.sections.find((s) => s.id === r.sectionId)?.paragraphs.flatMap((p) => p.lines).find((l) => l.id === r.lineId)?.text
    const translated = original !== undefined && original !== r.line
    const from = earlier[r.said ?? -1]
    return {
      said: from ? { text: from.text, lang: from.lang, where: titleOf(from.section) } : null,
      say: r.say, ask: r.ask, lang,
      beside: { text: r.line, lang: translated ? lang : book.language, where: titleOf(r.sectionId) ?? '', original: translated ? { text: original, lang: book.language } : undefined },
      place: { sectionId: r.sectionId, lineId: r.lineId },
      trace: { title, steps: r.trace },
    }
  }

  return {
    key: `${book.id} ${lang}`,
    partner: {
      open: async () => replyOf(await api.discuss({ book: book.id, lang, said, rounds: [] }), 'Opened the talk from something you said'),
      answer: async (rounds, words) => {
        const before = rounds.map((p) => ({ words: p.words, say: p.reply.say, ask: p.reply.ask, section: p.reply.place!.sectionId, line: p.reply.place!.lineId }))
        return replyOf(await api.discuss({ book: book.id, lang, said, rounds: before, words }), 'Answered you with a line of the book')
      },
    },
    invite: say(book.part ? (said.length ? 'Before the next book, one short talk about what you read. It starts from something you said.' : 'Before the next book, one short talk about what you read.') : said.length ? 'Before the next book, one short talk about all of this one. It starts from something you said.' : 'Before the next book, one short talk about all of this one.'),
    looking: say(book.sections[0]?.chapter ? 'Looking through the parts you spoke about for a line that goes with this' : 'Looking through all {n} lines for the one that goes with this', { n: lines }),
    placeholder: say(book.kind === 'children' ? 'Your own thought. Leave the child out of it.' : 'Say it in your own words'),
    voice: { book, section },
    whose: (where) => say('You said this at “{section}”', { section: say(where) }),
    under: (where) => (where ? say(where) : ''),
    tie: (text, lang, by, reply) =>
      void addThought({ bookId: book.id, sectionId: reply?.place?.sectionId ?? section.id, lineId: reply?.place?.lineId, kind: knotKind(book), text, lang, by }),
  }
}
