// Turns the steps the server recorded into words and numbers a reader can follow.
// Nothing here is guessed: every value shown comes from a step.
import type { TraceStep } from '../../engine/api-types'
import type { TraceEvent } from '../../engine/trace'
import { say } from '../../engine/words'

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
  'This app': { name: 'This app', verb: 'had it ready', endpoint: 'No call was made', motif: 'write' },
}

export type Amount = { key: string; label: string; value: number }
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
const spaced = (key: string) => key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').toLowerCase()
const isCount = (key: string, value: number) => /token|count|char|second|tries|attempt|^texts$/i.test(key) || value < 0 || value > 1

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
// "105B and Prism, 1.1 seconds": the shortest true account of an event.
export function brief(event: TraceEvent): string {
  const names = [...new Set(event.steps.map((s) => say(stations[s.product].name)))]
  const who = names.length > 1 ? say('{first} and {last}', { first: names.slice(0, -1).join(', '), last: names[names.length - 1] }) : names[0]
  return `${who}, ${timeOf(event)}`
}
export function timeOf(event: TraceEvent): string {
  const ms = event.steps.reduce((sum, s) => sum + (s.cached ? 0 : s.ms), 0)
  return ms ? seconds(ms) : say('kept from earlier')
}
export const took = (step: TraceStep) => (step.cached ? say('kept from earlier') : step.ms > 0 ? seconds(step.ms) : '')

// "Prism compared your answer with line 17 and was 91% sure."
// "Sure" is only said when the probabilities are one choice between several, so they add up to about one.
export function sentence(step: TraceStep): string {
  // A check that found something wrong did not confirm it, so "checked that" would be untrue.
  const did = step.did.trim().replace(/[.\s]+$/, '').replace(/^Checked that /, step.rejected ? 'Checked whether ' : 'Checked that ')
  const first = did.split(' ')[0]
  // Keep a leading name or acronym as it is, and lower the first letter of an ordinary verb.
  const verb = /^[A-Z][a-z]+$/.test(first) ? did[0].toLowerCase() + did.slice(1) : did
  const ps = probabilities(step)
  const total = ps.reduce((sum, p) => sum + p.value, 0)
  const sure = ps.length > 1 && Math.abs(total - 1) < 0.04 && !/%|sure/.test(did) ? ` and was ${percent(ps[0].value)} sure` : ''
  return `${stations[step.product].name} ${verb}${sure}.`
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
  if (step?.output) return { step, text: capital(readable(step.output)) }
  // Prism writes no words, so its strongest answer is the result.
  const strongest = steps.flatMap((s) => probabilities(s).slice(0, 1)).pop()
  if (strongest) return { text: `${capital(say(strongest.label))}: ${percent(strongest.value)}` }
  return { text: say('Nothing was written down for this one.') }
}

export type Tally = { calls: number; ms: number; kept: number; lastId: number }
export const emptyTally: Tally = { calls: 0, ms: 0, kept: 0, lastId: 0 }
// The trace keeps its last 40 events, so the session's totals are added up as events arrive.
export function addToTally(tally: Tally, events: TraceEvent[]): Tally {
  const fresh = events.filter((e) => e.id > tally.lastId)
  if (!fresh.length) return tally
  const steps = fresh.flatMap((e) => e.steps).filter((s) => s.product !== 'This app') // the tally is of calls to Sarvam
  const made = steps.filter((s) => !s.cached)
  return {
    calls: tally.calls + made.length,
    ms: tally.ms + made.reduce((sum, s) => sum + s.ms, 0),
    kept: tally.kept + (steps.length - made.length),
    lastId: fresh[fresh.length - 1].id,
  }
}
export function tallyWords({ calls, ms, kept }: Tally): string {
  const made = !calls ? '{n} calls to Sarvam since you opened the app.'
    : calls === 1 ? '1 call to Sarvam since you opened the app, {time} in all.' : '{n} calls to Sarvam since you opened the app, {time} in all.'
  const cache = !kept ? '' : ` ${say(kept === 1 ? '1 more was kept from earlier.' : '{n} more were kept from earlier.', { n: kept })}`
  return say(made, { n: calls, time: seconds(ms) }) + cache
}

// Models are often sent facts, and reply, as JSON. For the plain view the brackets and quotes go, and the words stay.
export function readable(text: string): string {
  if (/^[a-z]+(_[a-z]+)+$/.test(text)) return text.replace(/_/g, ' ') // a label such as not_yet
  if (!/^\s*[{[]/.test(text)) return text.replace(/: - /g, ': ')
  try {
    const values = Object.values(JSON.parse(text) as object)
    if (values.length === 1 && typeof values[0] === 'string') return values[0] // {"question": "..."} is just a question
  } catch { /* long ones are cut short, so they no longer parse */ }
  return text.replace(/"([\w ]+)":\s*/g, (_, key: string) => `${spaced(key)}: `).replace(/[{}[\]"]/g, '').replace(/,(?=\S)/g, ', ').replace(/\s+/g, ' ').trim()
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
