// Calls every function of the reading loop once against the running app and prints one line for each.
// Start the app with `npm run dev`, then run: node scripts/check-api.ts
// It makes about 30 calls to Sarvam, so run it when something changed, not in a loop.
import type { LangCode } from '../src/engine/types.ts'
import type { QuestionReply, TraceStep } from '../src/engine/api-types.ts'

const API = 'http://localhost:5173/api/'
const PLACE = { book: 'home-coming', section: 's1' }
const AT_ONCE = 4

type Reply = { status: number; ms: number; body: any; audio?: ArrayBuffer }
type Check = {
  name: string
  path: string
  send?: object | ArrayBuffer // sent as a POST; without it the call is a GET
  type?: string // the content type when send is sound
  wants?: number // the status we expect, 200 unless said
  passes?: (reply: Reply) => boolean
  shows: (body: any, reply: Reply) => string
}

let failures = 0

async function call({ path, send, type }: Check): Promise<Reply> {
  const started = Date.now()
  const isSound = send instanceof ArrayBuffer
  const res = await fetch(API + path, send && {
    method: 'POST',
    headers: { 'Content-Type': isSound ? type! : 'application/json' },
    body: isSound ? send : JSON.stringify(send),
  })
  if (res.headers.get('content-type')?.startsWith('audio/')) {
    const audio = await res.arrayBuffer()
    const trace: TraceStep[] = JSON.parse(decodeURIComponent(res.headers.get('x-trace') ?? '%5B%5D'))
    return { status: res.status, ms: Date.now() - started, body: { trace }, audio }
  }
  const body = await res.json().catch(() => ({ error: 'not JSON' }))
  return { status: res.status, ms: Date.now() - started, body }
}

