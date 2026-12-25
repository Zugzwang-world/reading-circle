// GET /api/question?book&section&lang
// One question about a section the reader has just finished, with the answer and the lines that prove it.
// Sarvam 105B writes it, Prism checks that the lines really bear the answer out, and Sarvam Translate carries it
// into the reader's language. When Sarvam cannot be asked, or nothing it writes passes our checks, the section's own
// ready question is used, and the trace says so.
//
// Visitors cannot spend credits: the section comes from our own shelf (no free text reaches the model), each warm
// server keeps its question in memory, and the CDN keeps the reply for a day.
import type { QuestionReply, TraceStep } from '../src/engine/api-types.js'
import { numberedLines } from '../src/engine/lines.js'
import type { Book, LangCode, Section } from '../src/engine/types.js'
import { askJson, isWrittenIn, realText } from '../lib/chat.js'
import { decide } from '../lib/prism.js'
import { Problem, englishName, findSection, readLang, serve } from '../lib/request.js'
import { CACHE_FOR_A_DAY, MissingKeyError, SarvamError, batchesOf, json, translateLines } from '../lib/sarvam.js'
import { cut, remember } from '../lib/trace.js'

const ROUNDS = 5 // how often we ask for a new question when Prism does not accept the first
// In testing, clear questions scored 0.9 or more and muddled ones about 0.6. Under WELL_PROVED we ask again;
// if nothing better comes, the best one over PROVED will do.
const WELL_PROVED = 0.8
const PROVED = 0.5
// A "why" needs lines that give the reason. Real reasons scored 0.82 or more in testing, ones the answer had pieced
// together itself 0.80 or less, so this errs on the side of asking something else.
const GIVES_REASON = 0.81
const ASKS_FOR_REASON = /\b(why|how)\b|क्यों|कैसे/i // our books are in English and Hindi

