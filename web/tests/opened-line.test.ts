// "What the line really means", for a reader whose language is not English: nothing is shown in the wrong language.
import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { isLeftAsItWas } from '../lib/sarvam'
import { harderWords, saysTheSame } from '../src/moments/language/harderWords'
import { call, sarvamAnswers, times, type Judged } from './stand-in'

const SAYING = 'भला सब्जियाँ भी कोई खाता है'
const READING = `"${SAYING}" is a mocking question that says nobody would ever want to eat vegetables.`
// 105B gives every word its small meaning and one thing to explain, and Prism agrees with all of it.
const opens = (user: string) => ({
  words: [.../numbered: (.*)/.exec(user)![1].matchAll(/(\d+) (\S+)/g)].map(([, n, word]) => [Number(n), word, 'word']),
  more: [{ copied: SAYING, readings: [READING] }],
  whole: 'Well said, as if anyone ate vegetables.',
})
const agrees = (id: string): Judged => {
  if (id === 'kind') return { choice: 'saying', probabilities: { plain: 0, saying: 1 } }
  if (id === 'claim 1') return { choice: 'reading 1', probabilities: { 'reading 1': 1 } }
  return { noul: 0.95 }
}
const line = { book: 'samira-lunch-hindi', section: 's2' }
beforeEach(() => { console.error = () => {} })

test('a meaning that comes back in English is asked for once more, without the words of the story', async () => {
  sarvamAnswers({ write: opens, judge: agrees, translate: (text) => (text.startsWith('"') ? text : 'यह एक ताना है') })
  const { body } = await call('gloss', { ...line, lineId: 'p4.l4', lang: 'hi-IN' })
  assert.equal(body.meaning, 'यह एक ताना है')
  assert.equal(body.more, 'shown')
})
test('a meaning that stays in English is left out, and the page says it is not sure', async () => {
  sarvamAnswers({ write: opens, judge: agrees, translate: (text) => (/mocking/.test(text) ? text : 'ಇದು ಒಂದು ಮಾತು') })
  const { body } = await call('gloss', { ...line, lineId: 'p4.l4', lang: 'kn-IN' })
  assert.equal(body.meaning, '')
  assert.equal(body.more, 'unsure')
  assert.ok(body.literal)
})
test('a meaning that is carried the first time costs no second question', async () => {
  sarvamAnswers({ write: opens, judge: agrees, translate: () => 'இது ஒரு கேலி' })
  const { body } = await call('gloss', { ...line, lineId: 'p4.l4', lang: 'ta-IN' })
  assert.equal(body.meaning, 'இது ஒரு கேலி')
  assert.equal(times('/translate'), 1)
})
test('what counts as left as it was', () => {
  assert.ok(isLeftAsItWas(READING, 'hi-IN'))
  assert.ok(isLeftAsItWas('लड़का कमरे में बैठा है', 'en-IN'))
  assert.ok(!isLeftAsItWas(`"She was close to tears" का मतलब है कि वह रोने वाली थी`, 'hi-IN'))
  assert.ok(!isLeftAsItWas('CO2 + H2O', 'hi-IN'))
  assert.ok(!isLeftAsItWas(READING, 'en-IN'))
})
test('to a reader of the story\'s own language only the harder words are explained', () => {
  const words = [['रोज़ेदार', 'उपवास रखने वाले'], ['घर', 'घर'], ['जा', 'जाना'], ['कर', '(कर लेने के बाद)'], ['नूडल', 'नूडल्स'], ['है', 'है, रखना'], ['कोष', 'ख़ज़ाना'], ['भला', '']]
  assert.deepEqual(harderWords(words.map(([word, means]) => ({ word, means })), 'hi-IN'), [0, 6])
})
test('the line in other words is worth showing only when the words are other ones', () => {
  assert.ok(saysTheSame('ईदगाह से लौटते-लौटते दोपहर हो जाएगी।', 'ईदगाह से लौटते-लौटते दोपहर हो जायेगा।'))
  assert.ok(!saysTheSame('नमाज़ के मैदान से वापस आने में आधा दिन निकल जाएगा।', 'ईदगाह से लौटते-लौटते दोपहर हो जायेगा।'))
})
