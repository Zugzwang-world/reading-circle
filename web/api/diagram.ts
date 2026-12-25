// POST /api/diagram { book, section, question, answer, lang }
// The section carries a map of its facts, fixed ahead of time and checked against its lines. Sarvam never draws: Prism only chooses which
// arrows clear up this reader's answer, and Sarvam 105B says it in one sentence that Prism then checks.
import type { DiagramReply, TraceStep } from '../src/engine/api-types.js'
import { numberedLines } from '../src/engine/lines.js'
import type { LangCode } from '../src/engine/types.js'
import { askJson, isWrittenIn, realText } from '../lib/chat.js'
import { decide } from '../lib/prism.js'
import { Problem, englishName, findSection, readJson, readLang, readText, serve } from '../lib/request.js'
import { json } from '../lib/sarvam.js'
import { cut, named } from '../lib/trace.js'

const SHOW_AT = 0.5 // an arrow is shown when Prism is at least this sure the reader needs it
const MOST_ARROWS = 4
const NOTE_TRUE_AT = 0.85 // under this the sentence is thrown away
const NOTE_TRIES = 2

const SYSTEM = [
  'A reader has mixed something up about a passage they just read.',
  'In one short, kind sentence, tell them what is true and how it differs from what they said.',
  'Speak to them as "you", or only about the subject. Never write "the reader" or "you are wrong".',
  'Use only the facts given. Add no other fact, no praise and no blame.',
  'Reply in JSON: {"note": "..."}',
].join(' ')

const EXAMPLE = {
  user: 'Question: Why does the moon shine?\nThe reader said: It burns like the sun.\nFacts from the book:\n- The sun lights up the moon\n\nWrite in English.',
  reply: { note: 'The moon does not burn; it shines because the sun lights it up.' },
}

export default serve({
  POST: async (request) => {
    const body = await readJson(request)
    const { book, section } = findSection(body.book, body.section)
    const question = readText(body.question, 'question', 300)
    const answer = readText(body.answer, 'answer', 600)
    const lang = readLang(body.lang)
    const map = section.moment?.map
    if (!map) throw new Problem(400, 'This section has no map.')

    // Labels begin with a capital on the picture. Inside a sentence only a name keeps it.
    const label = new Map(map.boxes.map((b) => [b.id, book.names.some((name) => b.label.startsWith(name)) ? b.label : b.label[0].toLowerCase() + b.label.slice(1)]))
    const facts = new Map(map.arrows.map((a) => [a.id, `${label.get(a.from)} ${a.verb} ${label.get(a.to)}`]))
    const passage = numberedLines(section).map((l) => l.text)

    const { answers, step } = await decide(
      { passage, question, readers_answer: answer },
      Object.fromEntries(
        [...facts].map(([id, fact]) => [
          id,
          { type: 'noul' as const, instructions: `The reader's answer is wrong or incomplete. Is this fact one of the few the reader must see to understand the right answer to the question: "${fact}"?` },
        ]),
      ),
      `Chose from ${facts.size} checked facts the ones that clear up this answer`,
    )
    named(step, Object.fromEntries([...facts].map(([id, fact]) => [id, cut(fact, 70)])))
    const ranked = [...facts.keys()].sort((a, b) => (answers[b].noul ?? 0) - (answers[a].noul ?? 0))
    const sure = ranked.filter((id) => (answers[id].noul ?? 0) >= SHOW_AT).slice(0, MOST_ARROWS)
    const arrowIds = sure.length > 0 ? sure : ranked.slice(0, 1)

    const trace: TraceStep[] = [step]
    const note = await writeNote({ passage, question, answer, lang, facts: arrowIds.map((id) => facts.get(id)!) }, trace)
    const reply: DiagramReply = { arrowIds, note, trace }
    return json(reply)
  },
})

type NoteAsk = { passage: string[]; question: string; answer: string; lang: LangCode; facts: string[] }

// The picture is right without the sentence, so when no sentence passes the check we show none.
async function writeNote(ask: NoteAsk, trace: TraceStep[]): Promise<string | null> {
  for (let attempt = 0; attempt < NOTE_TRIES; attempt++) {
    try {
      const { value: note, step } = await askJson({
        system: SYSTEM,
        example: EXAMPLE,
        user: `Question: ${ask.question}\nThe reader said: ${ask.answer}\nFacts from the book:\n${ask.facts.map((f) => `- ${f}`).join('\n')}\n\nWrite in ${englishName(ask.lang)}.`,
        did: 'Wrote one sentence from those facts',
        temperature: 0.2,
        maxTokens: 400,
        check: (raw) => {
          const text = realText(raw.note, 'note', 400)
          if (!isWrittenIn(ask.lang, text)) throw new Error(`the note was not in ${englishName(ask.lang)}`)
          if (/\breader\b|\bwrong\b/i.test(text)) throw new Error('the note was not kind')
          return text
        },
      })
      const checked = await decide(
        { passage: ask.passage, question: ask.question, readers_answer: ask.answer, note },
        { true: { type: 'noul', instructions: 'Is everything the note tells the reader correct according to the passage?' } },
        'Checked that sentence against the passage',
      )
      named(checked.step, { true: 'the sentence is true to the passage' })
      const sure = checked.answers.true.noul ?? 0
      trace.push(step, checked.step)
      if (sure >= NOTE_TRUE_AT) return note
      checked.step.rejected = `Thrown away: only ${Math.round(sure * 100)}% sure it is true to the passage`
    } catch (err) {
      // The arrows are already chosen and correct; a failed sentence must not lose them.
      console.error(err instanceof Error ? err.message : err)
      return null
    }
  }
  return null
}
