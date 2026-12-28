// A note said aloud: clean words, the writer's own voice, what is signed, what travels in a link and what the phone keeps.
import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, test } from 'node:test'
import { countCost, spentSoFar } from '../lib/cost'
import { addSpent, asVisitor } from '../lib/limits'
import { carried, mine, openSeal, seal } from '../lib/seal'
import { fromDictate, saysMore } from '../lib/tidy'
import { inParts } from '../lib/voices'
import { numberedLines } from '../src/engine/lines'
import type { NoteSaid, VoiceCopy } from '../src/engine/api-types'
import { getSection } from '../src/books'
import { fromAddress, lengthen, shorten, toAddress } from '../src/engine/letters'
import { forgetSeal, keepCopy, myCopies, sealed, takeBack } from '../src/engine/my-voice'
import { keepCircle, linkOf, LONGEST, openCircle, pack, startCircle, type OpenedCircle } from '../src/engine/circle'
import { change, getTogether, idOf, keepCarried, linkTo, pack as packOne, receive, send, unpack, type Note } from '../src/engine/together'
import { isSeal, readSeal } from '../src/engine/voice-seal'
import { asked, call, sarvamAnswers } from './stand-in'

const functions = import.meta.glob('../api/*.ts') as Record<string, () => Promise<any>>
async function ask(name: string, query = '', init: RequestInit = {}): Promise<Response> {
  const { default: fn } = await functions[`../api/${name}.ts`]()
  return fn.fetch(new Request(`http://localhost/api/${name}${query}`, { method: 'POST', ...init }))
}
const voice = async (act: string, body: object) => call('voice', body, `?do=${act}`)
const wav = (bytes = 2000) => ({ headers: { 'Content-Type': 'audio/wav' }, body: new Uint8Array(bytes) })
const make = async (query = '?do=make&book=home-coming&lang=en-IN') => { const res = await ask('voice', query, wav()); return { status: res.status, body: await res.json() } }

