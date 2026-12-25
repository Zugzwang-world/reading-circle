// Asks Sarvam 105B for a small JSON object and does not trust it: every reply is checked, with up to three tries.
import type { TraceStep } from '../src/engine/api-types.js'
import type { LangCode } from '../src/engine/types.js'
import { sarvamJson } from './sarvam.js'
import { cut } from './trace.js'

const MODEL = 'sarvam-105b'
const TRIES = 3

type Ask<T> = {
  system: string
  example: { user: string; reply: object | string } // one worked example; without it the model sometimes writes "..."
  user: string
  // Returns the clean value, or throws an Error whose message says in plain words what was wrong with the reply.
  // Returning null or false also throws the reply away.
  check: (raw: Record<string, unknown>) => T | null | false
  did?: string // plain words for the trace: "Wrote a question about this section"
  maxTokens?: number
  temperature?: number
  tries?: number // fewer than three where something else is already there to show
}

export async function askJson<T>(ask: Ask<T>): Promise<{ value: T; step: TraceStep }> {
  const { reply: shown } = ask.example
  const exampleReply = typeof shown === 'string' ? shown : JSON.stringify(shown)
  const body = {
    model: MODEL,
    // Reasoning is on by default; switched off so the whole budget goes to the answer.
    reasoning_effort: null,
    max_tokens: ask.maxTokens ?? 400,
    temperature: ask.temperature ?? 0.4,
    // Plain JSON mode. A strict schema came back as "..." placeholders on long passages.
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: ask.system },
      { role: 'user', content: ask.example.user },
      { role: 'assistant', content: exampleReply },
      { role: 'user', content: ask.user },
    ],
  }

  const { tries = TRIES } = ask
  let ms = 0
  const rejected: string[] = []
  for (let attempt = 0; attempt < tries; attempt++) {
    // A little more freedom on each new try, or the model tends to make the same mistake again.
    const reply = await sarvamJson('/v2/chat/completions', { ...body, temperature: Math.min(1, body.temperature + attempt * 0.2) })
    ms += reply.ms
    const content = reply.data?.choices?.[0]?.message?.content
    try {
      const value = ask.check(parseObject(content))
      if (value === null || value === false) throw new Error('it did not pass our check')
      const usage = reply.data?.usage ?? {}
      const step: TraceStep = {
        product: 'Sarvam 105B',
        model: MODEL,
        did: ask.did ?? 'Wrote a reply',
        ms,
        input: cut(ask.user),
        output: cut(content),
      }
      if (rejected.length > 0) step.rejected = cut(rejected.join(' '))
      if (Number.isFinite(usage.prompt_tokens) && Number.isFinite(usage.completion_tokens)) {
        step.numbers = { 'tokens read': usage.prompt_tokens, 'tokens written': usage.completion_tokens }
      }
      return { value, step }
    } catch (err) {
      rejected.push(`Try ${attempt + 1} was thrown away: ${err instanceof Error ? err.message : 'not usable'}.`)
    }
  }
  throw new Error(`No usable reply after ${tries} tries. ${rejected.join(' ')}`)
}

function parseObject(content: unknown): Record<string, unknown> {
  if (typeof content !== 'string') throw new Error('it was empty')
  let raw: unknown
  try {
    raw = JSON.parse(content)
  } catch {
    throw new Error('it was not JSON')
  }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) throw new Error('it was not a JSON object')
  return raw as Record<string, unknown>
}

// ---- small checks that every caller needs ----

// A field with real words in it. The model's failure is a field holding only dots, so letters are counted.
export function realText(value: unknown, name: string, most = 600): string {
  const text = typeof value === 'string' ? value.trim() : ''
  if (text.replace(/[^\p{L}\p{N}]/gu, '').length < 2) throw new Error(`the ${name} had no words in it`)
  if (text.length > most) throw new Error(`the ${name} was too long`)
  return text
}

const SCRIPTS: Record<LangCode, RegExp> = {
  'en-IN': /\p{Script=Latin}/gu,
  'hi-IN': /\p{Script=Devanagari}/gu,
  'mr-IN': /\p{Script=Devanagari}/gu,
  'bn-IN': /\p{Script=Bengali}/gu,
  'ta-IN': /\p{Script=Tamil}/gu,
  'te-IN': /\p{Script=Telugu}/gu,
  'gu-IN': /\p{Script=Gujarati}/gu,
  'kn-IN': /\p{Script=Kannada}/gu,
  'ml-IN': /\p{Script=Malayalam}/gu,
  'pa-IN': /\p{Script=Gurmukhi}/gu,
  'od-IN': /\p{Script=Oriya}/gu,
}
// True when at least half the letters are in the language's own script, so an English reply to a Tamil reader is caught.
export function isWrittenIn(lang: LangCode, text: string): boolean {
  const letters = text.match(/\p{L}/gu)?.length ?? 0
  const own = text.match(SCRIPTS[lang])?.filter((c) => /\p{L}/u.test(c)).length ?? 0
  return letters > 0 && own / letters >= 0.5
}
