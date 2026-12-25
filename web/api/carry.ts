// POST /api/carry { text, from, to }
// One reader's words, or a critic's, into another language. Nothing is kept: the words belong to the reader.
import type { CarryReply } from '../src/engine/api-types.js'
import { readJson, readLang, readText, serve } from '../lib/request.js'
import { json, translateSpeech } from '../lib/sarvam.js'

const MOST_CHARACTERS = 1000 // Mayura's own limit

export default serve({
  async POST(request) {
    const body = await readJson(request)
    const text = readText(body.text, 'text', MOST_CHARACTERS)
    const from = readLang(body.from)
    const to = readLang(body.to)
    if (from === to) return json({ text, trace: [] } satisfies CarryReply)

    const carried = await translateSpeech(text, from, to)
    return json({ text: carried.text, trace: [carried.step] } satisfies CarryReply)
  },
})
