// Takes a note said aloud the whole way once, against a running app with the part switched on:
//   node scripts/check-voice.ts http://localhost:5301 some.wav
// The recording is WAV, 5 to 30 seconds of one person speaking. One line for each step, and no voice is left behind.
// Against Sarvam this costs about one rupee, and whatever Sarvam charges for making a voice.
import { readFileSync } from 'node:fs'
import type { CarryReply, NoteSaid, TidyReply, VoiceCopy, VoiceMakeReply } from '../src/engine/api-types.ts'

const [base, file] = process.argv.slice(2)
if (!base || !file) {
  console.error('Give the address of the running app and a WAV file: node scripts/check-voice.ts http://localhost:5301 some.wav')
  process.exit(1)
}
const PLACE = { book: 'home-coming', section: 's1' }

type Reply = { status: number; body: any; bytes: number }
async function ask(path: string, send: object | Buffer): Promise<Reply> {
  const isSound = Buffer.isBuffer(send)
  const res = await fetch(new URL(`/api/${path}`, base), {
    method: 'POST',
    headers: { 'Content-Type': isSound ? 'audio/wav' : 'application/json' },
    body: isSound ? new Uint8Array(send) : JSON.stringify(send),
  })
  if (res.headers.get('content-type')?.startsWith('audio/')) return { status: res.status, body: {}, bytes: (await res.arrayBuffer()).byteLength }
  return { status: res.status, body: await res.json().catch(() => ({ error: 'the reply was not JSON' })), bytes: 0 }
}

// Stops the run at the first step that did not come out as it should.
async function step(name: string, path: string, send: object | Buffer, wants: number, passes: (reply: Reply) => boolean, shows: (reply: Reply) => string): Promise<any> {
  const started = Date.now()
  const reply = await ask(path, send)
  const ok = reply.status === wants && passes(reply)
  const said = !ok ? `${reply.body.error ?? JSON.stringify(reply.body)}` : shows(reply)
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${reply.status} ${String(Date.now() - started).padStart(5)} ms  ${name.padEnd(22)} ${said.slice(0, 120)}`)
  if (!ok) throw new Error(name)
  return reply.body
}
const sound = (reply: Reply) => `${reply.bytes} bytes of sound`

console.log('At Sarvam this costs about one rupee, and whatever Sarvam charges for making a voice.')
const recording = readFileSync(file)
let copy: VoiceCopy | undefined
let taken = false
try {
  const tidy: TidyReply = await step('tidy', `tidy?book=${PLACE.book}&lang=en-IN`, recording, 200, (r) => r.body.text !== '', (r) => r.body.text)
  const lang = tidy.lang ?? 'en-IN'
  const to = lang === 'en-IN' ? 'hi-IN' : 'en-IN'
  const made: VoiceMakeReply = await step('make a voice', `voice?do=make&book=${PLACE.book}&lang=${lang}`, recording, 200, (r) => 'copy' in r.body, (r) => `kept until day ${r.body.copy.until}`)
  copy = (made as { copy: VoiceCopy }).copy
  const note: NoteSaid = { ...PLACE, line: 'p1.l1', lang, words: [...tidy.text].slice(0, 400).join('').trim() }
  const { seal } = await step('seal the note', 'voice?do=seal', { copy, note }, 200, (r) => !!r.body.seal, (r) => `${r.body.seal.length} letters`)
  const carry = (): Promise<CarryReply> => step(`carry to ${to}`, 'carry', { text: note.words, from: lang, to, closely: true }, 200, (r) => !!r.body.text,
    (r) => (r.body.proof ? r.body.text : 'no proof: the meaning check did not pass this translation'))
  let over = await carry()
  if (!over.proof) over = await carry() // a translation can miss once and pass the next time
  const own = { seal, note, text: note.words, lang }
  const theirs = over.proof ? { seal, note, text: over.text.trim(), lang: to, proof: over.proof } : undefined
  await step(`say in ${lang}`, 'voice?do=say', own, 200, (r) => r.bytes > 0, sound)
  if (theirs) await step(`say in ${to}`, 'voice?do=say', theirs, 200, (r) => r.bytes > 0, sound)
  else {
    console.log(`not tried: saying it in ${to}, as no translation passed. The app would show it and not say it`)
    process.exitCode = 1
  }
  const said = theirs ?? own
  await step('a changed word', 'voice?do=say', { ...said, text: `${said.text} ${said.text.split(' ')[0]}` }, 403, () => true, (r) => `refused: ${r.body.error}`)
  await step('another line', 'voice?do=say', { ...own, note: { ...note, line: 'p1.l2' } }, 403, () => true, (r) => `refused: ${r.body.error}`)
  await step('take the voice back', 'voice?do=back', { copies: [copy] }, 200, (r) => r.body.left?.length === 0, () => 'gone')
  taken = true
  await step('say after taking back', 'voice?do=say', own, 410, (r) => r.body.gone === true, (r) => `refused: ${r.body.error}`)
} catch (err) {
  console.log(`stopped at: ${err instanceof Error ? err.message : err}`)
  process.exitCode = 1
} finally {
  // Whatever went wrong, the voice does not stay.
  if (copy && !taken) {
    const reply = await ask('voice?do=back', { copies: [copy] }).catch(() => undefined)
    const gone = reply?.status === 200 && reply.body.left.length === 0
    console.log(gone ? 'the voice was taken back' : `the voice may still be there: ${copy.voice}. The daily clean-up deletes it after 13 days`)
    if (!gone) process.exitCode = 1
  }
}
