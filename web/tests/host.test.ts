// The host: what makes a prepared question good, how the talk is prepared, and how its address is given out.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, mock, test } from 'node:test'
import { homework, linesOf } from '../lib/homework'
import { patience } from '../lib/cowork'
import { askPrism, checkPlace, standsIn, quotations, type FriendsNote, type Material, type Place } from '../lib/hostcheck'
import { addSpent, asVisitor } from '../lib/limits'
import { namesUsed } from '../lib/names'
import { PREPARED, preparedIn } from '../src/engine/prepared'
import { carried, hostPass, isHostPass, mine } from '../lib/seal'
import { forget } from '../lib/trace'
import { getBook } from '../src/books'
import { getReader, setLang } from '../src/engine/store'
import { say } from '../src/engine/words'
import { inTheirWords } from '../src/ui/trace/said'
import { PASS_HEADER } from '../src/engine/host'
import { sampleWritten } from '../src/engine/sample-notes'
import type { LangCode } from '../src/engine/types'
import { asked, sarvamAnswers } from './stand-in'

const functions = import.meta.glob('../api/*.ts') as Record<string, () => Promise<any>>
async function ask(name: string, query = '', init: RequestInit = {}): Promise<{ status: number; body: any; headers: Headers }> {
  const { default: fn } = await functions[`../api/${name}.ts`]()
  const res: Response = await fn.fetch(new Request(`http://localhost/api/${name}${query}`, init))
  return { status: res.status, body: await res.json(), headers: res.headers }
}
const post = (body: object) => ask('host-ready', '', { method: 'POST', body: JSON.stringify(body) })

const lines = linesOf(getBook('home-coming')!)
const at = (section: string, line: string) => lines.find((l) => l.section.id === section && l.id === line)!
const notesIn = (lang: LangCode) => sampleWritten.map((n) => ({ section: n.sectionId, line: n.lineId, lang: n.lang, text: n.words, also: n.also[lang] }))
const materialIn = (lang: LangCode, said: Material['said'] = []): Material => ({
  lang, lines, said, names: namesUsed(lines.map((l) => l.text).join('\n'), lang),
  notes: sampleWritten.map((n, place): FriendsNote => ({ place, line: at(n.sectionId, n.lineId), text: n.also[lang] ?? n.words })),
})
const reading = (lang: LangCode, more: object = {}) => ({ book: 'home-coming', lang, said: [], notes: notesIn(lang), ...more })

// What the agent in Cowork answered to exactly the homework of these five notes, on 28 December 2026.
const COWORK_EN = [
  { line_number: 47, whose: ['friend 3', 'friend 4'], why: "At the beating, one of you was sad Phatik's mother 'did not ask a single question', another asked 'What was there left to ask?'", ask: 'Would you have wanted his mother to ask Phatik a question there?' },
  { line_number: 13, whose: ['friend 1'], why: "At the log, one of you noticed Makhan 'does not say a word, and he wins all the same'.", ask: 'Have you known someone like Makhan, who wins without speaking?' },
  { line_number: 70, whose: ['friend 5'], why: "At Phatik's leaving, one of you read the line twice: 'She is glad to be rid of him, and it still hurts her that he is so glad to go.'", ask: 'What did you feel when she was glad to be rid of him?' },
]
const COWORK_HI = [
  { line_number: 47, whose: ['friend 3', 'friend 4'], why: "माँ के फटिक को मारने पर एक को दुख हुआ कि 'माँ ने एक सवाल तक नहीं पूछा', और दूसरे ने कहा, 'पूछने को बचा ही क्या था?'", ask: 'क्या आपको लगता है कि माँ को फटिक से पूछना चाहिए था?' },
  { line_number: 13, whose: ['friend 1'], why: "जब माखन लॉग पर बैठा रहा, तो एक ने लिखा कि वह 'एक शब्द नहीं बोलता और फिर भी जीत जाता है'।", ask: 'जब माखन चुपचाप बैठा रहा, तब आपको क्या लगा?' },
  { line_number: 22, whose: ['friend 2'], why: "जब माखन लुढ़क गया, तब फटिक डरा हुआ था, और एक ने लिखा कि 'मुझे नहीं लगता कि वह बुरा लड़का है'।", ask: 'उस पल फटिक के डर पर आपको क्या महसूस हुआ?' },
]

const placesOf = (raw: object[], material: Material) => raw.reduce<Place[]>((taken, one) => [...taken, checkPlace(one, material, taken)], [])
const refused = (change: object, why: RegExp, lang: LangCode = 'en-IN', base: object = lang === 'en-IN' ? COWORK_EN[0] : COWORK_HI[0], said: Material['said'] = []) =>
  assert.throws(() => checkPlace({ ...base, ...change }, materialIn(lang, said), []), why, JSON.stringify(change))
const passes = (change: object, lang: LangCode = 'en-IN', base: object = lang === 'en-IN' ? COWORK_EN[0] : COWORK_HI[0]) => checkPlace({ ...base, ...change }, materialIn(lang), [])

