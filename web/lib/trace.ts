// Small helpers for the steps every reply carries, so a reader can see exactly what Sarvam did.
import type { TraceStep } from '../src/engine/api-types.js'
import { dropRun, keepRun, newRun, within, type Run } from './kept.js'

const MOST = 300 // characters of input or output a step may show

export function cut(text: string, most = MOST): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  // Counted in whole characters, so an Indian letter is never cut in half.
  const letters = [...clean]
  return letters.length <= most ? clean : letters.slice(0, most - 1).join('') + '…'
}

// Prism files each number under our name for the question. A reader is shown what the number was about instead.
export function named(step: TraceStep, names: Record<string, string>): void {
  const out: Record<string, number> = {}
  for (const [id, value] of Object.entries(step.numbers ?? {})) {
    const name = names[id] ?? id
    // Two answers can open with the same words. A small number keeps both bars.
    let own = name
    for (let n = 2; own in out; n++) own = `${name} (${n})`
    out[own] = value
  }
  step.numbers = out
}
export const quoted = (text: string, most = 48) => `“${cut(text, most)}”`

// The same steps when the reply comes from our own memory: Sarvam did not work again, so no time is claimed.
export const fromMemory = (steps: TraceStep[]): TraceStep[] => steps.map((s) => ({ ...s, ms: 0, cached: true }))

// Audio replies have no JSON body, so their steps travel in a header. Headers must stay small (under 4 KB),
// and Indian scripts grow nine times when encoded, so the texts are cut shorter until everything fits.
export function traceHeader(steps: TraceStep[]): Record<string, string> {
  for (const most of [300, 120, 60, 25, 0]) {
    const small = steps.map((s) => ({
      ...s,
      input: s.input && most ? cut(s.input, most) : undefined,
      output: s.output && most ? cut(s.output, most) : undefined,
      rejected: s.rejected && most ? cut(s.rejected, most) : undefined,
    }))
    const value = encodeURIComponent(JSON.stringify(small))
    if (value.length < 4000) return { 'x-trace': value }
  }
  return {}
}

// ---- memory ----
// Replies that are the same for every reader are kept while this server stays warm, so we never pay for one twice.
// The promise is kept, not the value, so two readers who ask at the same moment share one call.
// On your own computer they also outlive the server, as files: see kept.ts.
const kept = new Map<string, { reply: Promise<{ trace: TraceStep[] }>; run: Run }>()
const MOST_KEPT = 300
// A reply that turned out poor can be let go, so that the next reader gets a new one.
export function forget(key: string): void {
  const had = kept.get(key)
  if (had) dropRun(had.run)
  kept.delete(key)
}

export async function remember<T extends { trace: TraceStep[] }>(key: string, make: () => Promise<T>): Promise<T> {
  const had = kept.get(key)
  if (had) {
    const reply = (await had.reply) as T
    return { ...reply, trace: fromMemory(reply.trace) }
  }
  const run = newRun()
  const making = within(run, make).then(async (reply) => {
    await keepRun(run)
    return run.fresh ? reply : { ...reply, trace: fromMemory(reply.trace) }
  })
  kept.set(key, { reply: making, run })
  if (kept.size > MOST_KEPT) kept.delete(kept.keys().next().value!)
  try {
    return await making
  } catch (err) {
    kept.delete(key) // a failure is not worth remembering
    throw err
  }
}
