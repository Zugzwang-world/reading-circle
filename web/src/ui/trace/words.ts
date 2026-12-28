// Turns the steps the server recorded into words and numbers a reader can follow.
// Nothing here is guessed: every value shown comes from a step.
import { waitOf, type Span } from '../../engine/api'
import type { TraceStep } from '../../engine/api-types'
import type { TraceEvent } from '../../engine/trace'
import { dayInWords, say, wordsLang } from '../../engine/words'
import { inTheirWords } from './said'

type Product = TraceStep['product']
export type Motif = 'listen' | 'weigh' | 'write' | 'speak' | 'carry' | 'near'

// One station per Sarvam product: what we call it, what it does in one word, and where the app reaches it.
export const stations: Record<Product, { name: string; verb: string; endpoint: string; motif: Motif }> = {
  Saaras: { name: 'Saaras', verb: 'heard it', endpoint: '/speech-to-text', motif: 'listen' },
  'Sarvam Prism': { name: 'Prism', verb: 'weighed it', endpoint: '/v2/systemone', motif: 'weigh' },
  'Sarvam 105B': { name: '105B', verb: 'wrote it', endpoint: '/v2/chat/completions', motif: 'write' },
  Bulbul: { name: 'Bulbul', verb: 'said it', endpoint: '/text-to-speech', motif: 'speak' },
  Mayura: { name: 'Mayura', verb: 'carried it', endpoint: '/translate', motif: 'carry' },
  'Sarvam Translate': { name: 'Translate', verb: 'carried it', endpoint: '/translate', motif: 'carry' },
  EmbeddingGemma: { name: 'EmbeddingGemma', verb: 'placed it', endpoint: '/v2/embeddings', motif: 'near' },
  'Sarvam Vision': { name: 'Vision', verb: 'read it', endpoint: '/doc-ai/v1/job/parse', motif: 'write' },
  'Sarvam Dictate': { name: 'Dictate', verb: 'tidied it', endpoint: '/v2/dictate', motif: 'listen' },
  'Sarvam Content Studio': { name: 'Content Studio', verb: 'copied the voice', endpoint: '/voices/clone', motif: 'speak' },
  'Sarvam Cowork': { name: 'Cowork', verb: 'prepared it', endpoint: 'An agent of ours', motif: 'write' },
  'Sarvam Voice Agents': { name: 'Voice Agents', verb: 'talked it over', endpoint: 'A live talk', motif: 'speak' },
  'This app': { name: 'This app', verb: 'had it ready', endpoint: 'No call was made', motif: 'write' },
}

