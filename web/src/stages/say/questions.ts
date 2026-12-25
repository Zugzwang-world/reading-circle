// The question for a section, asked for once and shared. The Read stage can call prefetchQuestion while the
// reader is still reading, so the companion is ready the moment they turn to it.
import { api } from '../../engine/api'
import type { QuestionReply } from '../../engine/api-types'
import { showTrace } from '../../engine/trace'
import type { LangCode } from '../../engine/types'

const asked = new Map<string, Promise<QuestionReply>>()

export function getQuestion(book: string, section: string, lang: LangCode): Promise<QuestionReply> {
  const key = `${book}/${section}/${lang}`
  const waiting = asked.get(key)
  if (waiting) return waiting
  const reply = api.question(book, section, lang).then((q) => {
    if (!q.question?.trim()) throw new Error('The question came back empty')
    showTrace(q.trace.some((s) => s.product === 'This app') ? 'Asked a question written ahead of time' : 'Wrote a question about this section', q.trace)
    return q
  })
  asked.set(key, reply)
  reply.catch(() => asked.delete(key)) // a failed try must not be remembered
  return reply
}
export const prefetchQuestion = (book: string, section: string, lang: LangCode) => {
  getQuestion(book, section, lang).catch(() => {})
}
