// POST /api/carry { text, from, to, closely? }
// One reader's words, or a critic's, into another language. Nothing is kept: the words belong to the reader.
// closely: what one person says to another, or is quoted as saying, is translated three times and checked.
import type { CarryReply } from '../src/engine/api-types.js'
import { carryClosely } from '../lib/closely.js'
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

    if (body.closely === true) return json((await carryClosely(text, from, to)) satisfies CarryReply)
    const carried = await translateSpeech(text, from, to)
    return json({ text: carried.text, trace: [carried.step] } satisfies CarryReply)
  },
})
