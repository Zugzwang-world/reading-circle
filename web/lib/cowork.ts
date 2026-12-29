// One question to our agent "Reading Circle host" in Sarvam Cowork, and its one answer. The readers' words go there in a
// conversation of their own, which is deleted as soon as the answer is in, or has been given up on.
// Nothing that goes wrong here is told to the reader: Sarvam 105B is then given the same text.
import { randomUUID } from 'node:crypto'
import { waitUntil } from '@vercel/functions'
import { coworkAnswer } from './cost.js'
import { addSpent, mayAsk } from './limits.js'

const BASE_URL = 'https://chat.sarvam.ai'
/** In ms. most: for the whole of one question. Asked from here on 29 December 2026 it took 14 to 32 seconds, longest in Tamil.
 *  every: between two looks at it. again: before a delete is tried again.
 *  The tests shorten them. */
export const patience = { most: 45_000, every: 1000, again: 2000 }
const DELETE_TRIES = 3

/** What it answered, as far as it is a list. points is null where it was asked and nothing usable came. */
export type CoworkReply = { points: unknown[] | null; ms: number }

/** Nothing back at all: Cowork was not asked, because no agent is set or the day's budget is used up. */
export async function askCowork(text: string): Promise<CoworkReply | undefined> {
  const agentId = process.env.SARVAM_COWORK_AGENT, key = process.env.SARVAM_API_KEY
  if (!agentId || !key || !(await mayAsk())) return undefined

  const started = Date.now()
  const late = new AbortController()
  const timer = setTimeout(() => late.abort(), patience.most)
  let id: string | undefined, running = false, points: unknown[] | null = null // running: at work on the question
  // Only the status is ever written down, never what was sent or what came back.
  const call = async (what: string, wanted: number, path: string, body?: object): Promise<any> => {
    const res = await fetch(BASE_URL + path, { method: body ? 'POST' : 'GET', headers: headersFor(key), body: body && JSON.stringify(body), signal: late.signal })
    if (res.status !== wanted) throw new Error(`${what} answered ${res.status}`)
    return res.json().catch(() => { throw new Error(`${what} was not JSON`) })
  }
  try {
    const conversation = await call('a new conversation', 201, '/v1/conversations', { agentId })
    if (typeof conversation?.id !== 'string') throw new Error('it named no conversation')
    id = conversation.id
    const at = `/v1/conversations/${encodeURIComponent(conversation.id)}/responses`
    const accepted = await call('the question', 202, '/v1/responses', { id, agentId, message: { id: randomUUID(), role: 'user', parts: [{ type: 'text', text }] }, stream: false })
    running = true
    if (typeof accepted?.responseId !== 'string') throw new Error('it named no answer')
    let answer = `${at}/${encodeURIComponent(accepted.responseId)}`
    let status = 'in_progress'
    while (status === 'in_progress') {
      await pause(patience.every, late.signal)
      const seen = await call('the status', 200, `${answer}/status`)
      status = String(seen?.status)
      // A turn may go on under another number. Sarvam's own package follows it, and so do we.
      const next = status === 'requires_action' && typeof seen.continuationResponseId === 'string' ? `${at}/${encodeURIComponent(seen.continuationResponseId)}` : answer
      if (next !== answer) [answer, status] = [next, 'in_progress']
    }
    running = status === 'requires_action' // it waits for something that nobody here can give
    if (status !== 'completed') throw new Error(`it ended as ${/^[a-z_]{1,30}$/.test(status) ? status : 'something unknown'}`)
    const detail = await call('the answer', 200, answer)
    await addSpent(coworkAnswer())
    points = pointsIn(detail)
    if (!points) console.error('Cowork: its answer held no list')
  } catch (err) {
    console.error(`Cowork: ${late.signal.aborted ? 'no answer in time' : err instanceof Error ? err.message : 'could not be reached'}`)
  } finally {
    clearTimeout(timer)
    // The reply does not wait for this. A question given up on may still be at work, so it is told to stop first.
    if (id) waitUntil(takeAway(id, key, running || late.signal.aborted))
  }
  return { points, ms: Date.now() - started }
}

const headersFor = (key: string) => ({ Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' })

const pause = (ms: number, signal: AbortSignal) => new Promise<void>((done, fail) => {
  if (signal.aborted) return fail(signal.reason)
  const timer = setTimeout(done, ms)
  signal.addEventListener('abort', () => { clearTimeout(timer); fail(signal.reason) }, { once: true })
})

// The structured answer, or else the JSON in the words it wrote.
function pointsIn(detail: any): unknown[] | null {
  const written = (Array.isArray(detail?.output) ? detail.output : [])
    .filter((m: any) => m?.role === 'assistant')
    .flatMap((m: any) => (Array.isArray(m.parts) ? m.parts : []))
    .map((p: any) => (p?.type === 'text' ? String(p.text ?? '') : ''))
    .join('')
  for (const answer of [detail?.structuredOutput, written]) {
    try {
      const read = typeof answer === 'string' ? JSON.parse(answer.slice(answer.indexOf('{'), answer.lastIndexOf('}') + 1)) : answer
      if (Array.isArray(read?.points)) return read.points
    } catch {
      // the other one may still hold it
    }
  }
  return null
}

// The readers' words shall not stay there. It has its own patience, so that giving up on an answer does not give up this.
async function takeAway(id: string, key: string, running: boolean): Promise<void> {
  const at = `${BASE_URL}/v1/conversations/${encodeURIComponent(id)}`
  const ask = (url: string, init: RequestInit) => fetch(url, { ...init, headers: headersFor(key), signal: AbortSignal.timeout(10_000) }).then((res) => res.status, () => 0)
  if (running) await ask(`${at}/stop`, { method: 'POST', body: '{}' })
  for (let attempt = 1; attempt <= DELETE_TRIES; attempt++) {
    const status = await ask(at, { method: 'DELETE' })
    if ((status >= 200 && status < 300) || status === 404) return // 404: it is not there
    console.error(`Cowork: deleting a conversation answered ${status}`)
    if (attempt < DELETE_TRIES) await new Promise((done) => setTimeout(done, patience.again * attempt))
  }
}
