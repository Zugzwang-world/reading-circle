// The question for a section, asked for once and shared. The Read stage can call prefetchQuestion while the
// reader is still reading, so the companion is ready the moment they turn to it.
import { getSection } from '../../books'
import { api } from '../../engine/api'
import type { QuestionReply } from '../../engine/api-types'
import { showTrace } from '../../engine/trace'
import type { LangCode } from '../../engine/types'

const asked = new Map<string, Promise<QuestionReply>>()

// With no word from the server, the question that came with the book is asked, in the book's own language.
// Scripture has none, so there the reader is told and goes on without it.
function readyQuestion(book: string, section: string): QuestionReply | undefined {
  const found = getSection(book, section)
  if (!found?.section.ask) return undefined
  const { question, expected, proofLineId } = found.section.ask
  return {
    question, expected, lineIds: [proofLineId], lang: found.book.language,
    trace: [{ product: 'This app', model: 'none', did: 'Used a question written ahead of time, because Sarvam could not be reached', ms: 0, input: found.section.title, output: question }],
  }
}

export function getQuestion(book: string, section: string, lang: LangCode): Promise<QuestionReply> {
  const key = `${book}/${section}/${lang}`
  const waiting = asked.get(key)
  if (waiting) return waiting
  const reply = api.question(book, section, lang).then((q) => {
    if (!q.question?.trim()) throw new Error('The question came back empty')
    showTrace(q.trace.some((s) => s.product === 'This app') ? 'Asked a question written ahead of time' : 'Wrote a question about this section', q.trace)
    return q
  })
  const forget = () => { asked.delete(key) }
  const answered = reply.catch((err) => {
    const ready = readyQuestion(book, section)
    if (!ready) throw err
    // It stands until the connection is back. Then Sarvam is asked again, by whoever opens this section next.
    if (navigator.onLine) forget()
    else addEventListener('online', forget, { once: true })
    showTrace('Asked a question written ahead of time', ready.trace)
    return ready
  })
  asked.set(key, answered)
  answered.catch(forget) // a failed try must not be remembered
  return answered
}
export const prefetchQuestion = (book: string, section: string, lang: LangCode) => {
  getQuestion(book, section, lang).catch(() => {})
}
