// GET /api/question?book&section&lang
// One question about a section the reader has just finished, with the answer and the lines that prove it.
// Sarvam 105B writes it, Prism checks that the lines really bear the answer out, and Sarvam Translate carries it
// into the reader's language.
//
// Visitors cannot spend credits: the section comes from our own shelf (no free text reaches the model), each warm
// server keeps its question in memory, and the CDN keeps the reply for a day.
import type { QuestionReply, TraceStep } from '../src/engine/api-types.js'
import { numberedLines } from '../src/engine/lines.js'
import type { Book, LangCode, Section } from '../src/engine/types.js'
import { askJson, isWrittenIn, realText } from '../lib/chat.js'
import { decide } from '../lib/prism.js'
import { Problem, englishName, findSection, readLang, serve } from '../lib/request.js'
import { CACHE_FOR_A_DAY, json, translateLines } from '../lib/sarvam.js'
import { cut, remember } from '../lib/trace.js'

const ROUNDS = 3 // how often we ask for a new question when Prism does not accept the first
const PROVED = 0.5

const SYSTEM = [
  'You write one question about a short section of a book, for someone who has just read it and will answer out loud.',
  'Use only the numbered lines you are given. Never use anything you know about the rest of the book.',
  'Best is a question about why someone did something, or what they chose when it mattered. Avoid names, numbers and small details.',
  'It must have one clear answer that the lines state, short enough to say in one sentence.',
  'Keep the question under 16 words, in short everyday words a friend would use.',
  'Do not give the answer away in the question, and do not mention "the passage", "the text" or line numbers.',
  'Reply with a JSON object: question, answer (one short sentence in your own words),',
  'line_numbers (the one to three lines that prove the answer).',
].join(' ')

const SCRIPTURE = [
  'This is scripture. Ask only about what is said in the lines: who speaks, what is asked, what is said or compared.',
  'Put it as a question about the speaker: "What does the speaker ask ...", "Where does the speaker say ...".',
  'Never ask what a line means or teaches or what anyone should do, and never explain it in the answer.',
].join(' ')

const EXAMPLE = {
  user: [
    'Write in English.',
    'Book: "An example"',
    '[1] Meera found a stray kitten under the bench at the station.',
    '[2] It was shivering, and nobody else had stopped.',
    '[3] She let her train go, wrapped the kitten in her scarf and walked home.',
  ].join('\n'),
  reply: { question: 'Why did Meera let her train go?', answer: 'She stayed to take care of a cold kitten nobody else had stopped for.', line_numbers: [2, 3] },
}

type Question = { question: string; expected: string; lineIds: string[]; trace: TraceStep[] }

async function writeQuestion(book: Book, section: Section): Promise<Question> {
  const lines = numberedLines(section)
  const language = englishName(book.language)
  const trace: TraceStep[] = []

  for (let round = 0; round < ROUNDS; round++) {
    const { value, step } = await askJson({
      did: 'Wrote a question about this section',
      system: book.kind === 'scripture' ? `${SYSTEM} ${SCRIPTURE}` : SYSTEM,
      example: EXAMPLE,
      user: [`Write in ${language}.`, `Book: "${book.title}"`, ...lines.map((l) => `[${l.n}] ${l.text}`)].join('\n'),
      temperature: 0.5,
      check(raw) {
        const question = realText(raw.question, 'question', 160)
        const expected = realText(raw.answer, 'answer', 200)
        if (!question.includes('?')) throw new Error('it was not a question')
        if (!isWrittenIn(book.language, question)) throw new Error(`it was not in ${language}`)
        // Sometimes the numbers come as [3], sometimes as "[3]" or "lines 3 and 4", so we just read the digits.
        const numbers = (JSON.stringify(raw.line_numbers ?? '').match(/\d+/g) ?? []).map(Number)
        const proof = lines.filter((l) => numbers.includes(l.n)).slice(0, 3)
        if (proof.length === 0) throw new Error('it named no line that proves the answer')
        return { question, expected, proof }
      },
    })
    trace.push(step)

    const { question, expected, proof } = value
    const { answers, step: check } = await decide(
      { lines: proof.map((l) => l.text), question, answer: expected },
      {
        proved: {
          type: 'noul',
          instructions: 'Do the lines alone show that this answer to the question is true?',
          criteria: { true: 'The lines say it, or it follows directly from them.', false: 'The lines do not say it, or say something else.' },
        },
      },
      `Checked that ${proof.length === 1 ? `line ${proof[0].n} proves` : `lines ${proof.map((l) => l.n).join(', ')} prove`} the answer`,
    )
    check.input = cut(expected)
    trace.push(check)
    if ((answers.proved.noul ?? 0) >= PROVED) return { question, expected, lineIds: proof.map((l) => l.id), trace }
    check.rejected = `The lines did not prove the answer to "${cut(question, 120)}", so we asked for another question.`
  }
  throw new Problem(502, 'We could not find a good question for this section. Try again in a moment.')
}

async function inLanguage(q: Question, from: LangCode, to: LangCode): Promise<Question> {
  if (from === to) return q
  const { texts, step } = await translateLines([q.question, q.expected], from, to, `Carried the question into ${englishName(to)}`)
  return { ...q, question: texts[0], expected: texts[1], trace: [...q.trace, step] }
}

export default serve({
  async GET(_request, url) {
    const { book, section } = findSection(url.searchParams.get('book'), url.searchParams.get('section'))
    const lang = readLang(url.searchParams.get('lang') ?? book.language)

    // For testing on our own machine only: ?fresh=1 writes a new question instead of using the remembered one.
    if (url.searchParams.get('fresh') && !process.env.VERCEL) {
      return json((await inLanguage(await writeQuestion(book, section), book.language, lang)) satisfies QuestionReply)
    }
    // The original is remembered on its own, so every language asks the same question.
    const key = `question/${book.id}/${section.id}`
    const reply: QuestionReply = await remember(`${key}/${lang}`, async () =>
      inLanguage(await remember(key, () => writeQuestion(book, section)), book.language, lang),
    )
    return json(reply, 200, CACHE_FOR_A_DAY)
  },
})