// Runs the checks a few at a time and returns the replies in the order the checks were given.
async function run(checks: Check[]): Promise<Reply[]> {
  const replies: Reply[] = []
  let next = 0
  const worker = async () => {
    while (next < checks.length) {
      const at = next++
      const check = checks[at]
      const reply = await call(check)
      const ok = reply.status === (check.wants ?? 200) && (check.passes?.(reply) ?? true)
      if (!ok) failures++
      const text = reply.body.error ?? check.shows(reply.body, reply)
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${reply.status} ${String(reply.ms).padStart(5)} ms  ${check.name.padEnd(24)} ${text.slice(0, 150)}`)
      replies[at] = reply
    }
  }
  await Promise.all(Array.from({ length: AT_ONCE }, worker))
  return replies
}

const at = (extra: Record<string, string>) => new URLSearchParams({ ...PLACE, ...extra }).toString()
const inHindi = (text: string) => /\p{Script=Devanagari}/u.test(text)

// 1. The question everyone gets, and five new ones to see how often writing one works.
const [asked] = await run([
  { name: 'question', path: `question?${at({ lang: 'en-IN' })}`, shows: (b) => `${b.question} (${b.expected}) ${b.lineIds}` },
  ...[1, 2, 3, 4, 5].map((n): Check => ({
    name: `question, new ${n}`,
    path: `question?${at({ lang: 'en-IN', fresh: '1' })}`,
    passes: ({ body }) => body.lineIds?.length > 0,
    shows: (b) => `${b.question} (${b.expected}) ${b.lineIds}`,
  })),
  { name: 'question in Hindi', path: `question?${at({ lang: 'hi-IN' })}`, passes: ({ body }) => inHindi(body.question ?? ''), shows: (b) => b.question },
  { name: 'translate to Hindi', path: `translate?${at({ lang: 'hi-IN' })}`, passes: ({ body }) => Object.values(body.lines ?? {}).length === 26, shows: (b) => `${Object.keys(b.lines).length} lines, first: ${b.lines['p1.l1']}` },
  { name: 'translate to Odia', path: `translate?${at({ lang: 'od-IN' })}`, passes: ({ body }) => Object.values(body.lines ?? {}).length === 26, shows: (b) => `${Object.keys(b.lines).length} lines, first: ${b.lines['p1.l1']}` },
])
const { question, expected, lineIds } = asked.body as QuestionReply

// 2. Words carried into another language, a line read aloud, and the companion.
const english: LangCode = 'en-IN'
const spokenWords = 'Phatik wanted everyone to see that he was the leader.'
const [carried, spoken] = await run([
  { name: 'carry to Hindi', path: 'carry', send: { text: expected, from: english, to: 'hi-IN' }, passes: ({ body }) => inHindi(body.text ?? ''), shows: (b) => b.text },
  { name: 'speak a reader', path: 'speak', send: { text: spokenWords, lang: english }, passes: (r) => (r.audio?.byteLength ?? 0) > 5000, shows: (b, r) => `${r.audio?.byteLength} bytes, ${b.trace.length} step` },
  { name: 'speak a line in Hindi', path: `speak?${at({ line: 'p2.l5', lang: 'hi-IN' })}`, passes: (r) => (r.audio?.byteLength ?? 0) > 5000, shows: (b, r) => `${r.audio?.byteLength} bytes, ${b.trace.length} steps` },
  {
    name: 'recap',
    path: 'recap',
    send: { ...PLACE, lineId: 'p4.l2', lang: english, thoughts: ['My brother was just like Makhan'] },
    // The log only rolls after this line, so a recap that mentions it has read too far.
    passes: ({ body }) => !/philosophy, glory|scratch|crying/i.test(body.recap ?? ''),
    shows: (b) => b.recap,
  },
  { name: 'recap in Hindi', path: 'recap', send: { ...PLACE, lineId: 'p6.l2', lang: 'hi-IN', thoughts: [] }, passes: ({ body }) => inHindi(body.recap ?? ''), shows: (b) => b.recap },
  { name: 'reflect', path: 'reflect', send: { ...PLACE, lang: english, thought: 'My brother was just like Makhan' }, passes: ({ body }) => /\?/.test(body.reply ?? ''), shows: (b) => `${b.reply} [${b.lineId}]` },
  { name: 'reflect in Hindi', path: 'reflect', send: { ...PLACE, lang: 'hi-IN', thought: 'मुझे लगता है फटिक अंदर से डरा हुआ था' }, passes: ({ body }) => inHindi(body.reply ?? ''), shows: (b) => `${b.reply} [${b.lineId}]` },
])

// 3. Marking, with the answers made from the question we were given, and the sound from step 2 turned back into words.
const mark = (name: string, answer: string, wants: string): Check => ({
  name: `mark: ${name}`,
  path: 'mark',
  send: { ...PLACE, question, expected, lineIds, answer },
  passes: ({ body }) => body.result === wants,
  shows: (b) => `${b.result} ${JSON.stringify(b.probabilities)}`,
})
await run([
  mark('right', expected, 'right'),
  mark('right, in Hindi', carried.body.text, 'right'),
  mark('wrong', 'Because their mother told them to come home for dinner.', 'not_yet'),
  mark('no answer', "I don't know, sorry", 'no_answer'),
  { name: 'listen', path: `listen?${at({ lang: english })}`, send: spoken.audio, type: 'audio/mpeg', passes: ({ body }) => /Phatik/.test(body.text ?? ''), shows: (b) => `${b.text} (${b.language})` },
  { name: 'listen, no book', path: 'listen', send: spoken.audio, type: 'audio/mpeg', shows: (b) => `${b.text} (${b.language})` },
  { name: 'unknown book', path: 'question?book=none&section=s1&lang=en-IN', wants: 404, shows: () => '' },
  { name: 'empty answer', path: 'mark', send: { ...PLACE, question, expected, lineIds, answer: '' }, wants: 400, shows: () => '' },
  { name: 'wrong method', path: 'mark', wants: 405, shows: () => '' },
])

console.log(failures === 0 ? '\nAll checks passed.' : `\n${failures} failed.`)
process.exitCode = failures === 0 ? 0 : 1
