// The page online is open to anyone. These check that it cannot run through the credits, and that it says so kindly.
import assert from 'node:assert/strict'
import { afterEach, beforeEach, mock, test } from 'node:test'
import { addSpent, asVisitor, mayAsk } from '../lib/limits'
import { asked, call, sarvamAnswers } from './stand-in'

let day = 1
beforeEach(() => {
  console.error = () => {}
  process.env.SARVAM_RUPEES_A_DAY = '30'
  mock.timers.enable({ apis: ['Date'], now: Date.UTC(2030, 0, day++, 6) }) // a new day, so each test starts with a full purse
})
afterEach(() => { mock.timers.reset(); delete process.env.SARVAM_RUPEES_A_DAY; delete process.env.VERCEL })

const from = (address: string) => ({ 'x-real-ip': address })
const answer = { book: 'home-coming', section: 's1', question: 'Why did they roll the log?', expected: 'Because Makhan would not get off it.', lineIds: ['p4.l4'], answer: 'he would not move', lang: 'en-IN' }
const spends = (address: string, rupees: number) => asVisitor(address, () => addSpent(rupees))

test('once the day is used up, nothing more is asked of Sarvam, and the reader still gets a question', async () => {
  sarvamAnswers({})
  for (const n of [1, 2, 3]) await spends(`10.0.0.${n}`, 9.9)
  await spends('10.0.0.4', 0.4)
  const { status, body } = await call('question', undefined, '?book=alice&section=s50&lang=en-IN', from('10.0.0.9'))
  assert.equal(status, 200)
  assert.equal(body.trace[0].product, 'This app')
  const marked = await call('mark', answer, '', from('10.0.0.9'))
  assert.equal(marked.status, 503)
  assert.equal(marked.body.out, true)
  assert.equal(asked.length, 0)
})
test('one visitor can use up a third of the day, and the others carry on', async () => {
  await spends('10.0.1.1', 10)
  assert.equal(await asVisitor('10.0.1.1', mayAsk), false)
  assert.equal(await asVisitor('10.0.1.2', mayAsk), true)
})
test('one home counts as one visitor, however many new-style addresses it has', async () => {
  await spends('2001:db8:1:2:aaaa::1', 10)
  assert.equal(await asVisitor('2001:db8:1:2:bbbb::7', mayAsk), false)
  assert.equal(await asVisitor('2001:db8:1:3:aaaa::1', mayAsk), true)
})
test('calls that end at the same moment are all counted', async () => {
  await Promise.all(Array.from({ length: 40 }, (_, n) => spends(`10.0.2.${n}`, 0.75)))
  assert.equal(await asVisitor('10.0.2.99', mayAsk), false)
})
test('a real answer from Sarvam is counted', async () => {
  process.env.SARVAM_RUPEES_A_DAY = '0.0001'
  sarvamAnswers({ judge: () => ({ choice: 'right', probabilities: { right: 0.97, partly: 0.01, wrong: 0.01, unclear: 0.01 } }) })
  await call('mark', answer, '', from('10.0.3.1'))
  assert.ok(asked.length > 0)
  assert.equal(await asVisitor('10.0.3.1', mayAsk), false)
})
test('the next day the purse is full again', async () => {
  await spends('10.0.4.1', 40)
  assert.equal(await asVisitor('10.0.4.1', mayAsk), false)
  mock.timers.setTime(Date.UTC(2031, 0, 1, 6))
  assert.equal(await asVisitor('10.0.4.1', mayAsk), true)
})
test('online there is always a limit, also when the setting is missing or nonsense', async () => {
  process.env.VERCEL = '1'
  for (const [n, set] of ['', 'lots'].entries()) {
    process.env.SARVAM_RUPEES_A_DAY = set
    await spends(`10.0.5.${n}`, 5000)
    assert.equal(await asVisitor(`10.0.5.${n}`, mayAsk), false)
  }
})
test("another site's page is turned away before anything is asked", async () => {
  sarvamAnswers({})
  const { status } = await call('mark', answer, '', { 'sec-fetch-site': 'cross-site' })
  assert.equal(status, 403)
  assert.equal(asked.length, 0)
})
test('the shelf is told when Sarvam cannot answer, and not when it is only slow', async () => {
  sarvamAnswers({ status: { judge: 402 } })
  assert.deepEqual((await call('awake')).body, { awake: false })
  sarvamAnswers({ status: { judge: 500 } })
  assert.deepEqual((await call('awake')).body, { awake: true })
  sarvamAnswers({})
  await spends('10.0.6.1', 10) // one visitor who has used up their part must not close it for everyone
  assert.deepEqual((await call('awake', undefined, '', from('10.0.6.1'))).body, { awake: true })
})
