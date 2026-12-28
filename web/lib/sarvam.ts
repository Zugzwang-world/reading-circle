// Shared plumbing for the server functions: every call to Sarvam goes through here,
// so the key check, the retries and the timeout are written once.
import type { TraceStep } from '../src/engine/api-types.js'
import { numberedLines, type NumberedLine } from '../src/engine/lines.js'
import type { Book, LangCode, Section } from '../src/engine/types.js'
import { countCost } from './cost.js'
import { findKept, noteFresh } from './kept.js'
import { addSpent, mayAsk } from './limits.js'
import { putNames } from './names.js'
import { cut } from './trace.js'

const BASE_URL = 'https://api.sarvam.ai'
// Sarvam's docs say to retry 429 and 503 with a pause. Two waits make three tries in all.
const RETRY_WAITS_MS = [1500, 3000]

// Thrown by sarvamFetch when SARVAM_API_KEY is not set; the caller turns it into a 503.
export class MissingKeyError extends Error {}

// Thrown by sarvamJson when Sarvam says no. The status decides what we tell the reader.
export class SarvamError extends Error {
  status: number
  code?: string // Sarvam's own name for what went wrong, such as TIER_LIMIT_REACHED
  failed?: string[] // which checks a recording did not pass, when a voice could not be made from it
  constructor(status: number, message: string, said?: { code?: string; failed_checks?: string[] }) {
    super(message)
    this.status = status
    this.code = said?.code
    this.failed = said?.failed_checks
  }
}

// The reply that says no, read into an error. The message is Sarvam's own and goes to the server log.
export async function refusal(path: string, res: Response): Promise<SarvamError> {
  const detail = await res.text().catch(() => '')
  let said
  try { said = JSON.parse(detail).error } catch { /* not every refusal is JSON */ }
  return new SarvamError(res.status, `Sarvam answered ${res.status} on ${path}: ${detail.slice(0, 300)}`, said)
}

// free: a call that costs nothing, such as taking a voice back, goes through also when the day's budget is used up.
export async function sarvamFetch(
  path: string,
  init: { method?: string; body?: string | FormData; json?: boolean; timeoutMs?: number; free?: boolean },
): Promise<Response> {
  const apiKey = process.env.SARVAM_API_KEY
  if (!apiKey) throw new MissingKeyError('The server has no Sarvam key yet')

  // The same answer as when the credits are gone, because for the reader it is the same thing.
  if (!init.free && !(await mayAsk())) throw new SarvamError(402, "Today's budget is used up")

  const { method = 'POST', body, timeoutMs = 25_000 } = init
  const headers: Record<string, string> = { 'api-subscription-key': apiKey }
  // A string body is JSON we built ourselves; FormData sets its own multipart content type.
  if (typeof body === 'string' && init.json !== false) headers['Content-Type'] = 'application/json'

  for (let attempt = 0; ; attempt++) {
    const res = await fetch(BASE_URL + path, { method, headers, body, signal: AbortSignal.timeout(timeoutMs) })
    const worthRetry = res.status === 429 || res.status === 503
    // 402, say, means the credits are gone, so it stops at once and the caller sees the status.
    if (!worthRetry || attempt === RETRY_WAITS_MS.length) return res
    await new Promise((r) => setTimeout(r, RETRY_WAITS_MS[attempt]))
  }
}

// The same call for the endpoints that answer in JSON: returns the parsed reply and how long it took, or throws.
// Work that is the same for every reader looks first whether the very same request was answered before (kept.ts).
export async function sarvamJson(path: string, body: object | FormData, timeoutMs?: number): Promise<{ data: any; ms: number }> {
  const asked = body instanceof FormData ? null : body
  const kept: any = asked && (await findKept(path, asked))
  if (kept) return { data: kept, ms: 0 }
  const started = Date.now()
  const res = await sarvamFetch(path, { body: body instanceof FormData ? body : JSON.stringify(body), timeoutMs })
  if (!res.ok) throw await refusal(path, res)
  const data = await res.json()
  noteFresh(path, asked, data)
  await addSpent(countCost(path, body, data))
  return { data, ms: Date.now() - started }
}

// The one way every function answers the browser: JSON, never cached unless the caller says so.
export function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } })
}

// For replies that are the same for every reader. The CDN keeps one for a day and serves the old one while it
// refreshes; browsers keep it five minutes. This is also what stops visitors from spending the credits.
export const CACHE_FOR_A_DAY = {
  'Cache-Control': 'public, max-age=300, s-maxage=86400, stale-while-revalidate=604800',
}

// ---- translation ----
// Two models, both covering all eleven of our languages (checked in Sarvam's docs and by calling them, 25 Dec 2026).
// Sarvam Translate keeps line breaks, so it carries pages and anything that must match the page.
// Mayura runs lines together but handles everyday speech well, so it carries what people say.
const PAGES = 'sarvam-translate:v1'
const SPEECH = 'mayura:v1'
const BATCH_CHARACTERS = 800 // the model takes 2,000; shorter batches come back sooner and run side by side
const AT_ONCE = 4

// One person's words, up to 1,000 characters.
// From 'auto', Mayura works out the language itself and says which one it was, also when Hindi is typed in English letters.
export async function translateSpeech(text: string, from: LangCode | 'auto', to: LangCode): Promise<{ text: string; step: TraceStep; from: string }> {
  const { data, ms } = await sarvamJson('/translate', {
    model: SPEECH, input: text, source_language_code: from, target_language_code: to,
  })
  const translated = typeof data?.translated_text === 'string' ? data.translated_text.trim() : ''
  if (!translated) throw new Error('Mayura sent back nothing')
  const step: TraceStep = { product: 'Mayura', model: SPEECH, did: 'Carried the words into another language', ms, input: cut(text), output: cut(translated) }
  return { text: translated, step, from: String(data.source_language_code ?? from) }
}

