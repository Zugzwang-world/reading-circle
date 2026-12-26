// A page in another language: every line keeps its place, and the reader gets the line Prism is surer of.
import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { getBook } from '../src/books'
import { numberedLines } from '../src/engine/lines'
import { translateSection } from '../lib/pages'
import { asked, sarvamAnswers, times } from './stand-in'

const book = getBook('home-coming')!
let next = 0
const section = () => book.sections[next++] // a page is remembered, so each test takes a new one
const again = (user: string) => ({ lines: /Translate these lines: (.*)/.exec(user)![1].split(', ').map((n) => ({ n: Number(n), text: `दोबारा लिखी पंक्ति ${n}` })) })
// Prism doubts the lines named here on the first page, and all lines written again by `then`.
const doubting = (first: number[], then = 0.05) => (id: string, state: any) => {
  const n = Number(/\d+/.exec(id)![0])
  return { noul: state.translation[`line ${n}`].startsWith('दोबारा') ? then : first.includes(n) ? 0.9 : 0.1 }
}
beforeEach(() => { console.error = () => {} })

test('a page that passes is left as it came, line for line', async () => {
  sarvamAnswers({ translate: () => 'पन्ने की पंक्ति', judge: doubting([]) })
  const s = section(), page = await translateSection(book, s, 'hi-IN')
  assert.deepEqual(Object.keys(page.lines).sort(), numberedLines(s).map((l) => l.id).sort())
  assert.equal(times('chat'), 0)
  assert.deepEqual(page.unsure, [])
})
test('only the line that says something else is written again', async () => {
  sarvamAnswers({ translate: () => 'पन्ने की पंक्ति', write: again, judge: doubting([2]) })
  const s = section(), page = await translateSection(book, s, 'hi-IN'), lines = numberedLines(s)
  assert.equal(page.lines[lines[1].id], 'दोबारा लिखी पंक्ति 2')
  assert.equal(page.lines[lines[0].id], 'पन्ने की पंक्ति')
  assert.deepEqual(page.unsure, [])
})
test('a line that is no better the second time is marked as doubted', async () => {
  sarvamAnswers({ translate: () => 'पन्ने की पंक्ति', write: again, judge: doubting([1], 0.95) })
  const s = section(), page = await translateSection(book, s, 'hi-IN'), [first] = numberedLines(s)
  assert.equal(page.lines[first.id], 'पन्ने की पंक्ति')
  assert.deepEqual(page.unsure, [first.id])
})
test('English letters left inside a line send it back', async () => {
  sarvamAnswers({ translate: (_, body) => (body.input.includes('[1]') ? 'आधी line अंग्रेज़ी' : 'पंक्ति'), write: again, judge: doubting([]) })
  const s = section(), page = await translateSection(book, s, 'hi-IN')
  assert.ok(!/[a-z]/i.test(page.lines[numberedLines(s)[0].id]))
})
test('when Prism and 105B are both out of reach, the reader still gets every line', async () => {
  sarvamAnswers({ translate: () => 'पन्ने की पंक्ति', status: { judge: 500, write: 500 } })
  const s = section(), page = await translateSection(book, s, 'hi-IN')
  assert.equal(Object.keys(page.lines).length, numberedLines(s).length)
})
test('two readers who open the same page at once share one translation', async () => {
  sarvamAnswers({ translate: () => 'पन्ने की पंक्ति', judge: doubting([]) })
  const s = section()
  await translateSection(book, s, 'hi-IN')
  const once = asked.length
  await Promise.all([translateSection(book, s, 'hi-IN'), translateSection(book, s, 'hi-IN')])
  assert.equal(asked.length, once)
})
