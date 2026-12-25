// POST /api/gloss { book, section, lineId, lang }
// For a story read in its own language: one line word for word, and what someone who grew up with it hears in it.
import type { GlossReply, TraceStep } from '../src/engine/api-types.js'
import { numberedLines } from '../src/engine/lines.js'
import type { LangCode } from '../src/engine/types.js'
import { askJson, isWrittenIn, realText } from '../lib/chat.js'
import { Problem, englishName, findSection, readJson, readLang, readText, serve } from '../lib/request.js'
import { CACHE_FOR_A_DAY, json, translateLines } from '../lib/sarvam.js'
import { fromMemory } from '../lib/trace.js'

const SYSTEM = [
  'You help someone read a story in a language they did not grow up with. You explain one line of it.',
  '"literal": the line carried over word for word, keeping its own images even where they sound odd, but still readable as a sentence.',
  '"meaning": one or two sentences on what a native reader hears in the line that the literal version misses.',
  'If it holds an idiom, give what the idiom really says. If it holds a gesture or custom, say what people do it for: to plead, to pray, to show respect, to mark a wedding.',
  'If the line is plain, say what it plainly says and how it sounds.',
  'Use only what the line and the lines around it support. Say nothing about the rest of the story, and never write "in this culture".',
  '"words": two to five words or phrases copied letter for letter from the line, in its own script, each with a short meaning.',
  'Reply in JSON with exactly these three fields.',
].join(' ')

const EXAMPLE = {
  user: 'Story: "An example" (Hindi)\nLines before: माँ ने दरवाज़ा खोला।\nTHE LINE: बेटे को देखते ही उसकी आँखें भर आईं।\nLines after: वह कुछ बोल न सकी।\n\nExplain in English. Copy each "word" from THE LINE as it stands, in Hindi, and give its "means" in English.',
  reply: {
    literal: 'The moment she saw her son, her eyes came full.',
    meaning:
      '"Eyes coming full" is the everyday way to say she was suddenly close to tears. The line does not say she cried, only that the feeling rose the moment she saw him.',
    words: [
      { word: 'देखते ही', means: 'the moment she saw' },
      { word: 'आँखें भर आईं', means: 'eyes filled with tears' },
    ],
  },
}

// Every line has one answer per language, the same for all readers, so each is asked for once.
const known = new Map<string, GlossReply>()

export default serve({
  POST: async (request) => {
    const body = await readJson(request)
    const { book, section } = findSection(body.book, body.section)
    const lineId = readText(body.lineId, 'line', 40)
    const lang = readLang(body.lang)
    const lines = numberedLines(section)
    const at = lines.findIndex((l) => l.id === lineId)
    if (at < 0) throw new Problem(404, 'That line is not in this section.')

    const key = `${book.id}/${section.id}/${lineId}/${lang}`
    const kept = known.get(key)
    if (kept) return json({ ...kept, trace: fromMemory(kept.trace) }, 200, CACHE_FOR_A_DAY)

    const line = lines[at].text
    const before = lines.slice(Math.max(0, at - 3), at).map((l) => l.text).join(' ')
    const after = lines.slice(at + 1, at + 3).map((l) => l.text).join(' ')

    const { value, step } = await askJson({
      system: SYSTEM,
      example: EXAMPLE,
      user: [
        `Story: "${book.title}" (${englishName(book.language)})`,
        `Lines before: ${before || '(this is the first line)'}`,
        `THE LINE: ${line}`,
        `Lines after: ${after || '(this is the last line)'}`,
        '',
        `Explain in English. Copy each "word" from THE LINE as it stands, in ${englishName(book.language)}, and give its "means" in English.`,
      ].join('\n'),
      did: 'Explained the line from itself and its neighbours',
      temperature: 0.2,
      maxTokens: 1200,
      check: (raw) => {
        const literal = realText(raw.literal, 'word for word version', 700)
        const meaning = realText(raw.meaning, 'meaning', 900)
        if (!isWrittenIn('en-IN', literal)) throw new Error('the word for word version was not in English')
        const words = readWords(raw.words, line)
        if (words.length < Math.min(2, line.split(/\s+/).length)) throw new Error('its key words were not in the line')
        return { literal, meaning, words }
      },
    })
    // Explained in English, where the model keeps to the shape we ask for, then carried into the reader's language.
    const reply: GlossReply = lang === 'en-IN' ? { ...value, trace: [step] } : await carry(value, step, lang)
    known.set(key, reply)
    return json(reply, 200, CACHE_FOR_A_DAY)
  },
})

async function carry(value: Omit<GlossReply, 'trace'>, step: TraceStep, lang: LangCode): Promise<GlossReply> {
  const carried = await translateLines(
    [value.literal, value.meaning, ...value.words.map((w) => w.means)], 'en-IN', lang, 'Carried the explanation into your language',
  )
  const [literal, meaning, ...means] = carried.texts
  return { literal, meaning, words: value.words.map((w, i) => ({ word: w.word, means: means[i] })), trace: [step, carried.step] }
}

// Keeps only words that really stand in the line, so the screen can point at them.
function readWords(raw: unknown, line: string): GlossReply['words'] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((w) => ({ word: String(w?.word ?? '').trim(), means: String(w?.means ?? '').trim() }))
    .filter((w) => w.word && w.means && line.normalize('NFC').includes(w.word.normalize('NFC')))
    .slice(0, 5)
}