// The same words through the model that carries pages.
export async function translateOne(text: string, from: LangCode, to: LangCode): Promise<{ text: string; step: TraceStep }> {
  const { data, ms } = await sarvamJson('/translate', { model: PAGES, input: text, source_language_code: from, target_language_code: to })
  const translated = typeof data?.translated_text === 'string' ? data.translated_text.trim() : ''
  if (!translated) throw new Error('Sarvam Translate sent back nothing')
  return { text: translated, step: { product: 'Sarvam Translate', model: PAGES, did: 'Carried the words into another language', ms, input: cut(text), output: cut(translated) } }
}

// Several short texts at once, each coming back in its own place. Every line goes in with a number and must come
// back with the same number; a line that does not is asked for again on its own, so no line can take another's place.
// teller: whether the one who says "I" is a man or a woman, where the book has one.
export async function translateLines(
  given: string[], from: LangCode, to: LangCode, did: string, teller?: Book['teller'],
): Promise<{ texts: string[]; step: TraceStep }> {
  const started = Date.now()
  const texts = given.map((text) => putNames(text, to)) // names go in already spelt, and come out the same
  const found = await numberedTranslation(texts.map((text, i) => ({ n: i + 1, text })), from, to, teller)
  const missing = texts.map((text, i) => ({ n: i + 1, text })).filter((l) => !found.has(l.n) || isLeftAsItWas(found.get(l.n)!, to))
  // On its own a line needs no number, so it cannot lose it.
  await inParallel(missing, async (line) => {
    const text = (await translated(line.text, from, to, teller)).replace(/\s+/g, ' ').trim()
    if (!text) throw new Error('Sarvam Translate left a line out twice')
    found.set(line.n, text)
  })
  const result = texts.map((_, i) => found.get(i + 1)!)
  const step: TraceStep = {
    product: 'Sarvam Translate', model: PAGES, did, ms: Date.now() - started, input: cut(given.join(' ')), output: cut(result.join(' ')),
  }
  if (missing.length > 0) step.rejected = `${missing.length} of ${texts.length} lines came back without their number, or not translated, and were asked for again.`
  return { texts: result, step }
}

/** Whether a sentence came back in the language it went in. What stands in quotation marks may stay as it was. */
export function isLeftAsItWas(text: string, to: LangCode): boolean {
  const own = text.replace(/["“][^"”]*["”]/g, ' ')
  const letters = own.match(/\p{L}/gu)?.length ?? 0
  const latin = own.match(/\p{Script=Latin}/gu)?.length ?? 0
  if (own.trim().split(/\s+/).length < 4 || letters === 0) return false // a name, a number or a formula may stay
  return to === 'en-IN' ? latin / letters < 0.5 : latin / letters > 0.5
}

async function numberedTranslation(lines: { n: number; text: string }[], from: LangCode, to: LangCode, teller?: Book['teller']): Promise<Map<number, string>> {
  const input = lines.map((l) => `[${l.n}] ${l.text}`).join('\n')
  // A clean reply is one row for each line, each with its own number. A row without a number means a line was broken
  // in two, and a second number inside a row means two were run together: the lines around either are not trusted.
  const found = new Map<number, string>()
  let last = 0
  for (const row of (await translated(input, from, to, teller)).split('\n')) {
    if (!row.trim()) continue
    const [, n, text] = /^\s*\[(\d+)\]\s*(.+)$/.exec(row) ?? []
    if (!text || /\[\d+\]/.test(text)) {
      found.delete(last)
      if (n) last = Number(n)
      continue
    }
    last = Number(n)
    if (lines.some((l) => l.n === last)) found.set(last, text.trim())
  }
  return found
}

async function translated(input: string, from: LangCode, to: LangCode, teller?: Book['teller']): Promise<string> {
  const { data } = await sarvamJson('/translate', {
    model: PAGES, input, source_language_code: from, target_language_code: to,
    speaker_gender: teller ? (teller === 'woman' ? 'Female' : 'Male') : mostlyAbout(input),
  })
  return String(data?.translated_text ?? '')
}

// Indian verbs show gender, and left alone the model turned a younger brother into a younger sister.
// So we tell it whom the lines are mostly about, by counting the English pronouns.
function mostlyAbout(text: string): 'Male' | 'Female' {
  const she = text.match(/\b(she|her|hers|herself)\b/gi)?.length ?? 0
  const he = text.match(/\b(he|him|his|himself)\b/gi)?.length ?? 0
  return she > he ? 'Female' : 'Male'
}

// A section cut into the pieces we translate it in: whole lines, up to BATCH_CHARACTERS together.
export function batchesOf(section: Section): NumberedLine[][] {
  const batches: NumberedLine[][] = []
  let size = Infinity
  for (const line of numberedLines(section)) {
    if (size + line.text.length > BATCH_CHARACTERS) {
      batches.push([])
      size = 0
    }
    batches[batches.length - 1].push(line)
    size += line.text.length
  }
  return batches
}

// Runs the work for every item, a few at a time, and returns the results in order.
export async function inParallel<A, B>(items: A[], work: (item: A) => Promise<B>): Promise<B[]> {
  const results: B[] = []
  let next = 0
  const worker = async () => {
    while (next < items.length) {
      const at = next++
      results[at] = await work(items[at])
    }
  }
  await Promise.all(Array.from({ length: Math.min(AT_ONCE, items.length) }, worker))
  return results
}