const lines = numberedLines(getSection('home-coming', 's1')!.section)
const said = (more: Partial<NoteSaid> = {}): NoteSaid => ({ book: 'home-coming', section: 's1', line: lines[2].id, lang: 'en-IN', words: 'I stopped here. Do you know anyone like Makhan?', ...more })
const today = () => Math.floor((Date.now() + 5.5 * 3_600_000) / 86_400_000)
const id = (n: number) => `svc-00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
const copyOf = (voice: string, until = today() + 13): VoiceCopy => ({ voice, until, mine: mine(voice, until) })

// ---- Sarvam's voice routes, as their pages describe them ----

type Held = { id: string; name: string; created_at: string; status: string }
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()
const held = (n: number, name = 'reading-circle abcdefgh', days = 1): Held => ({ id: id(n), name, created_at: daysAgo(days), status: 'active' })
const no = (status: number, code: string, more: object = {}) => Response.json({ error: { message: 'pretend', code, request_id: null, ...more } }, { status })
type How = { create?: () => Response | undefined; clone?: () => Response | undefined; delete?: () => Response | undefined; list?: () => Response | undefined }

function workspace(start: Held[] = [], how: How = {}) {
  const voices = [...start]
  const made: FormData[] = [], cloned: FormData[] = [], deleted: string[] = []
  let next = 100
  sarvamAnswers({
    translate: (line) => `अनुवाद: ${line}`,
    write: () => ({ note: 'अनुवाद: मैं यहाँ रुका।' }),
    other: ({ method, path, body }) => {
      if (path === '/voices' && method === 'GET') return how.list?.() ?? Response.json({ status: 'success', data: { voices, total: voices.length } })
      if (path === '/voices/create') {
        made.push(body)
        const refused = how.create?.()
        if (refused) return refused
        if (voices.length >= 50) return no(403, 'TIER_LIMIT_REACHED')
        voices.push({ id: id(next), name: String(body.get('name')), created_at: daysAgo(0), status: 'active' })
        return Response.json({ status: 'success', data: { voice_id: id(next++), status: 'saved' } }, { status: 201 })
      }
      if (path.startsWith('/voices/delete/') && method === 'DELETE') {
        const refused = how.delete?.()
        if (refused) return refused
        const at = voices.findIndex((v) => path.endsWith(v.id))
        if (at < 0) return no(404, 'NOT_FOUND')
        deleted.push(...voices.splice(at, 1).map((v) => v.id))
        return new Response(null, { status: 204 })
      }
      if (path === '/voices/clone') {
        cloned.push(body)
        const refused = how.clone?.()
        if (refused) return refused
        if (!voices.some((v) => v.id === body.get('voice_id'))) return no(404, 'NOT_FOUND')
        return Response.json({ request_id: 'x', audio_b64: Buffer.from(`mp3 ${cloned.length};`).toString('base64') })
      }
    },
  })
  return { voices, made, cloned, deleted }
}

describe('a note said aloud', () => {
  let parts: string | undefined
  const complain = console.error // the server logs what Sarvam refused, which these tests do on purpose
  beforeEach(() => {
    console.error = () => {}
    parts = process.env.VITE_NEW_PARTS
    process.env.VITE_NEW_PARTS = 'voice'
    change({ name: '', arrived: [], sent: [], circles: [], voices: [] })
  })
  afterEach(() => {
    console.error = complain
    if (parts === undefined) delete process.env.VITE_NEW_PARTS
    else process.env.VITE_NEW_PARTS = parts
  })

  // ---- what is signed ----

  test('a seal opens for its own note and nothing else, with any letter of it or any part of the note changed', () => {
    const note = said(), until = today() + 13, made = seal(id(7), until, note)
    assert.deepEqual(openSeal(made, note), { voice: id(7), until })
    assert.equal(made.length, 47)
    for (let i = 0; i < made.length; i++) assert.equal(openSeal(made.slice(0, i) + (made[i] === 'A' ? 'B' : 'A') + made.slice(i + 1), note), null, `letter ${i}`)
    for (const changed of [{ book: 'alice' }, { section: 's2' }, { line: lines[3].id }, { lang: 'hi-IN' }, { words: `${note.words}!` }] as Partial<NoteSaid>[])
      assert.equal(openSeal(made, { ...note, ...changed }), null, Object.keys(changed)[0])
    assert.equal(openSeal(made.slice(0, -4), note), null)
    const key = process.env.SARVAM_API_KEY
    process.env.SARVAM_API_KEY = 'another'
    assert.equal(openSeal(made, note), null, 'another key')
    delete process.env.SARVAM_API_KEY
    assert.throws(() => seal(id(7), until, note), /no Sarvam key/)
    process.env.SARVAM_API_KEY = key
  })
  test('a voice named otherwise is carried as it is spelt, and one too long for a link is not sealed', () => {
    const note = said(), made = seal('voice_42', 20_900, note)
    assert.deepEqual(openSeal(made, note), { voice: 'voice_42', until: 20_900 })
    assert.ok(isSeal(seal('x', 20_900, note)) && isSeal(seal('y'.repeat(64), 20_900, note)))
    assert.throws(() => seal('y'.repeat(65), 20_900, note))
    assert.equal(readSeal('not a seal'), null)
  })
  test('a proof of a translation, or a phone’s own mark, can never pass for a seal or for each other', () => {
    const note = said(), proof = carried(note.words, 'en-IN', 'hi-IN', 'मैं')
    assert.equal(openSeal(proof, note), null)
    assert.equal(openSeal(mine(id(1), today()), note), null)
    assert.notEqual(proof, mine(id(1), today()))
    for (const other of [carried(`${note.words}!`, 'en-IN', 'hi-IN', 'मैं'), carried(note.words, 'bn-IN', 'hi-IN', 'मैं'), carried(note.words, 'en-IN', 'ta-IN', 'मैं'), carried(note.words, 'en-IN', 'hi-IN', 'हम')])
      assert.notEqual(other, proof)
  })

  // ---- the server ----

  test('the whole way: a copy is made, the note sealed, said in two languages, and taken back', async () => {
    const at = workspace()
    const made = await make()
    assert.equal(made.status, 200)
    const copy: VoiceCopy = made.body.copy
    assert.equal(copy.until, today() + 13)
    assert.equal(made.body.trace[0].product, 'Sarvam Content Studio')
    const form = at.made[0], file = form.get('file') as File
    assert.match(String(form.get('name')), /^reading-circle [a-z]{8}$/)
    assert.deepEqual([file.name, file.type, form.get('language')], ['note.wav', 'audio/wav', 'en-IN'])

    const note = said()
    const sealedNote = await voice('seal', { copy, note })
    assert.equal(sealedNote.status, 200)
    const own = await ask('voice', '?do=say', { body: JSON.stringify({ seal: sealedNote.body.seal, note, text: note.words, lang: 'en-IN' }) })
    assert.equal(own.status, 200)
    assert.equal(own.headers.get('content-type'), 'audio/mpeg')
    assert.equal(await own.text(), 'mp3 1;')
    assert.equal(JSON.parse(decodeURIComponent(own.headers.get('x-trace')!))[0].did, 'Said the note in a copy of its writer’s voice')
    const clone = at.cloned[0]
    assert.deepEqual([clone.get('voice_id'), clone.get('text'), clone.get('language_code'), clone.get('output_audio_codec')], [copy.voice, note.words, 'en-IN', 'mp3'])

    const over = await call('carry', { text: note.words, from: 'en-IN', to: 'hi-IN', closely: true })
    assert.equal(over.body.proof, carried(note.words, 'en-IN', 'hi-IN', over.body.text.trim()))
    const theirs = await ask('voice', '?do=say', { body: JSON.stringify({ seal: sealedNote.body.seal, note, text: over.body.text, lang: 'hi-IN', proof: over.body.proof }) })
    assert.equal(theirs.status, 200)

    assert.deepEqual((await voice('back', { copies: [copy] })).body, { left: [] })
    assert.deepEqual(at.deleted, [copy.voice])
    const after = await voice('say', { seal: sealedNote.body.seal, note, text: note.words, lang: 'en-IN' })
    assert.deepEqual([after.status, after.body.gone], [410, true])
  })

  test('nothing but the note’s words or their checked translation is said, and Sarvam is not asked', async () => {
    const at = workspace([held(1)])
    const note = said(), made = (await voice('seal', { copy: copyOf(id(1)), note })).body.seal
    const proof = carried(note.words, 'en-IN', 'hi-IN', 'मैं यहाँ रुका।')
    const good = { seal: made, note, text: 'मैं यहाँ रुका।', lang: 'hi-IN', proof }
    assert.equal((await ask('voice', '?do=say', { body: JSON.stringify(good) })).status, 200)
    at.cloned.length = 0
    const bad: Record<string, object> = {
      'a changed word': { ...good, text: 'मैं वहाँ रुका।' },
      'another language than was proved': { ...good, lang: 'ta-IN' },
      'no proof': { ...good, proof: undefined },
      'a changed proof': { ...good, proof: `${proof}x` },
      'their own words as another language': { ...good, text: note.words, proof: undefined },
      'other words of their own': { ...good, text: 'Send me money.', lang: 'en-IN', proof: undefined },
      'another line': { ...good, note: said({ line: lines[3].id }) },
      'another section': { ...good, note: said({ section: 's2', line: 'p1.l1' }) },
      'another book': { ...good, note: said({ book: 'leaf', section: 's1', line: numberedLines(getSection('leaf', 's1')!.section)[0].id }) },
      'other words in the note': { ...good, note: said({ words: 'Something else.' }), text: 'Something else.', lang: 'en-IN' },
      'another language of the note': { ...good, note: said({ lang: 'mr-IN' }) },
      'no seal': { ...good, seal: undefined },
      'a changed seal': { ...good, seal: `${made.slice(0, -3)}abc` },
    }
    for (const [what, body] of Object.entries(bad)) {
      const { status, body: reply } = await voice('say', body)
      assert.deepEqual([what, status, reply.gone, reply.out], [what, 403, undefined, undefined])
    }
    assert.equal(at.cloned.length, 0)
  })
  test('the words are cleaned before they are sealed, as the one who opens the link will have them', async () => {
    workspace([held(1)])
    const messy = '  I stopped here.\r\n\r\n\r\n\r\nDid‮ you?  '
    const made = (await voice('seal', { copy: copyOf(id(1)), note: said({ words: messy }) })).body.seal
    const opened = unpack(packOne({ bookId: 'home-coming', sectionId: 's1', lineId: lines[2].id, from: '', lang: 'en-IN', to: null, words: messy, day: today(), dye: 'madder' }), { voice: made })
    assert.ok('note' in opened)
    assert.ok(openSeal(made, said({ words: opened.note.words })))
  })
  test('a seal is given only to the phone that the copy was made for', async () => {
    workspace()
    const copy = copyOf(id(1))
    for (const [what, other] of Object.entries({ voice: { ...copy, voice: id(2) }, until: { ...copy, until: copy.until + 1 }, mine: { ...copy, mine: `${copy.mine.slice(1)}A` }, nothing: {} }))
      assert.deepEqual([what, (await voice('seal', { copy: other, note: said() })).status], [what, 403])
    const old = await voice('seal', { copy: copyOf(id(1), today() - 1), note: said() })
    assert.deepEqual([old.status, old.body.gone], [410, true])
    assert.equal((await voice('seal', { copy: copyOf(id(1), today()), note: said() })).status, 200, 'the last day still counts')
  })
  test('a note is 1 to 400 letters, at a line that is there', async () => {
    workspace()
    const at = (note: NoteSaid) => voice('seal', { copy: copyOf(id(1)), note })
    assert.equal((await at(said({ words: 'क'.repeat(400) }))).status, 200)
    assert.equal((await at(said({ words: 'क'.repeat(401) }))).status, 400)
    assert.equal((await at(said({ words: ' \n ' }))).status, 400)
    assert.equal((await at(said({ line: 'p99.l1' }))).status, 404)
  })
  test('after its last day a voice says nothing more', async () => {
    const at = workspace([held(1)])
    const note = said(), made = seal(id(1), today() - 1, note)
    const { status, body } = await voice('say', { seal: made, note, text: note.words, lang: 'en-IN' })
    assert.deepEqual([status, body.gone], [410, true])
    assert.equal(at.cloned.length, 0)
  })
  test('a voice that is not there any more says so, and another fault of Sarvam’s is not taken for that', async () => {
    const note = said(), body = { seal: seal(id(1), today() + 2, note), note, text: note.words, lang: 'en-IN' }
    workspace([])
    assert.equal((await voice('say', body)).body.gone, true, '404')
    workspace([], { clone: () => no(400, 'invalid_request_error') })
    assert.equal((await voice('say', body)).body.gone, true, '400 and it is not on the list')
    workspace([held(1)], { clone: () => no(400, 'invalid_request_error') })
    const other = await voice('say', body)
    assert.deepEqual([other.status, other.body.gone], [502, undefined])
  })
  test('a long translation is said in parts that end with their sentences, and the sound is joined', async () => {
    const at = workspace([held(1)])
    const sentence = 'यह एक लंबा वाक्य है जो कई बार आता है।', text = Array(40).fill(sentence).join(' ')
    const parts = inParts(text)
    assert.ok(parts.length === 2 && parts.every((p) => p.length <= 1000 && p.endsWith('।')))
    assert.equal(parts.join(' '), text)
    assert.deepEqual(inParts('क'.repeat(2500)).map((p) => p.length), [1000, 1000, 500])
    const note = said()
    const res = await ask('voice', '?do=say', { body: JSON.stringify({ seal: seal(id(1), today(), note), note, text, lang: 'hi-IN', proof: carried(note.words, 'en-IN', 'hi-IN', text) }) })
    assert.equal(await res.text(), 'mp3 1;mp3 2;')
    assert.deepEqual(at.cloned.map((f) => f.get('text')), parts)
  })

  test('no voice is copied for a children’s book, or for a book that is not on the shelf', async () => {
    const at = workspace([held(1)])
    for (const book of ['tiger-brahman', 'own-1234']) {
      assert.equal((await make(`?do=make&book=${book}&lang=en-IN`)).status, 403)
      const note = said({ book, section: 's1', line: 'p1.l1' })
      assert.equal((await voice('seal', { copy: copyOf(id(1)), note })).status, 403)
      assert.equal((await voice('say', { seal: seal(id(1), today(), note), note, text: note.words, lang: 'en-IN' })).status, 403)
    }
    assert.equal(at.made.length + at.cloned.length, 0)
  })
  test('a copy is made only from WAV of a sensible size', async () => {
    const at = workspace()
    const post = async (type: string, bytes: number) => (await ask('voice', '?do=make&book=home-coming&lang=en-IN', { headers: { 'Content-Type': type }, body: new Uint8Array(bytes) })).status
    assert.deepEqual([await post('audio/webm', 2000), await post('audio/wav', 4_000_001), await post('audio/wav', 10), await post('text/plain', 2000)], [400, 400, 400, 400])
    assert.equal(at.made.length, 0)
  })
  test('one visitor has six voices copied in a day at most, a recording that failed is not counted, and the next visitor may', async () => {
    const spent = process.env.SARVAM_RUPEES_A_DAY
    process.env.SARVAM_RUPEES_A_DAY = '300'
    const by = (address: string) => ask('voice', '?do=make&book=home-coming&lang=en-IN', { ...wav(), headers: { 'Content-Type': 'audio/wav', 'x-real-ip': address } })
    workspace([], { create: () => no(422, 'VALIDATION_FAILED', { failed_checks: ['duration'] }) })
    assert.equal((await (await by('10.6.0.1')).json()).problem, 'short')
    const { made } = workspace()
    for (let n = 0; n < 6; n++) assert.equal((await by('10.6.0.1')).status, 200)
    const seventh = await by('10.6.0.1')
    assert.equal(seventh.status, 429)
    assert.equal((await seventh.json()).out, undefined)
    assert.equal(made.length, 6)
    assert.equal((await by('10.6.0.2')).status, 200)
    if (spent === undefined) delete process.env.SARVAM_RUPEES_A_DAY
    else process.env.SARVAM_RUPEES_A_DAY = spent
  })
  test('a recording Sarvam will not take is called too short or not clear', async () => {
    const failed = (checks: string[]) => workspace([], { create: () => no(422, 'VALIDATION_FAILED', { failed_checks: checks }) })
    for (const [checks, problem] of [[['duration'], 'short'], [['vocal_duration'], 'short'], [['speech_ratio'], 'short'], [['snr'], 'unclear'], [['single_speaker'], 'unclear'], [['volume'], 'unclear']] as const) {
      failed([...checks])
      const { status, body } = await make()
      assert.deepEqual([checks[0], status, body.problem, body.copy], [checks[0], 200, problem, undefined])
      assert.ok(body.trace[0].rejected)
    }
    workspace([], { create: () => no(422, 'INVALID_REQUEST') })
    assert.equal((await make()).status, 502, 'a form we filled wrongly is not the reader’s recording')
  })

  test('old copies of ours are deleted, and nobody else’s ever', async () => {
    const at = workspace([held(1, 'reading-circle aaaaaaaa', 13.1), held(2, 'reading-circle bbbbbbbb', 12.9), held(3, 'Somebody’s own', 90), held(4, 'reading-circlet', 90)])
    const res = await ask('voices-clean', '', { method: 'GET' })
    assert.deepEqual(await res.json(), { deleted: 1 })
    assert.deepEqual(at.deleted, [id(1)])
  })
  test('when 48 of the 50 places are taken, the oldest of ours make room', async () => {
    const theirs = Array.from({ length: 40 }, (_, n) => held(n, 'Somebody’s own', 30))
    const at = workspace([...theirs, ...Array.from({ length: 9 }, (_, n) => held(40 + n, 'reading-circle cccccccc', 9 - n))])
    assert.equal((await make()).status, 200)
    assert.deepEqual(at.deleted, [id(40), id(41)], 'down to 47, the oldest first, then the new one takes a place')
    const full = workspace(Array.from({ length: 50 }, (_, n) => held(n, 'Somebody’s own', 30)))
    const refused = await make()
    assert.deepEqual([refused.status, refused.body.out], [429, undefined])
    assert.equal(full.deleted.length, 0)
  })
  test('a place that was taken in the meantime: our oldest goes and it is tried once more', async () => {
    let tries = 0
    const at = workspace([held(1, 'reading-circle aaaaaaaa', 5), held(2, 'reading-circle bbbbbbbb', 3), held(3, 'Theirs', 9)], { create: () => (++tries === 1 ? no(403, 'TIER_LIMIT_REACHED') : undefined) })
    assert.equal((await make()).status, 200)
    assert.deepEqual([at.deleted, at.made.length], [[id(1)], 2])
  })
  test('that every place is taken is never told as Sarvam being out, and a real refusal still is', async () => {
    const note = said(), body = { seal: seal(id(1), today() + 2, note), note, text: note.words, lang: 'en-IN' }
    const full = () => no(403, 'TIER_LIMIT_REACHED')
    for (const [what, how] of [['create', { create: full }], ['create, list', { create: full, list: full }], ['clone', { clone: full }], ['list', { list: full }]] as [string, How][]) {
      workspace([held(1)], how)
      for (const reply of [await make(), ...(what === 'clone' ? [await voice('say', body)] : [])])
        assert.equal(reply.body.out, undefined, what)
    }
    workspace([held(1)], { create: full })
    assert.equal((await make()).status, 429)
    workspace([held(1)], { create: () => no(403, 'invalid_api_key_error') })
    const dead = await make()
    assert.deepEqual([dead.status, dead.body.out], [503, true])
  })

  test('taking back: gone already counts, what did not go or is not this phone’s is left', async () => {
    const at = workspace([held(1), held(2)])
    const copies = [copyOf(id(1)), copyOf(id(9)), { ...copyOf(id(2)), mine: 'x' }]
    assert.deepEqual((await voice('back', { copies })).body, { left: [id(2)] })
    assert.deepEqual(at.deleted, [id(1)])
    assert.equal(asked.filter((a) => a.method === 'DELETE').length, 2, 'nothing is asked for the one that is not theirs')
    workspace([held(1)], { delete: () => no(500, 'internal_server_error') })
    assert.deepEqual((await voice('back', { copies: [copyOf(id(1))] })).body, { left: [id(1)] })
  })
  test('when the day’s budget is used up, voices can still be taken back and cleared away', async () => {
    const spent = process.env.SARVAM_RUPEES_A_DAY
    process.env.SARVAM_RUPEES_A_DAY = '0.001'
    await asVisitor(null, () => addSpent(1))
    const at = workspace([held(1), held(2, 'reading-circle aaaaaaaa', 20)])
    assert.deepEqual((await voice('back', { copies: [copyOf(id(1))] })).body, { left: [] })
    assert.deepEqual(await (await ask('voices-clean', '', { method: 'GET' })).json(), { deleted: 1 })
    const made = await make()
    assert.deepEqual([made.status, made.body.out, at.made.length], [503, true, 0])
    if (spent === undefined) delete process.env.SARVAM_RUPEES_A_DAY
    else process.env.SARVAM_RUPEES_A_DAY = spent
  })
  test('what a voice costs is counted', () => {
    const form = new FormData()
    form.set('text', 'क'.repeat(500))
    const near = (got: number, want: number) => assert.ok(Math.abs(got - want) < 1e-9, `${got}, not ${want}`)
    near(countCost('/voices/clone', form, {}), 1)
    near(countCost('/v2/dictate', new FormData(), { usage: { audio_duration_s: 12 } }), 0.1)
    near(countCost('/v2/dictate', new FormData(), {}), 0.25)
    near(countCost('/voices/create', new FormData(), {}), 1)
    assert.ok(spentSoFar() > 2)
  })
  test('without the part switched on there is nothing: no functions, and no proof', async () => {
    for (const off of ['', 'host', undefined]) {
      if (off === undefined) delete process.env.VITE_NEW_PARTS
      else process.env.VITE_NEW_PARTS = off
      workspace([held(1)])
      assert.equal((await voice('seal', { copy: copyOf(id(1)), note: said() })).status, 404)
      assert.equal((await make()).status, 404)
      assert.equal((await ask('tidy', '?book=alice&lang=en-IN', wav())).status, 404)
      assert.equal((await ask('voices-clean', '', { method: 'GET' })).status, 404)
      assert.equal(asked.length, 0)
      const over = await call('carry', { text: 'I stopped here.', from: 'en-IN', to: 'hi-IN', closely: true })
      assert.deepEqual([over.status, 'proof' in over.body], [200, false])
    }
  })
  test('only a translation that passed, asked for closely, gets a proof', async () => {
    workspace()
    assert.ok((await call('carry', { text: 'I stopped here.', from: 'en-IN', to: 'hi-IN', closely: true })).body.proof)
    assert.equal((await call('carry', { text: 'I stopped here.', from: 'en-IN', to: 'hi-IN' })).body.proof, undefined)
    sarvamAnswers({ translate: (line) => `अनुवाद ${line}`, write: () => ({ note: 'मैं रुका।' }), judge: (question) => (question.includes('changes') ? { noul: 0.9 } : { probabilities: {} }) })
    const unsure = await call('carry', { text: 'I stopped here.', from: 'en-IN', to: 'hi-IN', closely: true })
    assert.deepEqual([unsure.body.unsure, unsure.body.proof], [true, undefined])
  })

  // ---- clean words ----

  const dictated = (data: object) => sarvamAnswers({ other: ({ path }) => (path === '/v2/dictate' ? Response.json({ request_id: 'x', model: 'dictate-v1-pretend', corrections: [], degraded: null, usage: { audio_duration_s: 4 }, language_code: 'en-IN', ...data }) : undefined) })
  const tidied = async (query = '?book=home-coming&lang=en-IN') => (await (await ask('tidy', query, wav())).json())
  test('Dictate is asked as its page says, with the book’s names and none for a brought book', async () => {
    dictated({ transcript: 'um, I I stopped here', text: 'I stopped here.' })
    const reply = await tidied()
    assert.deepEqual([reply.text, reply.heard, reply.lang, reply.tidied], ['I stopped here.', 'um, I I stopped here', 'en-IN', true])
    assert.deepEqual([reply.trace[0].product, reply.trace[0].model, reply.trace[0].input, reply.trace[0].output], ['Sarvam Dictate', 'dictate-v1-pretend', 'um, I I stopped here', 'I stopped here.'])
    const form = asked[0].body as FormData
    assert.deepEqual([form.get('language_code'), form.get('mode'), form.get('style')], ['auto', 'codemix', '{"preset":"clean"}'])
    assert.ok(JSON.parse(String(form.get('vocabulary'))).some((v: { word: string }) => v.word === 'Phatik'))
    assert.deepEqual([...form.keys()].sort(), ['file', 'language_code', 'mode', 'style', 'vocabulary'])
    await tidied('?book=own-abc&lang=en-IN')
    assert.equal((asked.at(-1)!.body as FormData).has('vocabulary'), false)
  })
  test('Odia is or-IN at Dictate and od-IN here, and a language we do not have is none', async () => {
    assert.deepEqual([fromDictate('or-IN'), fromDictate('od-IN'), fromDictate('hi-IN'), fromDictate('fr-FR'), fromDictate(null)], ['od-IN', 'od-IN', 'hi-IN', null, null])
    dictated({ transcript: 'ଓଡ଼ିଆ', text: 'ଓଡ଼ିଆ।', language_code: 'or-IN' })
    assert.equal((await tidied()).lang, 'od-IN')
    const at = workspace([held(1)])
    const note = said({ lang: 'od-IN', words: 'ଓଡ଼ିଆ।' })
    await ask('voice', '?do=say', { body: JSON.stringify({ seal: seal(id(1), today(), note), note, text: note.words, lang: 'od-IN' }) })
    assert.equal(at.cloned[0].get('language_code'), 'od-IN')
  })
  test('clean words that say more than was heard are not used', async () => {
    assert.equal(saysMore('abcd', 'abc'), false)
    assert.equal(saysMore('abcde', 'abc'), true)
    assert.equal(saysMore('', 'um'), true)
    assert.equal(saysMore('', ''), false)
    assert.equal(saysMore('Phatik, stop.', 'um fatik fatik stop stop'), false)
    for (const text of ['I stopped here, and I think he is a wicked boy.', '', '...']) {
      dictated({ transcript: 'I stopped here', text })
      const reply = await tidied()
      assert.deepEqual([reply.text, reply.tidied], ['I stopped here', false])
      assert.ok(reply.trace[0].rejected)
    }
  })
  test('when Dictate could not finish, the words are as heard, and when nobody spoke there are none', async () => {
    dictated({ transcript: 'um I stopped', text: 'um I stopped', degraded: 'llm_timeout' })
    const raw = await tidied()
    assert.deepEqual([raw.text, raw.tidied], ['um I stopped', false])
    dictated({ transcript: '', text: '', language_code: null })
    const silent = await (await ask('tidy', '?book=alice&lang=en-IN', wav())).json()
    assert.deepEqual([silent.text, silent.heard, silent.lang], ['', '', null])
    dictated({ transcript: '', text: '', degraded: 'asr_timeout' })
    assert.equal((await ask('tidy', '?book=alice', wav())).status, 502)
  })

  // ---- links ----

  const note = (more: Partial<Note> = {}): Note => ({ bookId: 'home-coming', sectionId: 's1', lineId: lines[2].id, from: 'Amma', lang: 'hi-IN', to: null, words: 'यहाँ रुकना।', day: today(), dye: 'madder', ...more })
  const mark = (n = 1) => seal(id(n), today() + 13, said({ lang: 'hi-IN', words: 'यहाँ रुकना।' }))
  const open = (link: string): OpenedCircle => {
    const [book, packed] = link.split('#/circle/')[1].split('/')
    const opened = openCircle(book, packed)
    assert.ok(!('problem' in opened))
    return opened
  }
  const listed = (link: string): unknown[][] => JSON.parse(lengthen(fromAddress(link.split('/').at(-1)!)))[5]

  test('one note’s seal rides beside it in the link: the note is the same note, and an older app still opens it', () => {
    const plain = note(), withVoice = note({ voice: mark() })
    assert.equal(packOne(withVoice), packOne(plain))
    assert.equal(idOf(withVoice), idOf(plain))
    assert.equal(linkTo(withVoice), `${linkTo(plain)}?voice=${mark()}`)
    Object.assign(location, { hash: `#/note/${packOne(plain)}?voice=${mark()}` })
    const opened = unpack(packOne(plain))
    assert.ok('note' in opened)
    assert.deepEqual([opened.note.voice, opened.id], [mark(), idOf(plain)])
    const elsewhere = unpack(packOne(note({ words: 'दूसरी' })))
    assert.ok('note' in elsewhere && !('voice' in elsewhere.note), 'a seal in the address belongs to the note in the address')
    Object.assign(location, { hash: '' })
    const old = unpack(packOne(plain))
    assert.ok('note' in old && !('voice' in old.note))
  })
  test('a seal that cannot be one is left off, and the note is not called broken', () => {
    for (const bad of ['short', 'a'.repeat(121), `${'a'.repeat(30)}%`, '', 7, null]) {
      const opened = unpack(packOne(note()), { voice: bad })
      assert.ok('note' in opened && !('voice' in opened.note), String(bad))
    }
  })
  test('the version its writer heard travels with the note, and the friend is given those very words', () => {
    const heard = { lang: 'ta-IN' as const, text: 'இங்கே நில்லுங்கள்.', proof: carried('यहाँ रुकना।', 'hi-IN', 'ta-IN', 'இங்கே நில்லுங்கள்.') }
    const plain = note(), full = note({ voice: mark(), heard })
    assert.equal(idOf(full), idOf(plain), 'it is the same note')
    const [, beside] = linkTo(full).split('?')
    Object.assign(location, { hash: `#/note/${packOne(plain)}?${beside}` })
    const opened = unpack(packOne(plain))
    Object.assign(location, { hash: '' })
    assert.ok('note' in opened)
    assert.deepEqual([opened.note.voice, opened.note.heard], [mark(), heard])
    change({ arrived: [], sent: [], circles: [] })
    const kept = receive(opened.note, opened.id)
    assert.deepEqual([kept.carried, kept.proofs], [{ 'ta-IN': heard.text }, { 'ta-IN': heard.proof }])
    assert.ok(!('heard' in kept))
    // The same note, first opened from a link without either.
    change({ arrived: [] })
    receive(plain, opened.id)
    assert.deepEqual(receive(opened.note, opened.id).carried, { 'ta-IN': heard.text })
    change({ arrived: [], sent: [], circles: [] })
  })
  test('a version that cannot be right is left off', () => {
    const good = { lang: 'ta-IN', text: 'இங்கே.', proof: 'a'.repeat(22) }
    const read = (heard: unknown) => { const o = unpack(packOne(note()), { heard }); assert.ok('note' in o); return o.note.heard }
    assert.deepEqual(read(good), good)
    for (const bad of [null, 'x', { ...good, lang: 'hi-IN' }, { ...good, lang: 'xx-IN' }, { ...good, text: '' }, { ...good, text: 'அ\u202eஆ' }, { ...good, text: 'அ'.repeat(1201) }, { ...good, proof: 'short' }, { ...good, proof: undefined }]) assert.equal(read(bad), undefined, JSON.stringify(bad)?.slice(0, 60))
  })
  test('a circle’s link carries each seal as an eighth element, and passes it on from hand to hand', () => {
    const home = startCircle('Home', 'home-coming')
    send({ ...note(), voice: mark() }, home.id)
    send(note({ words: 'बिना आवाज़' }), home.id)
    const first = linkOf(getTogether(), home, 'home-coming').link
    assert.deepEqual(listed(first).map((n) => n.length).sort(), [7, 8])
    change({ arrived: [], sent: [], circles: [] }) // another reader's device
    keepCircle('home-coming', open(first))
    const on = linkOf(getTogether(), getTogether().circles[0], 'home-coming').link
    assert.deepEqual(open(on).notes.map((n) => n.note.voice).filter(Boolean), [mark()])
    assert.deepEqual(open(on).notes.map((n) => n.id).sort(), open(first).notes.map((n) => n.id).sort())
  })
  test('a note already here takes the seal of a later link, and the writer’s own never takes one back', () => {
    const home = startCircle('Home', 'home-coming')
    const bare = { circle: home, by: { name: '', dye: 'teal' as const }, lost: 0 }
    const id1 = idOf(note()), sealedOne = { ...bare, notes: [{ note: note({ voice: mark() }), id: id1 }] }
    keepCircle('home-coming', { ...bare, notes: [{ note: note(), id: id1 }] })
    assert.equal(getTogether().arrived[0].voice, undefined)
    keepCircle('home-coming', sealedOne)
    assert.equal(getTogether().arrived[0].voice, mark())
    keepCircle('home-coming', { ...bare, notes: [{ note: note({ voice: mark(2) }), id: id1 }] })
    assert.equal(getTogether().arrived[0].voice, mark(), 'the one it has stays')
    change({ arrived: [], sent: [] })
    send(note(), home.id)
    keepCircle('home-coming', sealedOne)
    assert.equal(getTogether().sent[0].voice, undefined)

    change({ arrived: [], sent: [] })
    receive(note(), id1)
    assert.equal(receive(note({ voice: mark() }), id1).voice, mark())
    assert.equal(getTogether().arrived[0].voice, mark())
    assert.equal(receive(note({ voice: mark(2) }), id1).voice, mark())
  })
  test('send keeps the seal it is given and drops one that cannot be one', () => {
    assert.equal(send({ ...note(), voice: mark() }).voice, mark())
    assert.equal('voice' in send({ ...note(), voice: 'no' }), false)
  })
  test('seals never take the place of notes: where the link grows too long, the oldest travel without theirs', () => {
    const home = startCircle('Home', 'home-coming')
    const sizes = (words: number) => {
      change({ arrived: [], sent: [] })
      for (let i = 0; i < 24; i++) send({ ...note({ words: `${i} ${'शब्द '.repeat(words)}` }) }, home.id)
      const bare = linkOf(getTogether(), home, 'home-coming')
      change({ sent: getTogether().sent.map((n, i) => ({ ...n, at: i, voice: seal(id(i), today() + 13, said()) })) })
      return { bare, sealed: linkOf(getTogether(), home, 'home-coming') }
    }
    const short = sizes(4)
    assert.equal(short.sealed.going.length, 24)
    assert.equal(listed(short.sealed.link).filter((n) => n.length === 8).length, 24)
    assert.ok(short.sealed.link.length < LONGEST + 60)
    for (const words of [25, 40]) {
      const { bare, sealed: full } = sizes(words)
      assert.deepEqual(full.going.map((n) => n.words), bare.going.map((n) => n.words), 'the same notes go')
      const has = listed(full.link).map((n) => n.length === 8)
      assert.ok(has.includes(false), `some seals are left behind at ${words}`)
      assert.equal(has.join(), [...has].sort((a, b) => Number(a) - Number(b)).join(), 'the oldest ones')
      assert.ok(full.link.split('/').at(-1)!.length <= LONGEST)
    }
    assert.ok(toAddress(shorten('x')).length > 0 && pack(home, getTogether(), []).length < LONGEST)
  })
  test('a proof is kept with the words it proves', () => {
    receive(note(), 'n1')
    keepCarried('n1', 'en-IN', 'Stop here.', 'proof-1')
    assert.deepEqual([getTogether().arrived[0].carried, getTogether().arrived[0].proofs], [{ 'en-IN': 'Stop here.' }, { 'en-IN': 'proof-1' }])
    keepCarried('n1', 'en-IN', 'Halt here.')
    assert.equal(getTogether().arrived[0].proofs?.['en-IN'], undefined, 'a proof does not stay with other words')
  })

  // ---- what the phone keeps ----

  // The phone's own calls to /api reach the real function, which talks to the pretend Sarvam.
  function phone(start: Held[], how: How = {}) {
    const at = workspace(start, how)
    const sarvam = globalThis.fetch
    globalThis.fetch = async (address, init) => (String(address).startsWith('/api/') ? ask(String(address).slice(5).split('?')[0], `?${String(address).split('?')[1]}`, init) : sarvam(address, init))
    return at
  }
  const tie = (n: number, words: string) => send({ ...note({ words }), voice: seal(id(n), today() + 13, said()) })

  test('a phone keeps three copies: the fourth sends the oldest back, and its note loses the seal', async () => {
    const at = phone([held(1), held(2), held(3), held(4)])
    const first = tie(1, 'one'), second = tie(2, 'two')
    for (const n of [1, 2, 3]) await keepCopy(copyOf(id(n)), n === 1 ? first.id : second.id)
    assert.equal(at.deleted.length, 0)
    await keepCopy(copyOf(id(4)), 'x')
    assert.deepEqual(at.deleted, [id(1)])
    assert.deepEqual(myCopies().map((c) => [c.voice, c.noteId]), [[id(2), second.id], [id(3), second.id], [id(4), 'x']])
    assert.deepEqual([sealed(first.id), sealed(second.id)], ['none', 'on'])
  })
  test('taking back takes every copy, and keeps what Sarvam still has for another try', async () => {
    let stuck = true, calls = 0
    phone([held(1), held(2)], { delete: () => (stuck && ++calls === 2 ? no(500, 'internal_server_error') : undefined) })
    const first = tie(1, 'one'), second = tie(2, 'two')
    await keepCopy(copyOf(id(1)), first.id)
    await keepCopy(copyOf(id(2)), second.id)
    assert.deepEqual(await takeBack(), { done: false })
    assert.deepEqual([myCopies().map((c) => c.voice), sealed(first.id), sealed(second.id)], [[id(2)], 'none', 'on'])
    stuck = false
    assert.deepEqual(await takeBack(), { done: true })
    assert.deepEqual([myCopies(), sealed(second.id), getTogether().sent.map((n) => 'voice' in n)], [[], 'none', [false, false]])
    assert.deepEqual(getTogether().sent.map((n) => n.id), [first.id, second.id], 'the notes themselves stay')
  })
  test('with no connection nothing is called done', async () => {
    workspace()
    globalThis.fetch = async () => { throw new TypeError('offline') }
    tie(1, 'one')
    await keepCopy(copyOf(id(1)))
    assert.deepEqual(await takeBack(), { done: false })
    assert.equal(myCopies().length, 1)
  })
  test('whether a note can be heard: on, over after its last day, or none', () => {
    const plain = send(note({ words: 'plain' })), on = tie(1, 'on')
    receive(note({ words: 'old', voice: seal(id(2), today() - 2, said()) }), 'old')
    assert.deepEqual([sealed(plain.id), sealed(on.id), sealed('old'), sealed('nothing')], ['none', 'on', 'over', 'none'])
    forgetSeal('old')
    assert.deepEqual([sealed('old'), getTogether().arrived[0].words, sealed(on.id)], ['none', 'old', 'on'])
  })
})