describe('is a prepared question good', () => {
  test('what Cowork really answered passes, in English and in Hindi, and so does the homework kept for the sample', () => {
    assert.deepEqual(placesOf(COWORK_EN, materialIn('en-IN')).map((p) => [p.line.id, p.whose]), [['p8.l1', [2, 3]], ['p3.l1', [0]], ['p2.l4', [4]]])
    assert.equal(placesOf(COWORK_HI, materialIn('hi-IN')).length, 3)
    for (const [lang, points] of Object.entries(preparedIn) as [LangCode, NonNullable<(typeof preparedIn)['en-IN']>][]) {
      const raw = points.map((p) => ({ line_number: at(p.sectionId, p.lineId).n, whose: p.whose.map((w) => `friend ${(w as number) + 1}`), why: p.why, ask: p.ask }))
      assert.deepEqual(placesOf(raw, materialIn(lang)).map((p) => p.whose), points.map((p) => p.whose), lang)
    }
  })

  test('the line is one that is there, and is used once', () => {
    refused({ line_number: 999 }, /a line that is not there/)
    refused({ line_number: undefined }, /a line that is not there/)
    const first = checkPlace(COWORK_EN[0], materialIn('en-IN'), [])
    assert.throws(() => checkPlace({ ...COWORK_EN[0], ask: 'Would you have gone home?' }, materialIn('en-IN'), [first]), /the same line twice/)
  })
  test('whose names only people whose words stand at the line', () => {
    refused({ whose: [] }, /nobody it named/)
    refused({ whose: ['friend 1', 'friend 9', 'reader', 'somebody'] }, /nobody it named/)
    refused({ whose: undefined }, /nobody it named/)
    assert.deepEqual(passes({ whose: ['friend 1', 'friend 3', 'friend 4', 'friend 4', 'reader'] }).whose, [2, 3])
    for (const whose of ['friend 3, friend 4', 'Friend 3 and Friend 4', ['friend3', 'friend_4']]) assert.deepEqual(passes({ whose }).whose, [2, 3], String(whose))
    const said = [{ line: at('s2', 'p8.l1'), text: 'She did not even look at him.' }, { text: 'No line at all.' }]
    const mineToo = checkPlace({ ...COWORK_EN[0], whose: ['reader', 'friend 3', 'friend 4'] }, materialIn('en-IN', said), [])
    assert.deepEqual(mineToo.whose, ['reader', 2, 3])
    assert.deepEqual(mineToo.heard.map((h) => h.who), ['the reader', 'a friend', 'a friend'])
  })

  test('a quotation is word for word, in single, double or curly marks', () => {
    for (const [open, close] of [["'", "'"], ['"', '"'], ['‘', '’'], ['“', '”']]) {
      const why = (words: string) => `At the beating, one of you asked ${open}${words}${close}.`
      assert.ok(passes({ why: why('What was there left to ask?') }))
      assert.ok(passes({ why: why('did not ask a single question,') }), 'cut off by a comma')
      refused({ why: why('What was there left to say?') }, /nobody there had said/)
      refused({ why: why('did not ask one question') }, /nobody there had said/)
      refused({ why: why('did not ask a single quest') }, /nobody there had said/)
      // in the line itself
      assert.ok(passes({ why: why("His mother took Makhan's side in a moment") }))
      // in the words of somebody who is not named there
      refused({ why: why('he wins all the same') }, /nobody there had said/)
    }
    for (const [open, close] of [["'", "'"], ['"', '"'], ['“', '”']]) {
      const why = (words: string) => `पिटाई के समय एक ने पूछा, ${open}${words}${close}।`
      assert.ok(passes({ why: why('पूछने को बचा ही क्या था?') }, 'hi-IN'))
      assert.ok(passes({ why: why('माँ ने एक सवाल तक नहीं पूछा।') }, 'hi-IN'), 'cut off by a danda')
      refused({ why: why('पूछने को रहा ही क्या था?') }, /nobody there had said/, 'hi-IN')
      refused({ why: why('माँ ने एक बात तक नहीं पूछा') }, /nobody there had said/, 'hi-IN')
    }
  })
  test('an apostrophe inside a word is not a quotation mark, and a mark without its partner is refused', () => {
    assert.deepEqual(quotations("He didn't go to his mother's house."), { quoted: [], rest: "He didn't go to his mother's house.", open: false })
    assert.deepEqual(quotations("The boys' log didn’t move.").open, false)
    assert.deepEqual(quotations("One said 'I didn't go' and left.").quoted, ["I didn't go"])
    assert.deepEqual(quotations('One said "it\'s \'here\'" and left.').quoted, ["it's 'here'"])
    for (const why of ["One of you wrote 'What was there left to ask?", 'One of you wrote What was there left to ask?" then', 'One of you wrote “nobody said this', "One of you wrote 'the boys' game is all made up'"]) refused({ why }, /quotation mark open|nobody there had said/)
    assert.ok(passes({ why: "At the beating, Phatik's mother didn't stop, and one of you was sad." }))
    assert.equal(standsIn('', 'anything'), false)
    assert.equal(standsIn('glad to be rid of him ... glad to go', 'She is glad to be rid of him, and it still hurts her that he is so glad to go.'), false)
  })

  test('short, in the reader’s language, a question only where one is wanted', () => {
    refused({ why: `${'one more word '.repeat(12)}here.` }, /too long/)
    assert.ok(passes({ why: `${'one two three '.repeat(11)}here.` }), '34 words')
    refused({ why: 'Would one of you have asked?' }, /was a question/)
    refused({ why: "One of you asked 'What was there left to ask?'?" }, /was a question/)
    refused({ ask: 'What did you feel? What would you have done?' }, /exactly one question/)
    refused({ ask: 'Tell me what you felt.' }, /exactly one question/)
    refused({ ask: 'What did you? Tell me.' }, /exactly one question/)
    refused({ ask: 'Would you have wanted his mother to stop for a while and ask the boy something first?' }, /question was too long/)
    refused({ why: '' }, /no words/)
    refused({ why: COWORK_HI[1].why.replace(/'.*'/, 'यह') }, /reader’s language/)
    refused({ ask: 'आपको क्या लगा?' }, /reader’s language/)
    refused({ ask: 'What did you feel there?' }, /reader’s language/, 'hi-IN')
  })
  test('in Hindi the polite form, except inside somebody’s own words', () => {
    for (const ask of ['तुमने उस पल क्या महसूस किया?', 'तुम क्या करते?', 'तुम्हें कैसा लगा?', 'तेरा क्या ख़याल है?', 'तू क्या करता?', 'तुझे कैसा लगा?']) refused({ ask }, /polite form/, 'hi-IN')
    for (const ask of ['उस तूफ़ान जैसे पल में आपको क्या लगा?', 'तेरह साल के लड़के के लिए आपको क्या लगा?']) assert.ok(passes({ ask }, 'hi-IN'), ask)
    // friend 1 wrote "क्या तुम किसी ऐसे को जानते हो?", and may be quoted as written
    assert.ok(passes({ why: 'एक ने पूछा, "क्या तुम किसी ऐसे को जानते हो?"' }, 'hi-IN', COWORK_HI[1]))
  })
  test('nobody is named by a number, nothing is praised, and the names are spelt as in our table', () => {
    refused({ why: 'Friend 3 was sad that nothing was asked.' }, /by number/)
    refused({ ask: 'What would you say to line 47?' }, /by number/)
    refused({ why: 'One of you [3] was sad.' }, /by number/)
    for (const why of ['फ्रेंड 1 को बहुत दुख हुआ।', 'पंक्ति ४७ पर एक को दुख हुआ।', 'साथी (3) को दुख हुआ।']) refused({ why }, /by number/, 'hi-IN')
    refused({ why: 'One of you made a great point about the beating.' }, /praised/)
    refused({ why: 'पिटाई पर एक ने बहुत अच्छा सवाल उठाया।' }, /praised/, 'hi-IN')
    refused({ ask: 'क्या आपको लगता है कि माँ को फटीक से पूछना चाहिए था?' }, /spell a name/, 'hi-IN')
    refused({ ask: 'क्या आपको लगता है कि माँ को Phatik से पूछना चाहिए था?' }, /spell a name/, 'hi-IN')
    refused({ why: 'मक्खन नहीं, पर मखन के लुढ़कने पर एक को दुख हुआ।' }, /spell a name/, 'hi-IN')
    assert.ok(passes({ why: 'माखन के साथ जो हुआ, उस पर एक को मक्खन सा पिघलता मन याद आया।' }, 'hi-IN'))
  })
  test('no two questions alike', () => {
    const first = checkPlace(COWORK_EN[0], materialIn('en-IN'), [])
    for (const ask of [first.ask, 'Would you have wanted his mother to ask Phatik a question then?'])
      assert.throws(() => checkPlace({ ...COWORK_EN[1], ask }, materialIn('en-IN'), [first]), /the same thing twice/)
  })
})

