// Prepares the host's talk for our sample circle, then for the same five notes sent as a reader's own, prints the
// questions so that they can be read, and asks for the address of one talk. It needs the host switched on.
// Run: node scripts/check-host.ts http://localhost:5303
import type { HostReadyReply, HostReadyRequest } from '../src/engine/api-types.ts'
import { PASS_HEADER } from '../src/engine/host.ts'
import { sampleWritten } from '../src/engine/sample-notes.ts'
import type { LangCode } from '../src/engine/types.ts'

const base = process.argv[2]
if (!base) throw new Error('Say where the app is: node scripts/check-host.ts http://localhost:5303')
const API = new URL('/api/', base).href

console.log('At Sarvam this costs about 20 rupees the first time, and less after, because translated lines are kept: two answers')
console.log('of our Cowork agent (counted as 2 rupees each, no price is named), lines and notes translated into Hindi and Tamil')
console.log('(most of the sum), and a little for Sarvam 105B and Prism. One address is asked for and nothing is said on it. The app')
console.log('counts that as 7 rupees of the day’s budget.\n')

let failures = 0
let pass = ''
const fail = (what: string) => { failures++; console.log(`FAILED: ${what}`) }
const notes = (lang: LangCode) => sampleWritten.map((n) => ({ section: n.sectionId, line: n.lineId, lang: n.lang, text: n.words, also: n.also[lang] }))

async function homework(name: string, send: HostReadyRequest) {
  console.log(`==== ${name}`)
  const started = Date.now()
  const res = await fetch(`${API}host-ready`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(send) })
  const body = (await res.json().catch(() => ({}))) as HostReadyReply & { error?: string }
  const seconds = ((Date.now() - started) / 1000).toFixed(1)
  if (res.status !== 200) return fail(`${res.status} ${body.error ?? ''} after ${seconds} s`)

  for (const step of body.trace) {
    console.log(`  ${step.product}: ${step.did}${step.made ? ` (made on ${step.made})` : step.cached ? ' (kept)' : `, ${(step.ms / 1000).toFixed(1)} s`}`)
    if (step.rejected) console.log(`    ${step.rejected}`)
  }
  if (!body.ready) return fail(`no talk: fewer than three places passed (${seconds} s)`)
  pass = body.pass
  console.log(`\n  Ready in ${seconds} s, by ${body.by}${body.prepared ? `, prepared on ${body.prepared}` : ''}`)
  body.points.forEach((p, i) => {
    const whose = p.whose.map((w) => (w === 'reader' ? 'the reader' : `note ${w + 1}`)).join(' and ')
    console.log(`\n  ${i + 1}. ${p.sectionId} ${p.lineId}, ${whose}${p.differ ? ', seen two ways' : ''}\n     Line: ${p.line}\n     Why:  ${p.why}\n     Ask:  ${p.ask}`)
  })
  console.log(`\n  Hello: ${body.hello}\n  Names: ${body.tell.names}\n`)
}

await homework('the sample circle, English', { book: 'home-coming', lang: 'en-IN', said: [], notes: [], sample: true })
await homework('the sample circle, Hindi', { book: 'home-coming', lang: 'hi-IN', said: [], notes: [], sample: true })
for (const [lang, name] of [['hi-IN', 'Hindi'], ['ta-IN', 'Tamil']] as const)
  await homework(`the same notes as a reader's own, ${name}`, { book: 'home-coming', lang, said: [], notes: notes(lang) })

console.log('==== the address of one talk')
// As Sarvam's package asks for it, with the base it is given.
const open = (headers: Record<string, string>) => fetch(`${API}host-open?of=orgs/-/workspaces/-/apps/-/url&interaction_type=call&version=1`, { headers })
const refused = await open({})
if (refused.status === 403) console.log('  Without a pass it is refused (403).')
else fail(`without a pass it answered ${refused.status}`)
if (!pass) fail('there is no pass to open a talk with')
else {
  const res = await open({ [PASS_HEADER]: pass })
  const body = (await res.json().catch(() => ({}))) as { url?: string; reference_id?: string; error?: string }
  // The address is not printed: whoever has it can talk on our account.
  if (res.status === 200 && body.url && body.reference_id) console.log(`  With the pass an address came, to ${new URL(body.url).host}.`)
  else fail(`with the pass it answered ${res.status} ${body.error ?? ''}`)
}

console.log(failures ? `\n${failures} did not go as they should.` : '\nAll went as it should.')
process.exit(failures ? 1 : 0)
