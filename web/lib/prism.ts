// Sarvam Prism answers fixed questions about a piece of text with probabilities. It writes no text,
// so it is what we use to check things: an answer against the lines, or a recap against what was read.
import type { TraceStep } from '../src/engine/api-types.js'
import { sarvamJson } from './sarvam.js'
import { cut } from './trace.js'

const MODEL = 'sarvam-prism'

export type PrismQuestion =
  | { type: 'noul'; instructions: string; criteria?: { true: string; false: string } } // yes or no
  | { type: 'choice'; instructions: string; criteria: Record<string, string> } // pick one
  | { type: 'score'; instructions: string; criteria: string[] } // a scale, lowest first

export type PrismAnswer = {
  noul?: number // the probability of yes
  choice?: string
  score?: number
  probabilities?: Record<string, number>
}

// state is what to judge, questions are ours. Anything a reader typed belongs in state, never in the instructions.
export async function decide<Id extends string>(
  state: string | object,
  questions: Record<Id, PrismQuestion>,
  did: string,
): Promise<{ answers: Record<Id, PrismAnswer>; step: TraceStep }> {
  const { data, ms } = await sarvamJson('/v2/systemone', { model: MODEL, state, questions })
  const answers = data?.answers
  const ids = Object.keys(questions) as Id[]
  if (typeof answers !== 'object' || answers === null || ids.some((id) => !answers[id])) {
    throw new Error('Prism left a question unanswered')
  }
  const step: TraceStep = {
    product: 'Sarvam Prism',
    model: MODEL,
    did,
    ms,
    input: cut(typeof state === 'string' ? state : JSON.stringify(state)),
    numbers: numbersOf(ids, answers),
  }
  return { answers, step }
}

// The probabilities as one flat list. With several questions, an option's name is joined to its question's.
function numbersOf(ids: string[], answers: Record<string, PrismAnswer>): Record<string, number> {
  const numbers: Record<string, number> = {}
  for (const id of ids) {
    const a = answers[id]
    if (typeof a.noul === 'number') numbers[id] = a.noul
    else if (typeof a.score === 'number') numbers[id] = a.score
    else for (const [option, p] of Object.entries(a.probabilities ?? {})) numbers[ids.length > 1 ? `${id}: ${option}` : option] = p
  }
  return numbers
}
