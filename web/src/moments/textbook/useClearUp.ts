// Asks which few threads of the section's map clear up this reader's answer.
// The map itself is fixed and checked; the server only chooses from it. If it cannot, the whole map is shown.
import { useEffect, useState } from 'react'
import { api } from '../../engine/api'
import type { DiagramReply } from '../../engine/api-types'
import { showTrace } from '../../engine/trace'
import type { AnswerRecord, Book, LangCode, Section } from '../../engine/types'

export type ClearUp = { state: 'asking' } | { state: 'chosen'; arrowIds: string[]; note: string | null } | { state: 'whole' }

// One request per answer, even if the screen is opened twice.
const asked = new Map<string, Promise<DiagramReply>>()
const PATIENCE = 14_000

export function useClearUp(book: Book, section: Section, answer: AnswerRecord | undefined, lang: LangCode): ClearUp {
  const needed = !!answer && answer.result !== 'right' && !!section.moment?.map
  const [clearUp, setClearUp] = useState<ClearUp>({ state: needed ? 'asking' : 'whole' })
  useEffect(() => {
    if (!needed) { setClearUp({ state: 'whole' }); return }
    let here = true
    setClearUp({ state: 'asking' })
    const key = [book.id, section.id, answer.at, lang].join('|')
    let reply = asked.get(key)
    if (!reply) {
      reply = api.diagram({ book: book.id, section: section.id, question: answer.question, answer: answer.answer, lang })
      asked.set(key, reply)
      reply.then((r) => showTrace('Chose the threads for your answer', r.trace), () => asked.delete(key))
    }
    // Once the whole map is up it stays up: a late reply must not take threads away from under the reader.
    const wait = setTimeout(() => { here = false; setClearUp({ state: 'whole' }) }, PATIENCE)
    reply.then((r) => {
      if (!here) return
      const known = new Set(section.moment?.map?.arrows.map((a) => a.id))
      const arrowIds = [...new Set(r.arrowIds)].filter((id) => known.has(id))
      setClearUp(arrowIds.length ? { state: 'chosen', arrowIds, note: r.note } : { state: 'whole' })
    }, () => here && setClearUp({ state: 'whole' })).finally(() => clearTimeout(wait))
    return () => { here = false; clearTimeout(wait) }
  }, [needed, book.id, section.id, answer?.at, lang])
  return clearUp
}
