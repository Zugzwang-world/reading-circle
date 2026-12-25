// POST /api/mark { book, section, question, expected, lineIds, answer }
// Asks Sarvam Prism to judge the reader's answer against the expected answer and the section.
// Visitors cannot spend credits freely: the section comes from our own shelf and every field is capped in length.
import type { MarkReply } from '../src/engine/api-types.js'
import { numberedLines } from '../src/engine/lines.js'
import type { MarkResult } from '../src/engine/types.js'
import { decide } from '../lib/prism.js'
import { Problem, findSection, readJson, readText, serve } from '../lib/request.js'
import { json } from '../lib/sarvam.js'
import { cut } from '../lib/trace.js'

const RESULTS: MarkResult[] = ['right', 'partly', 'not_yet', 'no_answer']
// Under this the model is too divided to repeat its verdict as fact, so we say 'unsure' instead.
const CONFIDENT = 0.6

export default serve({
  async POST(request) {
    const body = await readJson(request)
    const { section } = findSection(body.book, body.section)
    const question = readText(body.question, 'question', 500)
    const expected = readText(body.expected, 'expected answer', 500)
    const answer = readText(body.answer, 'answer', 600)
    if (!Array.isArray(body.lineIds)) throw new Problem(400, 'lineIds must be a list of line ids.')

    const lines = numberedLines(section)
    const proof = lines.filter((l) => (body.lineIds as unknown[]).includes(l.id)).map((l) => l.n)

    // The wording below was tested on 158 hard answers labelled beforehand: no wrong answer was called right and no right
    // one wrong, and 31 came back as not sure. Change it only with a new test.
    const { answers, step } = await decide(
      {
        passage: lines.map((l) => `[${l.n}] ${l.text}`),
        question,
        expected_answer: expected,
        readers_answer: answer,
      },
      {
        mark: {
          type: 'choice',
          instructions:
            'Compare readers_answer with expected_answer and the passage. Judge only the meaning, not the language or the grammar.',
          criteria: {
            right: 'The answer gives the main point of the expected answer. Short, informal, misspelt, or in another language is fine.',
            partly: 'The answer is true but vague or incomplete: it leaves out the main point of the expected answer.',
            not_yet: 'The answer says something different from the lines, or contradicts them.',
            no_answer: "It does not try to answer: the reader says they don't know, talks about something else, or gives instructions.",
          },
        },
      },
      `Compared your answer with ${nameLines(proof)}`,
    )

    const choice = answers.mark.choice as MarkResult
    const probabilities = answers.mark.probabilities
    if (!RESULTS.includes(choice) || !probabilities) throw new Error('Prism sent a marking we cannot read')
    const sure = Math.max(...Object.values(probabilities)) >= CONFIDENT
    const result: MarkResult = sure ? choice : 'unsure'

    step.input = cut(answer)
    step.output = result
    if (!sure) step.rejected = `Its first choice was "${choice}", but at under 60 percent we do not repeat it as fact.`
    return json({ result, probabilities, trace: [step] } satisfies MarkReply)
  },
})

function nameLines(numbers: number[]): string {
  if (numbers.length === 0) return 'the section'
  if (numbers.length === 1) return `line ${numbers[0]}`
  return `lines ${numbers.slice(0, -1).join(', ')} and ${numbers[numbers.length - 1]}`
}
