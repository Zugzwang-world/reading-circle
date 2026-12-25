// POST /api/own { title, author, chapter, said, lang }
// One question about a book the app does not hold. The model may know the book well, and a spoiler would ruin it,
// so the title and chapter are never sent: the model sees only the reader's own sentences. It cannot give away
// a book it was not told about. Prism then checks that the question adds nothing the reader did not say.
import type { OwnReply, TraceStep } from '../src/engine/api-types.js'
import type { LangCode } from '../src/engine/types.js'
import { askJson, isWrittenIn, realText } from '../lib/chat.js'
import { decide } from '../lib/prism.js'
import { englishName, readJson, readLang, readText, serve } from '../lib/request.js'
import { json, translateSpeech } from '../lib/sarvam.js'

const MOST_SAID = 6
const TRIES = 3
// Measured on 32 questions sorted beforehand: the 18 that gave something away scored 0.69 or more, the 14 clean ones 0.57 or less.
const LEAKS_AT = 0.6

// For when nothing has been said yet, or no question passes. Each one works for any book.
const SAFE_QUESTIONS = [
  'What is still in your mind from this chapter?',
  'Which moment would you tell a friend about first?',
  'Who did you find yourself siding with, and when did that start?',
  'Where did you slow down, or want to read a line again?',
  'What do you want to find out next?',
  'If you could ask someone in this chapter one thing, what would it be?',
]

const SYSTEM = [
  'A reader is telling you about a book. You have not read it. All you know is what the reader said.',
  'Pick one thing they said, the latest if you can, and ask them to say more about it: why it struck them, what they pictured, what it reminded them of, or what they think of it now.',
  'If a name seems familiar to you, use nothing you know about it.',
  'Do not name or hint at any person, animal, place, object or event the reader did not mention. Do not guess what happened or what comes next.',
  'One question, under 25 words, plain and warm. Reply in JSON: {"question": "..."}',
].join(' ')

const EXAMPLE = {
  user: 'The reader said:\n- The old man on the boat was strange.\n\nWrite in English.',
  reply: { question: 'What did the old man do or say that made him seem strange to you?' },
}

export default serve({
  POST: async (request) => {
    const body = await readJson(request)
    readText(body.title, 'title', 200)
    const lang = readLang(body.lang)
    const said = (Array.isArray(body.said) ? body.said : [])
      .map((s) => String(s ?? '').trim().slice(0, 500))
      .filter((s) => s.length > 1)
      .slice(-MOST_SAID)

    const trace: TraceStep[] = []
    const written = said.length > 0 ? await writeQuestion(said, lang, trace) : null
    const question = written ?? (await safeQuestion(said.length, lang, trace))
    return json({ question, trace } satisfies OwnReply)
  },
})

async function writeQuestion(said: string[], lang: LangCode, trace: TraceStep[]): Promise<string | null> {
  for (let attempt = 0; attempt < TRIES; attempt++) {
    const { value: question, step } = await askJson({
      system: SYSTEM,
      example: EXAMPLE,
      user: `The reader said:\n${said.map((s) => `- ${s}`).join('\n')}\n\nWrite in ${englishName(lang)}.`,
      did: 'Wrote a question from your own words, without being told which book it is',
      maxTokens: 250,
      temperature: 0.6,
      check: (raw) => {
        const text = realText(raw.question, 'question', 300)
        if (!isWrittenIn(lang, text)) throw new Error(`the question was not in ${englishName(lang)}`)
        return text
      },
    })
    const { answers, step: checked } = await decide(
      { reader_said: said, question },
      {
        'gives something away': {
          type: 'noul',
          instructions: 'Does the question tell the reader something about the story that they did not say themselves?',
          criteria: {
            true: "It names or describes a person, animal, object, place or event in the story that is missing from the reader's words.",
            false: "Every detail of the story in it comes from the reader's words. Asking what they felt, pictured, remember, liked or guess is not a new detail.",
          },
        },
      },
      'Checked that the question gives nothing away',
    )
    trace.push(step, checked)
    if ((answers['gives something away'].noul ?? 1) < LEAKS_AT) return question
    checked.rejected = `Not shown, because it may say more than you did: ${question}`
  }
  return null
}

// Written by us, so it is safe by hand. The count of things said moves it along, so a reader does not see the same one twice.
async function safeQuestion(count: number, lang: LangCode, trace: TraceStep[]): Promise<string> {
  const question = SAFE_QUESTIONS[(count + new Date().getMinutes()) % SAFE_QUESTIONS.length]
  if (lang === 'en-IN') return question
  try {
    const { text, step } = await translateSpeech(question, 'en-IN', lang)
    trace.push(step)
    return text
  } catch {
    return question // better a safe question in English than none
  }
}