describe('what the screen says', () => {
  test('every bar of Prism’s check has its Hindi, for as many places as are looked at', async () => {
    sarvamAnswers({})
    const two = checkPlace(COWORK_EN[0], materialIn('en-IN'), [])
    const { step } = await askPrism(lines, Array(6).fill(two))
    const labels = Object.keys(step!.numbers!)
    assert.equal(labels.length, 30)
    const lang = getReader().lang
    try {
      setLang('hi-IN')
      for (const label of labels) assert.match(say(label), /\p{Script=Devanagari}/u, label)
    } finally { setLang(lang) }
  })
  test('every sentence the server can send has its Hindi', () => {
    const source = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')
    const all = (text: string, shape: RegExp) => [...text.matchAll(shape)].map((found) => found[1])
    const checks = source('../lib/hostcheck.ts'), ready = source('../api/host-ready.ts'), open = source('../api/host-open.ts')
    const reasons = [...all(checks, /fail\('([^']+)'\)/g), ...all(checks, /^  \['[a-z ]+', '([^']+)',$/gm)]
    const did = [...all(ready, /did: '([^']+)'/g), ...all(ready, /const DID = '([^']+)'/g), ...all(ready, /cowork\.points \? DID : '([^']+)'/g), ...all(checks, /faults \? '([^']+)'/g), ...all(checks, /faults \? '[^']+' : '([^']+)'/g)]
    const errors = [...all(ready + open, /new Problem\(\d+, '([^']+)'\)/g), ...all(open, /const NOT_NOW = '([^']+)'/g), ...all(open, /error: '([^']+)'/g)]
    assert.deepEqual([reasons.length, did.length, errors.length], [20, 6, 5], 'all of them were found')

    const lang = getReader().lang
    try {
      setLang('hi-IN')
      for (const reason of [...reasons, ...errors]) assert.notEqual(say(reason), reason, reason)
      for (const sentence of did) assert.match(inTheirWords(sentence) ?? '', /\p{Script=Devanagari}/u, sentence)
      assert.equal(inTheirWords(`Thrown out: “A why. An ask?” (${reasons[0]}); “Another one” (${reasons[1]})`), say('Thrown out: {text}.', { text: `“A why. An ask?” (${say(reasons[0])}); “Another one” (${say(reasons[1])})` }))
    } finally { setLang(lang) }
  })
})

// ---- the server ----

type Seen = { method: string; path: string; headers: Record<string, string>; body: any }
type Cowork = { create?: number; send?: number; states?: string[]; points?: unknown; text?: string; remove?: number[]; detail?: object }
// chat.sarvam.ai, in the shapes and statuses of Sarvam's own types. Everything else goes to the stand-in that is there.
function cowork(how: Cowork = {}) {
  const seen: Seen[] = []
  const sarvam = globalThis.fetch
  const states = [...(how.states ?? ['completed'])]
  const remove = [...(how.remove ?? [204])]
  const no = (status: number) => Response.json({ error: { code: status === 402 ? 'CHAT_BALANCE_EXHAUSTED' : 'pretend', message: 'pretend', statusCode: status } }, { status })
  globalThis.fetch = async (address, init = {}) => {
    const url = new URL(String(address))
    if (url.hostname !== 'chat.sarvam.ai') return sarvam(address, init)
    const method = init.method ?? 'GET', path = url.pathname + url.search
    seen.push({ method, path, headers: Object.fromEntries(new Headers(init.headers)), body: init.body && JSON.parse(String(init.body)) })
    if (method === 'POST' && path === '/v1/conversations') return how.create ? no(how.create) : Response.json({ id: 'conv-1' }, { status: 201 })
    if (method === 'POST' && path === '/v1/responses') return how.send ? no(how.send) : Response.json({ conversationId: 'conv-1', responseId: 'resp-1', status: 'in_progress' }, { status: 202 })
    if (method === 'GET' && path === '/v1/conversations/conv-1/responses/resp-1/status') return Response.json({ id: 'resp-1', conversationId: 'conv-1', status: states.length > 1 ? states.shift() : states[0] })
    if (method === 'GET' && path === '/v1/conversations/conv-1/responses/resp-1') return Response.json(how.detail ?? { responseId: 'resp-1', status: 'completed', output: [{ id: 'm', role: 'assistant', parts: [{ type: 'text', text: how.text ?? '' }] }], structuredOutput: how.text === undefined ? { points: how.points ?? COWORK_HI } : null })
    if (method === 'POST' && path === '/v1/conversations/conv-1/stop') return Response.json({})
    if (method === 'DELETE' && path === '/v1/conversations/conv-1') {
      const status = remove.length > 1 ? remove.shift()! : remove[0]
      return status === 204 ? new Response(null, { status }) : no(status)
    }
    return no(404)
  }
  return seen
}
const deletes = (seen: Seen[]) => seen.filter((s) => s.method === 'DELETE')

// what goes on after the reply, such as the deleting, gets a moment too
const after = (ms = 30) => new Promise((done) => setTimeout(done, ms))

const HINDI = { points: COWORK_HI }
const usual = { ...patience }
// Three places of 105B's own, with their own words for them, so that it shows whose places were used.
const BIG_HI = [
  { line_number: 47, whose: ['friend 3', 'friend 4'], why: 'माँ के मारने पर एक ने पूछा, "पूछने को बचा ही क्या था?"', ask: 'आप माँ की जगह होते तो क्या करते?' },
  { line_number: 13, whose: ['friend 1'], why: 'लट्ठे पर माखन को देखकर एक ने लिखा कि वह "फिर भी जीत जाता है"।', ask: 'ऐसी चुप्पी के सामने आप क्या करते?' },
  { line_number: 70, whose: ['friend 5'], why: 'फटिक के जाने पर एक को लगा कि माँ को राहत भी है और चुभन भी।', ask: 'किसी के जाने पर आपको कभी ऐसा लगा है?' },
]

let env: Record<string, string | undefined>
const logged: string[] = []
const complain = console.error
let day = 1
// The switches, the clock and the complaints are changed for these tests only: hooks at the top of a file run for every file.
describe('the host on the server', () => {
beforeEach(() => {
  env = Object.fromEntries(['VITE_NEW_PARTS', 'SARVAM_COWORK_AGENT', 'SARVAM_HOST_AGENT', 'SARVAM_VOICE_AGENTS_KEY', 'SARVAM_RUPEES_A_DAY', 'SARVAM_COWORK_RUPEES'].map((k) => [k, process.env[k]]))
  Object.assign(process.env, { VITE_NEW_PARTS: 'host', SARVAM_COWORK_AGENT: 'agent-1', SARVAM_HOST_AGENT: 'org-1/space-1/app-1/3', SARVAM_VOICE_AGENTS_KEY: 'voice-key' })
  delete process.env.SARVAM_RUPEES_A_DAY
  logged.length = 0
  console.error = (...args: unknown[]) => void logged.push(args.join(' '))
  Object.assign(patience, { most: 2000, every: 1, again: 50 })
  // A day of its own, so that each test starts with a full purse. Only the date is moved: other files' timers are not ours.
  mock.timers.reset()
  mock.timers.enable({ apis: ['Date'], now: Date.UTC(2040, 0, day++, 6) })
  for (const lang of ['en-IN', 'hi-IN', 'ta-IN']) {
    forget(`host/sample/${lang}`)
    // a line carried over in an earlier test would hide what happens without Sarvam
    for (const section of ['s1', 's2', 's3']) for (let batch = 0; batch < 6; batch++) forget(`translate/home-coming/${section}/${lang}/${batch}`)
  }
  for (const which of ['circle', 'alone']) forget(`host/hello/${which}/ta-IN`)
})
afterEach(() => {
  mock.timers.reset()
  Object.assign(patience, usual)
  console.error = complain
  for (const [name, value] of Object.entries(env)) {
    if (value === undefined) delete process.env[name]
    else process.env[name] = value
  }
})

describe('preparing a talk', () => {
  test('Cowork writes the three, asked as Sarvam’s own package asks, and the conversation is deleted', async () => {
    sarvamAnswers({})
    const seen = cowork({ states: ['in_progress', 'in_progress', 'completed'] })
    const { status, body } = await post(reading('hi-IN'))
    await after()
    assert.equal(status, 200)
    assert.deepEqual([body.ready, body.by, body.prepared], [true, 'Sarvam Cowork', undefined])
    assert.deepEqual(body.points.map((p: any) => [p.sectionId, p.lineId, p.whose, p.differ]), [['s2', 'p8.l1', [2, 3], false], ['s1', 'p3.l1', [0], false], ['s1', 'p6.l2', [1], false]])
    assert.equal(body.points[0].why, COWORK_HI[0].why)
    assert.ok(isHostPass(body.pass))
    assert.equal(body.hello, `नमस्ते। मैं एक AI हूँ, और आपकी मंडली ने इस किताब में जो लिखकर छोड़ा है, वह मैंने पढ़ लिया है। ${COWORK_HI[0].why} ${COWORK_HI[0].ask}`)
    assert.deepEqual(Object.keys(body.tell), ['book', 'language', 'points', 'names'])
    assert.deepEqual([body.tell.book, body.tell.language], ['The Home-Coming', 'Hindi'])
    assert.ok(body.tell.points.startsWith(`Place 1\nLine: "${body.points[0].line}"\nSay first: ${COWORK_HI[0].why}\nThen ask: ${COWORK_HI[0].ask}\n\nPlace 2\n`))
    assert.match(body.tell.names, /Phatik = फटिक, Makhan = माखन/)
    assert.equal(asked.filter((a) => a.path.includes('chat')).length, 0, '105B was not needed')

    assert.deepEqual(seen.map((s) => `${s.method} ${s.path}`), [
      'POST /v1/conversations', 'POST /v1/responses', ...Array(3).fill('GET /v1/conversations/conv-1/responses/resp-1/status'),
      'GET /v1/conversations/conv-1/responses/resp-1', 'DELETE /v1/conversations/conv-1',
    ])
    assert.deepEqual(seen[0].body, { agentId: 'agent-1' })
    const { message, ...sent } = seen[1].body
    assert.deepEqual(sent, { id: 'conv-1', agentId: 'agent-1', stream: false })
    assert.deepEqual([message.role, message.parts.length, message.parts[0].type, typeof message.id], ['user', 1, 'text', 'string'])
    assert.equal(message.parts[0].text, homework(getBook('home-coming')!, 'hi-IN', lines, [], materialIn('hi-IN').notes))
    for (const s of seen) {
      assert.equal(s.headers.authorization, `Bearer ${process.env.SARVAM_API_KEY}`)
      assert.equal(s.headers['x-panja-origin'], undefined)
    }
    assert.deepEqual(body.trace.map((s: any) => s.product).slice(0, 2), ['Sarvam Cowork', 'Sarvam Prism'])
  })

  test('the JSON may also come as text', async () => {
    sarvamAnswers({})
    cowork({ text: `Here you are.\n\`\`\`json\n${JSON.stringify(HINDI)}\n\`\`\`` })
    const { body } = await post(reading('hi-IN'))
    assert.equal(body.by, 'Sarvam Cowork')
  })

  for (const [what, how] of Object.entries<Cowork>({
    'no right to start a conversation (401)': { create: 401 },
    'no right to start a conversation (403)': { create: 403 },
    'no credits (402)': { send: 402 },
    'no right to ask (403)': { send: 403 },
    'the answer failed': { states: ['failed'] },
    'it waits for something': { states: ['requires_action'] },
    'no answer in time': { states: ['in_progress'] },
    'words that are not JSON': { text: 'I am sorry, I cannot help with that.' },
    'a shape we did not ask for': { detail: { responseId: 'resp-1', status: 'completed', output: [], structuredOutput: { places: [] } } },
    'places that all fail the checks': { points: [{ line_number: 999, whose: ['friend 1'], why: 'x', ask: 'y?' }] },
  })) {
    test(`Cowork: ${what}. 105B is given the very same text, nothing is called out, and nothing stays in Cowork`, async () => {
      sarvamAnswers({ write: () => ({ points: BIG_HI }) })
      if (what === 'no answer in time') patience.most = 40
      const seen = cowork(how)
      const { status, body } = await post(reading('hi-IN'))
      await after()
      assert.deepEqual([status, body.ready, body.by, body.out], [200, true, 'Sarvam 105B', undefined])
      assert.equal(body.points[0].why, BIG_HI[0].why)
      const toBig = asked.filter((a) => a.path.includes('chat'))
      assert.equal(toBig.length, 1)
      assert.equal(toBig[0].body.messages.at(-1).content, homework(getBook('home-coming')!, 'hi-IN', lines, [], materialIn('hi-IN').notes))
      assert.equal(deletes(seen).length, how.create ? 0 : 1, 'deleted whenever there is a conversation')
      assert.ok(body.trace.some((s: any) => s.product === 'Sarvam Cowork'), 'and the reader can see that Cowork was asked')
      assert.ok(!logged.join(' ').includes('पूछने'), 'no words are logged')
    })
  }

  test('one that is given up on is told to stop, then deleted, with a patience of its own', async () => {
    assert.deepEqual(usual, { most: 45_000, every: 1000, again: 2000 }, 'a quarter of a minute for the whole of it, a look about every second')
    sarvamAnswers({ write: () => ({ points: BIG_HI }) })
    patience.most = 40
    const seen = cowork({ states: ['in_progress'] })
    const started = performance.now()
    await post(reading('hi-IN'))
    assert.ok(performance.now() - started < 1500, 'given up after the patience there is, not later')
    await after()
    assert.deepEqual(seen.slice(-2).map((s) => `${s.method} ${s.path}`), ['POST /v1/conversations/conv-1/stop', 'DELETE /v1/conversations/conv-1'])
  })
  test('a delete that is refused is tried again, and does not hold up the reply', async () => {
    sarvamAnswers({})
    const seen = cowork({ remove: [500, 409, 204] })
    const { body } = await post(reading('hi-IN'))
    assert.equal(body.ready, true)
    assert.equal(deletes(seen).length, 1, 'the reply did not wait for the rest')
    await after(300)
    assert.equal(deletes(seen).length, 3)
    assert.ok(logged.some((line) => /deleting a conversation answered 500/.test(line)))
  })
  test('without an agent’s id Cowork is not asked at all, and 105B does it', async () => {
    delete process.env.SARVAM_COWORK_AGENT
    sarvamAnswers({ write: () => ({ points: BIG_HI }) })
    const seen = cowork()
    const { body } = await post(reading('hi-IN'))
    assert.deepEqual([body.ready, body.by, seen.length], [true, 'Sarvam 105B', 0])
    assert.ok(!body.trace.some((s: any) => s.product === 'Sarvam Cowork'))
  })
  test('when 105B then says Sarvam is out, that is told as everywhere', async () => {
    sarvamAnswers({ status: { write: 402 } })
    const seen = cowork({ send: 402 })
    const { status, body } = await post(reading('hi-IN'))
    await after()
    assert.deepEqual([status, body.out], [503, true])
    assert.equal(deletes(seen).length, 1)
  })

  test('places are gathered over three tries, never one line twice, and a second try of 105B is told what was wrong', async () => {
    let tries = 0
    sarvamAnswers({ write: () => (++tries === 1 ? { points: [BIG_HI[0], { ...BIG_HI[1], why: 'एक ने लिखा, "यह किसी ने नहीं कहा"।' }] } : { points: [BIG_HI[1], BIG_HI[2]] }) })
    cowork({ points: [COWORK_HI[0]] })
    const { body } = await post(reading('hi-IN'))
    assert.equal(tries, 2)
    assert.deepEqual(body.points.map((p: any) => p.ask), [COWORK_HI[0].ask, BIG_HI[1].ask, BIG_HI[2].ask])
    assert.equal(body.by, 'both', 'two of the three are 105B’s, one is Cowork’s')
    const [first, second] = asked.filter((a) => a.path.includes('chat')).map((a) => a.body.messages.at(-1).content as string)
    assert.match(first, /Already chosen, so pick other lines than these: 47\./)
    assert.ok(!first.includes('could not all be used'))
    assert.match(second, /could not all be used, because .*it used the same line twice.*nobody there had said/)
    assert.ok(body.trace.some((s: any) => /^Thrown out: .*it quoted words that nobody there had said/.test(s.rejected ?? '')))
  })
  test('fewer than three in the end: not ready, after one try of Cowork and two of 105B', async () => {
    sarvamAnswers({ write: () => ({ points: [BIG_HI[0]] }) })
    cowork({ points: [COWORK_HI[1]] })
    const { status, body } = await post(reading('hi-IN'))
    assert.deepEqual([status, body.ready, body.points, body.pass], [200, false, undefined, undefined])
    assert.equal(asked.filter((a) => a.path.includes('chat')).length, 2)
    assert.ok(body.trace.length > 1)
  })
  test('an answer of 105B that cannot be read is one try used up', async () => {
    let tries = 0
    sarvamAnswers({ write: () => (++tries === 1 ? 'not JSON at all' : { points: BIG_HI }) })
    cowork({ send: 402 })
    const { body } = await post(reading('hi-IN'))
    assert.deepEqual([body.ready, tries], [true, 2])
  })
  test('with no note and fewer than three thoughts of their own nobody is asked', async () => {
    sarvamAnswers({})
    const seen = cowork()
    const said = [{ section: 's1', line: 'p3.l1', text: 'He just moved.' }, { section: 's1', line: 'p6.l2', text: 'I was scared for him.' }, { section: 's9', line: 'p1.l1', text: 'No such section.' }, { section: 's1', text: '   ' }]
    for (const body of [{ said: [], notes: [] }, { said, notes: [] }, {}, { notes: [{ section: 's1', line: 'p99.l1', lang: 'en-IN', text: 'No such line.' }] }]) {
      const reply = await post({ book: 'home-coming', lang: 'en-IN', ...body })
      assert.deepEqual([reply.status, reply.body], [200, { ready: false, trace: [] }])
    }
    assert.equal(asked.length + seen.length, 0)
  })

  test('a reader alone, with three thoughts of their own, is greeted as such', async () => {
    sarvamAnswers({})
    const said = [{ section: 's1', line: 'p3.l1', text: 'He wins without saying a word.' }, { section: 's1', line: 'p6.l2', text: 'I was scared for him.' }, { section: 's2', line: 'p8.l1', text: 'She did not even ask.' }]
    cowork({ points: [
      { line_number: 13, whose: ['reader'], why: 'At the log, you said "He wins without saying a word."', ask: 'Have you won like that?' },
      { line_number: 22, whose: ['reader'], why: 'When he rolled over, you said "I was scared for him."', ask: 'What did you want to do then?' },
      { line_number: 47, whose: ['reader'], why: 'At the beating, you said "She did not even ask."', ask: 'What would you have asked him?' },
    ] })
    const { body } = await post({ book: 'home-coming', lang: 'en-IN', said, notes: [] })
    assert.deepEqual([body.ready, body.by, body.points.map((p: any) => p.whose)], [true, 'Sarvam Cowork', [['reader'], ['reader'], ['reader']]])
    assert.ok(body.hello.startsWith('Hello. I am an AI, and I have read what you said in this book. At the log'), body.hello)
  })
  test('Cowork is asked only while the day has money, and its answer is counted', async () => {
    Object.assign(process.env, { SARVAM_RUPEES_A_DAY: '300', SARVAM_COWORK_RUPEES: '500' })
    sarvamAnswers({})
    const seen = cowork({ points: COWORK_EN })
    const first = await post(reading('en-IN'))
    assert.deepEqual([first.body.ready, first.body.by], [true, 'Sarvam Cowork'])
    const second = await post(reading('en-IN'))
    assert.deepEqual([second.status, second.body.out], [503, true])
    assert.equal(seen.filter((s) => s.path === '/v1/conversations').length, 1)
  })

  test('where two people differ, and Prism agrees, the host begins there', async () => {
    sarvamAnswers({ judge: (id, state) => ({ noul: id.endsWith('differ') && state[`point_${id[0]}`].why === COWORK_EN[0].why ? 0.9 : 0.05 }) })
    cowork({ points: [COWORK_EN[1], COWORK_EN[2], COWORK_EN[0]] })
    const { body } = await post(reading('en-IN'))
    assert.deepEqual(body.points.map((p: any) => [p.ask, p.differ]), [[COWORK_EN[0].ask, true], [COWORK_EN[1].ask, false], [COWORK_EN[2].ask, false]])
    assert.equal(body.points[0].line, at('s2', 'p8.l1').text)
    const prism = asked.find((a) => a.path === '/v2/systemone')!.body
    assert.deepEqual(Object.keys(prism.questions).filter((q) => q.startsWith('C: ')), ['C: adds something', 'C: says more than was said', 'C: says what it means', 'C: tests you', 'C: differ'])
    assert.equal(prism.questions['A: differ'], undefined, 'one person cannot differ with themself')
  })
  for (const [fault, reason] of [['adds something', /more than the book or the notes/], ['says more than was said', /more than the person said/], ['says what it means', /what the book means or who is right/], ['tests you', /what happened, not what you felt/]] as const) {
    test(`a place that Prism finds "${fault}" is not used`, async () => {
      sarvamAnswers({ judge: (id) => ({ noul: id === `A: ${fault}` ? 0.8 : 0.02 }), write: () => ({ points: [] }) })
      cowork({ points: COWORK_EN })
      const { body } = await post(reading('en-IN'))
      assert.equal(body.ready, false)
      const check = body.trace.find((s: any) => s.product === 'Sarvam Prism' && s.rejected)
      assert.match(check.rejected, reason)
      assert.ok(check.numbers[`first place ${fault}`] === 0.8)
    })
  }
  test('when Prism cannot be asked, the places stand on the checks in code, and nobody is said to differ', async () => {
    for (const status of [402, 500]) {
      sarvamAnswers({ status: { judge: status } })
      cowork({ points: COWORK_EN })
      const { body } = await post(reading('en-IN'))
      assert.deepEqual([body.ready, body.points.map((p: any) => p.differ)], [true, [false, false, false]], String(status))
    }
  })

  test('notes are read in the talk’s language: the page’s own carrying over, their own words, or Mayura’s', async () => {
    sarvamAnswers({ translate: () => 'அது ஒரு குறிப்பு', write: () => ({ points: [] }) })
    const seen = cowork({ points: [] })
    const notes = [
      { section: 's1', line: 'p3.l1', lang: 'ta-IN', text: 'தமிழில் எழுதியது' },
      { section: 's1', line: 'p6.l2', lang: 'en-IN', text: 'Written in English', also: 'பக்கம் ஏற்கனவே மொழிபெயர்த்தது' },
      { section: 's2', line: 'p8.l1', lang: 'en-IN', text: 'Only in English', also: 'not Tamil at all' },
    ]
    await post({ book: 'home-coming', lang: 'ta-IN', said: [{ section: 's1', line: 'p3.l1', text: 'enakku bayama irundhuchu' }], notes })
    const text = seen.find((s) => s.path === '/v1/responses')!.body.message.parts[0].text
    assert.match(text, /- friend 1, at line 13: "தமிழில் எழுதியது"/)
    assert.match(text, /- friend 2, at line 22: "பக்கம் ஏற்கனவே மொழிபெயர்த்தது"/)
    assert.match(text, /- friend 3, at line 47: "அது ஒரு குறிப்பு"/)
    assert.match(text, /- reader, at line 13: "enakku bayama irundhuchu"/)
    const carried = asked.filter((a) => a.path === '/translate' && a.body.model === 'mayura:v1')
    assert.deepEqual(carried.map((a) => [a.body.input, a.body.source_language_code, a.body.target_language_code]), [['Only in English', 'en-IN', 'ta-IN']])
  })
  test('whose counts the notes as they were sent, also when one is dropped, and only so many are read', async () => {
    sarvamAnswers({ write: () => ({ points: [] }) })
    const bad = { section: 's1', line: 'p99.l1', lang: 'en-IN', text: 'No such line.' }
    const seen = cowork({ points: COWORK_EN.map((p) => ({ ...p })) })
    const { body } = await post(reading('en-IN', { notes: [bad, ...notesIn('en-IN'), ...Array(20).fill(notesIn('en-IN')[0])] }))
    assert.deepEqual(body.points.map((p: any) => p.whose), [[3, 4], [1], [5]])
    const text = seen.find((s) => s.path === '/v1/responses')!.body.message.parts[0].text
    assert.equal(text.match(/^- friend \d+,/gm).length, 12)
  })
  test('too long words are cut', async () => {
    sarvamAnswers({ write: () => ({ points: [] }) })
    const seen = cowork({ points: [] })
    await post({ book: 'home-coming', lang: 'en-IN', said: Array(20).fill({ section: 's1', line: 'p3.l1', text: 'a'.repeat(900) }), notes: [{ section: 's1', line: 'p3.l1', lang: 'en-IN', text: 'b'.repeat(900) }] })
    const text = seen.find((s) => s.path === '/v1/responses')!.body.message.parts[0].text as string
    assert.equal(text.match(/^- reader,/gm)!.length, 8)
    assert.ok(!text.includes('a'.repeat(301)) && !text.includes('b'.repeat(401)))
  })
  test('nobody’s name can be sent: only the words, the line and the language are read', async () => {
    sarvamAnswers({ write: () => ({ points: BIG_HI }), translate: () => 'अनुवाद' })
    const seen = cowork({ send: 402 })
    const named = { from: 'Rukmini', to: 'Rukmini', name: 'Rukmini', by: { name: 'Rukmini' }, circle: 'Rukmini' }
    const { body } = await post({ book: 'home-coming', lang: 'hi-IN', name: 'Rukmini', said: [{ section: 's1', line: 'p3.l1', text: 'मुझे डर लगा', ...named }], notes: notesIn('hi-IN').map((n) => ({ ...n, ...named })) })
    await after()
    assert.equal(body.ready, true)
    assert.ok(!JSON.stringify([asked, seen, body, logged]).includes('Rukmini'))
  })
  test('the other books, and a page from before the switch, get nothing', async () => {
    sarvamAnswers({})
    assert.equal((await post({ ...reading('en-IN'), book: 'leaf' })).status, 404)
    assert.equal((await post({ ...reading('en-IN'), book: 'nothing' })).status, 404)
    for (const off of ['', 'voice', undefined]) {
      if (off === undefined) delete process.env.VITE_NEW_PARTS
      else process.env.VITE_NEW_PARTS = off
      assert.equal((await post({ book: 'home-coming', lang: 'en-IN', sample: true })).status, 404)
      assert.equal((await ask('host-open', '', { headers: { [PASS_HEADER]: hostPass() } })).status, 404)
    }
    assert.equal(asked.length, 0)
  })
})

describe('the sample circle', () => {
  const sample = (lang: LangCode) => post({ book: 'home-coming', lang, said: [], notes: [], sample: true })

  test('its homework was done ahead of time, and the screen is told so', async () => {
    sarvamAnswers({ judge: (id) => ({ noul: id === 'A: differ' ? 0.93 : 0.02 }), translate: (line) => `अनुवाद: ${line}` })
    const seen = cowork()
    for (const lang of ['en-IN', 'hi-IN'] as const) {
      const { body } = await sample(lang)
      assert.deepEqual([body.ready, body.prepared, body.by], [true, PREPARED.on, 'Sarvam Cowork'], lang)
      assert.deepEqual(body.points.map((p: any) => [p.lineId, p.whose, p.why, p.ask]), preparedIn[lang]!.map((p) => [p.lineId, p.whose, p.why, p.ask]))
      assert.deepEqual(body.points.map((p: any) => p.differ), [true, false, false])
      if (lang === 'en-IN') assert.equal(body.points[0].line, at('s2', 'p8.l1').text)
      else assert.match(body.points[0].line, /^अनुवाद: .*फटिक/, 'carried over, the names put in first')
      const first = body.trace[0]
      assert.deepEqual([first.product, first.made, first.cached, first.ms], ['Sarvam Cowork', PREPARED.on, true, 0])
      assert.ok(isHostPass(body.pass))
    }
    assert.equal(seen.length, 0)
    assert.equal(asked.filter((a) => a.path.includes('chat')).length, 0)
    const before = asked.filter((a) => a.path === '/v2/systemone').length
    const again = await sample('en-IN')
    assert.equal(again.body.points[0].differ, true)
    assert.equal(asked.filter((a) => a.path === '/v2/systemone').length, before, 'asked once, the same for everybody')
  })
  test('it works when every call to Sarvam is refused, and when the day’s budget is used up', async () => {
    for (const spent of [false, true]) {
      sarvamAnswers({ status: { write: 402, judge: 402, translate: 402 } })
      cowork({ create: 402 })
      if (spent) {
        process.env.SARVAM_RUPEES_A_DAY = '0.001'
        await asVisitor(null, () => addSpent(1))
        for (const lang of ['en-IN', 'hi-IN']) forget(`host/sample/${lang}`)
      }
      for (const lang of ['en-IN', 'hi-IN'] as const) {
        const { status, body } = await sample(lang)
        assert.deepEqual([status, body.ready, body.out, body.points.length], [200, true, undefined, 3], `${lang} ${spent}`)
        assert.deepEqual(body.points.map((p: any) => p.differ), [false, false, false])
        assert.equal(body.points[0].line, at('s2', 'p8.l1').text, 'the line is shown in English when it cannot be had in theirs')
        assert.ok(body.hello.includes(preparedIn[lang]![0].ask))
      }
    }
  })
  test('a language without prepared homework goes the normal way, with our five notes', async () => {
    sarvamAnswers({ translate: () => 'அது ஒரு குறிப்பு', write: () => ({ points: [] }) })
    const seen = cowork({ points: [] })
    const { body } = await sample('ta-IN')
    assert.equal(body.ready, false)
    const text = seen.find((s) => s.path === '/v1/responses')!.body.message.parts[0].text as string
    assert.equal(text.match(/^- friend \d+,/gm)!.length, 5)
    assert.match(text, /அம்மா ஒரு கேள்வி கூடக் கேட்கவில்லை/)
    assert.ok(!text.includes('Sample reader'))
  })
  test('in another language the first words are translated once and kept', async () => {
    const why = 'ஒருவர் "அம்மா ஒரு கேள்வி கூடக் கேட்கவில்லை" என்றார்.'
    const places = [{ line_number: 47, whose: ['friend 3'], why, ask: 'நீங்கள் என்ன செய்திருப்பீர்கள்?' }, { line_number: 13, whose: ['friend 1'], why: 'மரக்கட்டையில் ஒருவர் நின்றார்.', ask: 'அப்போது உங்களுக்கு என்ன தோன்றியது?' }, { line_number: 70, whose: ['friend 5'], why: 'பிரிவில் ஒருவர் நெகிழ்ந்தார்.', ask: 'யார் போனபோது அப்படி உணர்ந்தீர்கள்?' }]
    sarvamAnswers({ translate: (line, body) => (line.startsWith('Hello.') ? 'வணக்கம். நான் ஒரு AI.' : body.target_language_code === 'ta-IN' ? 'ஒரு வரி' : line) })
    cowork({ points: places })
    for (const turn of [1, 2]) {
      const { body } = await sample('ta-IN')
      assert.equal(body.hello, `வணக்கம். நான் ஒரு AI. ${why} ${places[0].ask}`, String(turn))
    }
    assert.equal(asked.filter((a) => a.path === '/translate' && String(a.body.input).startsWith('Hello.')).length, 1)
  })
})

// ---- the pass and the address ----

describe('opening the talk', () => {
  test('a pass works for an hour, as it was written, and nothing signed for something else passes for one', () => {
    const now = Date.now(), pass = hostPass()
    assert.ok(isHostPass(pass))
    assert.ok(isHostPass(pass, now + 59 * 60_000))
    assert.equal(isHostPass(pass, now + 60 * 60_000), false, 'old')
    assert.equal(isHostPass(pass, now - 60_000), false, 'longer than any we give')
    const [until, mark] = pass.split('.')
    for (const changed of [`${Number(until) + 1}.${mark}`, `${until}.${mark[0] === 'A' ? 'B' : 'A'}${mark.slice(1)}`, `${pass}x`, pass.slice(0, -1), '', null, undefined, 'x.y'])
      assert.equal(isHostPass(changed), false, String(changed))
    for (const other of [mine('host', Number(until)), carried(until, 'en-IN', 'en-IN', until), mine(until, Number(until))])
      assert.equal(isHostPass(`${until}.${other}`), false, 'another label')
    const key = process.env.SARVAM_API_KEY
    process.env.SARVAM_API_KEY = 'another'
    assert.equal(isHostPass(pass), false, 'another key')
    process.env.SARVAM_API_KEY = key
  })

  // apps.sarvam.ai: the address of one talk.
  function voiceAgents(reply: () => Response = () => Response.json({ url: 'wss://apps.sarvam.ai/talk?sig=secret-address', reference_id: 'ref-1', more: 'not for the browser' })) {
    const seen: { url: string; headers: Record<string, string> }[] = []
    globalThis.fetch = async (address, init = {}) => {
      seen.push({ url: String(address), headers: Object.fromEntries(new Headers(init.headers)) })
      return reply()
    }
    return seen
  }
  const open = (query = '?of=orgs/-/workspaces/-/apps/-/url&interaction_type=call&version=1', headers: Record<string, string> = {}) =>
    ask('host-open', query, { headers: { [PASS_HEADER]: hostPass(), 'X-API-Key': 'from-the-browser', ...headers } })

  test('only the address and its number come back, and whatever the browser asks, ids, version and key are ours', async () => {
    const seen = voiceAgents()
    for (const query of [undefined, '?of=orgs/THEIRS/workspaces/THEIRS/apps/THEIRS/url?interaction_type=chat&version=99', '?of=../../x&version=7&org_id=THEIRS', '']) {
      const { status, body, headers } = await open(query)
      assert.deepEqual([status, body, headers.get('cache-control')], [200, { url: 'wss://apps.sarvam.ai/talk?sig=secret-address', reference_id: 'ref-1' }, 'no-store'])
    }
    for (const s of seen) {
      assert.equal(s.url, 'https://apps.sarvam.ai/api/app-runtime/orgs/org-1/workspaces/space-1/apps/app-1/url?interaction_type=call&version=3')
      assert.deepEqual(s.headers, { 'x-api-key': 'voice-key' })
    }
    assert.ok(!logged.join(' ').includes('secret-address'))
  })
  test('without a pass that fits, or from another site’s page, nothing is asked', async () => {
    const seen = voiceAgents()
    for (const headers of [{ [PASS_HEADER]: '' }, { [PASS_HEADER]: '999999999.abc' }, { [PASS_HEADER]: `${hostPass()}x` }, { 'sec-fetch-site': 'cross-site' }] as Record<string, string>[]) {
      assert.equal((await open(undefined, headers)).status, 403, JSON.stringify(headers))
    }
    const old = hostPass()
    mock.timers.tick(61 * 60_000)
    assert.equal((await ask('host-open', '', { headers: { [PASS_HEADER]: old } })).status, 403)
    assert.equal(seen.length, 0)
  })
  test('without its settings there is no talk', async () => {
    const seen = voiceAgents()
    for (const change of [{ SARVAM_HOST_AGENT: '' }, { SARVAM_HOST_AGENT: 'a/b/c' }, { SARVAM_HOST_AGENT: 'a//c/1' }, { SARVAM_VOICE_AGENTS_KEY: '' }]) {
      Object.assign(process.env, { SARVAM_HOST_AGENT: 'org-1/space-1/app-1/3', SARVAM_VOICE_AGENTS_KEY: 'voice-key' }, change)
      assert.equal((await open()).status, 503, JSON.stringify(change))
    }
    assert.equal(seen.length, 0)
  })
  test('what Sarvam refuses is a plain failure of this talk, never that Sarvam is out, and no talk is counted', async () => {
    process.env.SARVAM_RUPEES_A_DAY = '300'
    for (const reply of [...[401, 402, 403, 404, 429, 500].map((status) => () => Response.json({ error: 'no' }, { status })), () => Response.json({ nothing: true }), () => new Response('rubbish'), () => { throw new TypeError('offline') }]) {
      voiceAgents(reply)
      const { status, body } = await open()
      assert.deepEqual([status, body.out, body.url], [502, undefined, undefined])
    }
    voiceAgents()
    for (const n of [1, 2, 3, 4]) assert.equal((await open()).status, 200, `the ${n}th talk is still free to open`)
  })
  test('after the talks of the day are used up it says 429, also to many asks at once', async () => {
    process.env.SARVAM_RUPEES_A_DAY = '300'
    const seen = voiceAgents()
    const all = await Promise.all(Array.from({ length: 12 }, () => open(undefined, { 'x-real-ip': '10.9.9.9' })))
    assert.deepEqual(all.map((r) => r.status).sort(), [...Array(4).fill(200), ...Array(8).fill(429)])
    assert.equal(seen.length, 4)
    assert.equal(all.find((r) => r.status === 429)!.body.out, undefined)
    assert.equal((await open(undefined, { 'x-real-ip': '10.9.9.8' })).status, 200, 'another visitor still can')
  })
})
})