const SYSTEM = [
  'You write one question about a short section of a book, for someone who has just read it and will answer out loud.',
  'Use only the numbered lines you are given. Never use anything you know about the rest of the book.',
  'Ask about the moment the section turns on, not how it begins: why someone did something, or what they chose when it mattered. Avoid names, numbers and small details.',
  'It must have one clear answer that the lines state, short enough to say in one sentence.',
  'Ask "why" or "how" only when the lines themselves give the reason or the way. When they only say that something is so, ask "what", "who", "which" or "where" instead.',
  'The answer must be definite and tell something the question does not already say.',
  'If a careful reader could fairly give another answer from the same lines, ask something else.',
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

// Repeated after the lines: with a long section in between, the model sometimes forgot and sent back an empty object.
const ASK = 'Now reply with the JSON object: question, answer, line_numbers.'

const EXAMPLE = {
  user: [
    'Write in English.',
    'Book: "An example"',
    '[1] Meera found a stray kitten under the bench at the station.',
    '[2] It was shivering, and nobody else had stopped.',
    '[3] She let her train go, wrapped the kitten in her scarf and walked home.',
    ASK,
  ].join('\n'),
  reply: { question: 'Why did Meera let her train go?', answer: 'She stayed to take care of a cold kitten nobody else had stopped for.', line_numbers: [2, 3] },
}

// A reply that had to do without Sarvam is kept for minutes only, so the next reader may get the real thing.
const CACHE_FOR_MINUTES = { 'Cache-Control': 'public, max-age=0, s-maxage=300' }

type Question = { question: string; expected: string; lineIds: string[]; trace: TraceStep[] }

async function writeQuestion(book: Book, section: Section): Promise<Question> {
  const lines = numberedLines(section)
  const language = englishName(book.language)
  const trace: TraceStep[] = []
  const refused: string[] = [] // what we tell the model about its earlier questions
  let best: { score: number; question: Omit<Question, 'trace'> } | undefined

  for (let round = 0; round < ROUNDS; round++) {
    const { value, step } = await askJson({
      did: 'Wrote a question about this section',
      system: book.kind === 'scripture' ? `${SYSTEM} ${SCRIPTURE}` : SYSTEM,
      example: EXAMPLE,
      user: [`Write in ${language}.`, `Book: "${book.title}"`, ...lines.map((l) => `[${l.n}] ${l.text}`), ...refused, ASK].join('\n'),
      temperature: 0.5,
      check(raw) {
        const question = realText(raw.question, 'question', 160)
        const expected = realText(raw.answer, 'answer', 200)
        if (!question.includes('?')) throw new Error('it was not a question')
        if (/\b(the|this) (passage|text|section|lines?)\b/i.test(question + expected)) throw new Error('it talked about the text instead of the book')
        if (/[\u093e-\u094c]{2}/.test(question + expected)) throw new Error('a word was misspelt') // two Hindi vowel signs in a row
        if (!isWrittenIn(book.language, question)) throw new Error(`it was not in ${language}`)
        // Sometimes the numbers come as [3], sometimes as "[3]" or "lines 3 and 4", so we just read the digits.
        const numbers = (JSON.stringify(raw.line_numbers ?? '').match(/\d+/g) ?? []).map(Number)
        const proof = lines.filter((l) => numbers.includes(l.n)).slice(0, 3)
        if (proof.length === 0) throw new Error('it named no line that proves the answer')
        return { question, expected, proof }
      },
    })
    const { question, expected, proof } = value
    step.input = cut(lines.map((l) => l.text).join(' '))
    step.output = question
    trace.push(step)

    const { answers, step: check } = await decide(
      { lines: proof.map((l) => l.text), question, answer: expected },
      {
        // Being told that stomata sit under the leaf does not say why. These two only count for "why" and "how":
        // a plain "where" is allowed a plain answer.
        circular: {
          type: 'noul',
          instructions:
            'Is the answer circular: does it only repeat what the question already says, without a reason, a purpose or a way that the lines state?',
        },
        'gives the reason': {
          type: 'noul',
          instructions: 'Do the lines themselves say that this is the reason, or the way, the question asks for?',
          criteria: {
            true: 'The lines connect the two: they say this is why it happens or how it is done, or show someone doing it for that reason.',
            false:
              'The lines state facts next to each other and the answer joins them with its own "because", or the reason is not in the lines, or no reason is given.',
          },
        },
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
    const candidate = { question, expected, lineIds: proof.map((l) => l.id) }
    const score = answers.proved.noul ?? 0
    const asksForReason = ASKS_FOR_REASON.test(question)
    const isCircular = asksForReason && (answers.circular.noul ?? 1) >= 0.5
    const lacksReason = asksForReason && (answers['gives the reason'].noul ?? 0) < GIVES_REASON
    if (!isCircular && !lacksReason) {
      if (score >= WELL_PROVED) return { ...candidate, trace }
      if (score >= PROVED && score > (best?.score ?? 0)) best = { score, question: candidate }
    }
    // Tell the model what went wrong, so the next try is a different one.
    refused.push(
      isCircular || lacksReason
        ? `Do not ask: ${question} The lines do not give that reason. Ask what, who, which or where, and not why or how.`
        : `You asked: ${question} But the lines you named do not say the answer. Name the lines that say it, or ask something else.`,
    )
    const fault = isCircular ? 'only said the question again' : lacksReason ? 'gave a reason the lines do not give' : 'was not clearly proved by the lines'
    check.rejected = `The answer to "${cut(question, 120)}" ${fault}, so we asked for another question.`
  }
  if (best) return { ...best.question, trace }
  console.error(`No question for ${book.id}/${section.id}. ${trace.map((t) => t.rejected ?? '').join(' ')}`)
  throw new Problem(502, 'We could not find a good question for this section. Try again in a moment.')
}

// Why Sarvam's part is missing, in words that can follow "because".
function reason(err: unknown): string {
  if (err instanceof MissingKeyError) return 'the server has no Sarvam key yet'
  if (err instanceof SarvamError) return err.status === 429 || err.status === 503 ? 'Sarvam was busy' : 'Sarvam could not do it this time'
  if (err instanceof Error && err.name === 'TimeoutError') return 'Sarvam took too long'
  if (err instanceof TypeError) return 'Sarvam could not be reached' // what fetch throws when there is no connection
  if (err instanceof Problem || (err instanceof Error && err.message.startsWith('No usable reply'))) return 'nothing Sarvam wrote passed our checks'
  return 'something went wrong on our side'
}
const withoutSarvam = (did: string, section: Section, question: string): TraceStep => ({ product: 'This app', model: 'none', did, ms: 0, input: section.title, output: cut(question) })

// Scripture has no ready question, so there the error goes on to the reader.
function readyQuestion(section: Section, err: unknown): Question {
  if (!section.ask) throw err
  const { question, expected, proofLineId } = section.ask
  console.error(`Used the ready question for "${section.title}": ${err instanceof Error ? err.message : err}`)
  return { question, expected, lineIds: [proofLineId], trace: [withoutSarvam(`Used a question written ahead of time, because ${reason(err)}`, section, question)] }
}

// The piece of the page around the proof goes along to the translator and is then dropped. With it in view, names are
// spelt and things are called as they are on the page. On its own, the same boy came back under two spellings.
async function inLanguage(q: Question, book: Book, section: Section, to: LangCode): Promise<Question> {
  if (book.language === to) return q
  const around = batchesOf(section).find((batch) => batch.some((l) => l.id === q.lineIds[0])) ?? []
  const all = [...around.map((l) => l.text), q.question, q.expected]
  const { texts, step } = await translateLines(all, book.language, to, `Carried the question into ${englishName(to)}`, book.teller)
  const [question, expected] = texts.slice(-2)
  step.input = cut(q.question)
  step.output = cut(question)
  return { ...q, question, expected, trace: [...q.trace, step] }
}

export default serve({
  async GET(_request, url) {
    const { book, section } = findSection(url.searchParams.get('book'), url.searchParams.get('section'))
    const lang = readLang(url.searchParams.get('lang') ?? book.language)

    // For testing on our own machine only: ?fresh=1 writes a new question instead of using the remembered one.
    if (url.searchParams.get('fresh') && url.hostname === 'localhost') {
      const reply: QuestionReply = await inLanguage(await writeQuestion(book, section), book, section, lang)
      return json(reply)
    }
    // The original is remembered on its own, so every language asks the same question.
    const key = `question/${book.id}/${section.id}`
    let cache = CACHE_FOR_A_DAY
    const question = await remember(key, () => writeQuestion(book, section)).catch((err) => {
      cache = CACHE_FOR_MINUTES
      return readyQuestion(section, err)
    })
    const translate = () => inLanguage(question, book, section, lang)
    const reply: QuestionReply = await (cache === CACHE_FOR_A_DAY ? remember(`${key}/${lang}`, translate) : translate()).catch((err) => {
      cache = CACHE_FOR_MINUTES
      const left = withoutSarvam(`Left the question in ${englishName(book.language)}, because ${reason(err)}`, section, question.question)
      return { ...question, lang: book.language, trace: [...question.trace, left] }
    })
    return json(reply, 200, cache)
  },
})