export type Amount = { key: string; label: string; value: number }
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
// Most numbers arrive already named for what they are about. A bare id such as not_yet is spelled out.
const spaced = (key: string) => (/\s/.test(key) ? key : key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').toLowerCase())
// The counts are few and known. A name can hold any words at all, so it is never guessed from those.
const COUNTS = new Set(['tokens read', 'tokens written', 'texts', 'words checked', 'updateCount'])
const isCount = (key: string, value: number) => COUNTS.has(key) || value < 0 || value > 1 || /^\w*(count|tries|attempts)$/i.test(key)

// `numbers` holds probabilities (0 to 1) and counts such as tokens. Only the first kind is drawn as bars.
export function probabilities(step: TraceStep): Amount[] {
  return Object.entries(step.numbers ?? {})
    .filter(([key, value]) => !isCount(key, value))
    .map(([key, value]) => ({ key, label: spaced(key), value }))
    .sort((a, b) => b.value - a.value)
}
export function counts(step: TraceStep): Amount[] {
  return Object.entries(step.numbers ?? {})
    .filter(([key, value]) => isCount(key, value))
    .map(([key, value]) => ({ key, label: spaced(key), value }))
}

export const percent = (p: number) => `${Math.round(p * 100)}%`
export const seconds = (ms: number) => say('{n} seconds', { n: ms < 950 ? Math.max(0.1, Math.round(ms / 100) / 10) : (ms / 1000).toFixed(1) })
// Stretches of waiting, with any that overlap joined into one.
function merged(spans: Span[]): Span[] {
  const out: Span[] = []
  for (const span of [...spans].sort((a, b) => a.from - b.from)) {
    const last = out[out.length - 1]
    if (last && span.from <= last.to) last.to = Math.max(last.to, span.to)
    else out.push({ ...span })
  }
  return out
}
const lengthOf = (spans: Span[]) => spans.reduce((sum, s) => sum + s.to - s.from, 0)
// What was waited for in these steps. A step this phone timed itself has no request of its own, so its time is added.
function waitsIn(steps: TraceStep[]) {
  const made = steps.filter((s) => !s.cached && s.ms > 0)
  return { spans: made.flatMap((s) => waitOf(s) ?? []), loose: made.reduce((sum, s) => sum + (waitOf(s) ? 0 : s.ms), 0) }
}
export function timeOf(event: TraceEvent): string {
  const made = event.steps.find((s) => s.made)
  if (made) return took(made)
  if (event.ahead) return say('kept from earlier')
  const { spans, loose } = waitsIn(event.steps)
  const ms = lengthOf(merged(spans)) + loose
  return ms ? seconds(ms) : say('kept from earlier')
}
export const took = (step: TraceStep) => (step.made ? say('from {day}', { day: dayInWords(Date.parse(step.made)) }) : step.cached ? say('kept from earlier') : step.ms > 0 ? seconds(step.ms) : '')

// "Prism compared your answer with line 17 and was 91% sure."
// "Sure" is only said when the probabilities are one choice between several, so they add up to about one.
export function sentence(step: TraceStep): { text: string; lang: string } {
  // A check that found something wrong did not confirm it, so "checked that" would be untrue.
  const did = step.did.trim().replace(/[.\s]+$/, '').replace(/^Checked that /, step.rejected ? 'Checked whether ' : 'Checked that ')
  const theirs = inTheirWords(did)
  if (theirs) return { text: theirs, lang: wordsLang() }
  const first = did.split(' ')[0]
  // Keep a leading name or acronym as it is, and lower the first letter of an ordinary verb.
  const verb = /^[A-Z][a-z]+$/.test(first) ? did[0].toLowerCase() + did.slice(1) : did
  const ps = probabilities(step)
  const total = ps.reduce((sum, p) => sum + p.value, 0)
  const sure = ps.length > 1 && Math.abs(total - 1) < 0.04 && !/%|sure/.test(did) ? ` and was ${percent(ps[0].value)} sure` : ''
  return { text: `${stations[step.product].name} ${verb}${sure}.`, lang: 'en' }
}

// What the reader ended up with: the last thing written, said or carried that a check did not stop.
// A check that found fault carries the note itself, so the writing just before it is the part that was held back.
const makes: Product[] = ['Sarvam 105B', 'Bulbul', 'Mayura', 'Sarvam Translate', 'Sarvam Vision']
export function cameOut(steps: TraceStep[]): { step?: TraceStep; text: string } {
  const made = steps.filter((s) => makes.includes(s.product) && s.output)
  const passed = made.filter((s) => !s.rejected && !steps[steps.indexOf(s) + 1]?.rejected)
  if (made.length && !passed.length) return { text: say('A check held something back here. Only what passed was shown.') }
  const step = passed[passed.length - 1] ?? [...steps].reverse().find((s) => s.output)
  if (step?.product === 'Bulbul') return { step, text: say('The words, read aloud.') }
  const words = step?.output && readable(step.output) // empty when a model replied with numbers alone
  if (words) return { step, text: capital(words) }
  // Prism writes no words, so its strongest answer is the result.
  const strongest = steps.flatMap((s) => probabilities(s).slice(0, 1)).pop()
  if (strongest) return { text: `${capital(say(strongest.label))}: ${percent(strongest.value)}` }
  return { text: say('Nothing was written down for this one.') }
}

export type Tally = { calls: number; spans: Span[]; loose: number; kept: number; lastId: number }
export const emptyTally: Tally = { calls: 0, spans: [], loose: 0, kept: 0, lastId: 0 }
// The trace keeps its last 40 events, so the session's totals are added up as events arrive.
export function addToTally(tally: Tally, events: TraceEvent[]): Tally {
  const fresh = events.filter((e) => e.id > tally.lastId)
  if (!fresh.length) return tally
  const steps = fresh.flatMap((e) => e.steps).filter((s) => s.product !== 'This app') // the tally is of calls to Sarvam
  const made = steps.filter((s) => !s.cached)
  const waits = waitsIn(fresh.filter((e) => !e.ahead).flatMap((e) => e.steps).filter((s) => s.product !== 'This app'))
  return {
    calls: tally.calls + made.length,
    spans: merged([...tally.spans, ...waits.spans]),
    loose: tally.loose + waits.loose,
    kept: tally.kept + (steps.length - made.length),
    lastId: fresh[fresh.length - 1].id,
  }
}
export function tallyWords({ calls, spans, loose, kept }: Tally): string {
  const made = !calls ? '{n} calls to Sarvam since you opened the app.'
    : calls === 1 ? '1 call to Sarvam since you opened the app, {time} in all.' : '{n} calls to Sarvam since you opened the app, {time} in all.'
  const cache = !kept ? '' : ` ${say(kept === 1 ? '1 more was kept from earlier.' : '{n} more were kept from earlier.', { n: kept })}`
  return say(made, { n: calls, time: seconds(lengthOf(spans) + loose) }) + cache
}

// Models are sent facts, and reply, as JSON. The plain view keeps the words and drops the names they were filed under.
export function readable(text: string): string {
  if (/^[a-z]+(_[a-z]+)+$/.test(text)) return text.replace(/_/g, ' ') // a label such as not_yet
  // The model that places texts is told what each one is for. Those openings are not anybody's words.
  const plain = text.replace(/task: search result \| query: /g, '').replace(/title: (.*?) \| text: /g, '$1. ')
  if (!/^\s*[{[]/.test(plain)) return plain.replace(/: - /g, ': ')
  // Every quoted string that is not a name. Long ones are cut short, so this cannot wait for the whole to parse.
  const strings = [...plain.matchAll(/"((?:[^"\\]|\\.)*)(?:"(\s*:)?|\\?$)/g)].filter((m) => !m[2]).map((m) => m[1].replace(/\\n/g, ' ').replace(/\\(.)/g, '$1').trim())
  return strings.filter(Boolean).join(' · ')
}

export const cut = (text: string, max: number) => (text.length > max ? `${text.slice(0, max).replace(/\s+\S*$/, '')} …` : text)

// The font for a piece of text comes from the script it is written in, since a step does not name its language.
const scripts: [RegExp, string, string][] = [
  [/[\u0900-\u097f]/, 'hi', 'Anek Devanagari Variable'], [/[\u0980-\u09ff]/, 'bn', 'Anek Bangla Variable'],
  [/[\u0a00-\u0a7f]/, 'pa', 'Anek Gurmukhi Variable'], [/[\u0a80-\u0aff]/, 'gu', 'Anek Gujarati Variable'],
  [/[\u0b00-\u0b7f]/, 'or', 'Anek Odia Variable'], [/[\u0b80-\u0bff]/, 'ta', 'Anek Tamil Variable'],
  [/[\u0c00-\u0c7f]/, 'te', 'Anek Telugu Variable'], [/[\u0c80-\u0cff]/, 'kn', 'Anek Kannada Variable'],
  [/[\u0d00-\u0d7f]/, 'ml', 'Anek Malayalam Variable'],
]
export function scriptOf(text: string): { lang?: string; style?: { fontFamily: string } } {
  const found = scripts.find(([letters]) => letters.test(text))
  return found ? { lang: found[1], style: { fontFamily: `'${found[2]}', var(--ui)` } } : {}
}
