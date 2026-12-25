// POST /api/lean { book, section, view }
// Which phrases of a verse does this reading of it rest on? Sarvam Prism gives each phrase a number from 0 to 1,
// and the verse on screen grows or thins its words to match. It never says whether a reading is right.
import type { LeanReply } from '../src/engine/api-types.js'
import { decide, type PrismQuestion } from '../lib/prism.js'
import { Problem, findSection, readJson, readText, serve } from '../lib/request.js'
import { json } from '../lib/sarvam.js'
import { fromMemory, named, quoted } from '../lib/trace.js'

// The readings printed in the app are the same for everyone, so their numbers are worked out once.
// What a reader says is never kept here.
const known = new Map<string, LeanReply>()

// Tried on verse 2.47 with six readings in English and Hindi. Asking what the person was thinking of separates
// the phrases far better than asking what the reading "rests on", which gave every phrase a middling number.
const question = (phrase: string): PrismQuestion => ({
  type: 'noul',
  instructions: `Which words of the verse was this reader thinking of when they spoke? Were they thinking of the words "${phrase}"?`,
  criteria: {
    true: 'The view says the same thing as these words, or answers them directly.',
    false: 'The view is about other words of the verse.',
  },
})

// Prism rarely goes under 0.1 or over 0.9 here. One fixed stretch, the same for every reading, uses the whole range.
// It is never stretched reading by reading: a view about something else must stay small everywhere.
const stretch = (p: number) => Math.min(1, Math.max(0, (p - 0.15) / 0.75))

// A reading that comes at the verse sideways gets small numbers, though one phrase still stands out. We lift the whole
// pattern so that phrase can be seen. When nothing stands out (under 0.2) it stays flat, and the true numbers are in the trace.
function lift(weights: number[]): number[] {
  const top = Math.max(...weights)
  const by = top >= 0.2 && top < 0.6 ? 0.6 / top : 1
  return weights.map((w) => Math.round(w * by * 100) / 100)
}

export default serve({
  POST: async (request) => {
    const body = await readJson(request)
    const { book, section } = findSection(body.book, body.section)
    const view = readText(body.view, 'view', 1500)
    const verse = section.moment?.verse
    if (!verse) throw new Problem(400, 'This section has no verse to lean on.')

    const key = `${book.id}/${section.id}/${view}`
    const kept = known.get(key)
    if (kept) return json({ ...kept, trace: fromMemory(kept.trace) })

    const { answers, step } = await decide(
      { verse: verse.phrases.map((p) => p.text).join(' '), readers_view: view },
      Object.fromEntries(verse.phrases.map((p) => [p.id, question(p.text)])),
      'Weighed which words of the verse this reading leans on',
    )
    named(step, Object.fromEntries(verse.phrases.map((p) => [p.id, quoted(p.text)])))
    const leaning = lift(verse.phrases.map((p) => stretch(answers[p.id].noul ?? 0)))
    const weights = Object.fromEntries(verse.phrases.map((p, i) => [p.id, leaning[i]]))
    const reply: LeanReply = { weights, trace: [step] }
    if (section.moment?.views?.some((v) => v.text === view)) known.set(key, reply)
    return json(reply)
  },
})
