// What could happen next in a book that has no hand-written choices. It is asked for while the reader is still
// answering the question, so the choices are there when the theatre opens, and asked only once for each section.
import { api } from '../../engine/api'
import type { SteersReply } from '../../engine/api-types'
import type { Book, LangCode, Section } from '../../engine/types'

const asked = new Map<string, Promise<SteersReply>>()

/** Choices written by hand always win, and only a novel out of copyright may be continued at all. */
export const wantsSteers = (book: Book, section: Section) => book.kind === 'novel' && book.credit.licence === 'Public domain' && !section.moment?.steers?.length

export function steersFor(book: Book, section: Section, lang: LangCode): Promise<SteersReply> {
  const key = `${book.id}/${section.id}/${lang}`
  let reply = asked.get(key)
  if (!reply) {
    reply = api.steers(book.id, section.id, lang)
    asked.set(key, reply)
    // A failure, or a list with one choice or none, is not kept, so the theatre can ask once more.
    reply.then((r) => { if (r.steers.length < 2) asked.delete(key) }, () => asked.delete(key))
  }
  return reply
}
