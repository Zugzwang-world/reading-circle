// POST /api/carry { text, from, to, closely? }
// One reader's words, or a critic's, into another language. Nothing is kept: the words belong to the reader.
// closely: what one person says to another, or is quoted as saying, is translated three times and checked.
// One that passed also gets the server's word for it, so that it may be said in the writer's own voice (api/voice.ts).
import type { CarryReply } from '../src/engine/api-types.js'
import { carryClosely } from '../lib/closely.js'
import { isOn } from '../lib/parts.js'
import { readJson, readLang, readText, serve } from '../lib/request.js'
import { json, translateSpeech } from '../lib/sarvam.js'
import { carried as proofOf } from '../lib/seal.js'

const MOST_CHARACTERS = 1000 // Mayura's own limit

export default serve({
  async POST(request) {
    const body = await readJson(request)
    const text = readText(body.text, 'text', MOST_CHARACTERS)
    const from = readLang(body.from)
    const to = readLang(body.to)
    if (from === to) return json({ text, trace: [] } satisfies CarryReply)

    if (body.closely === true) {
      const reply: CarryReply = await carryClosely(text, from, to)
      // Over the text as the browser has it, which trims it.
      if (isOn('voice') && reply.unsure === false) reply.proof = proofOf(text, from, to, reply.text.trim())
      return json(reply)
    }
    const carried = await translateSpeech(text, from, to)
    return json({ text: carried.text, trace: [carried.step] } satisfies CarryReply)
  },
})
