// What tidying did to the words, as the screen draws it: in every script, and never a crash on what people say.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { tally, wordChanges, wordsIn, type Change } from '../src/engine/word-changes'

const read = (changes: Change[], heard: string, clean: string) => {
  const h = wordsIn(heard), c = wordsIn(clean)
  return changes.filter((x) => x.kind !== 'same').map((x) => `${x.kind} ${x.heard.map((i) => h[i]).join(' ')}>${x.clean.map((i) => c[i]).join(' ')}`)
}
const both = (heard: string, clean: string) => { const changes = wordChanges(heard, clean); return { said: read(changes, heard, clean), ...tally(changes, heard) } }
// every word of each side is accounted for once, in order
function whole(heard: string, clean: string) {
  const changes = wordChanges(heard, clean)
  assert.deepEqual(changes.flatMap((x) => x.heard).sort((a, b) => a - b), wordsIn(heard).map((_, i) => i), `heard: ${heard}`)
  assert.deepEqual(changes.flatMap((x) => x.clean).sort((a, b) => a - b), wordsIn(clean).map((_, i) => i), `clean: ${clean}`)
}

test('ums, repeats and what was taken back are left out, and a name is put right', () => {
  const heard = 'um so this is where, uh, I stopped and and I thought of your brother, no wait, I thought of your brother Fatik'
  const clean = 'So this is where I stopped and I thought of your brother Phatik.'
  const got = both(heard, clean)
  assert.equal(got.fixed, 1)
  assert.ok(got.said.includes('fixed Fatik>Phatik.'), got.said.join(' | '))
  assert.equal(got.out, wordsIn(heard).length - wordsIn(clean).length)
  whole(heard, clean)
})
test('the earlier of two repeats is the one that goes', () => {
  assert.deepEqual(wordChanges('I I went', 'I went').map((c) => [c.kind, c.heard[0]]), [['out', 0], ['same', 1], ['same', 2]])
})
test('capitals and punctuation are not a change, and matras are', () => {
  assert.deepEqual(both('hello there', 'Hello, there!'), { said: [], out: 0, fixed: 0 })
  assert.deepEqual(both('राम की किताब', 'राम का किताब'), { said: ['fixed की>का'], out: 0, fixed: 1 })
})
test('Hindi with fillers', () => {
  assert.deepEqual(both('अं यह यह वही जगह है, मतलब, जहाँ फटिक रुका था।', 'यह वही जगह है, जहाँ फटिक रुका था।'), { said: ['out अं>', 'out यह>', 'out मतलब,>'], out: 3, fixed: 0 })
})
test('a name heard in one script and written in another', () => {
  assert.deepEqual(both('I met uh फटिक today', 'I met Phatik today'), { said: ['out uh>', 'fixed फटिक>Phatik'], out: 1, fixed: 1 })
})
test('one word written as two, a number in figures, and a word that only came', () => {
  assert.deepEqual(both('on the mud flat', 'on the mud-flat'), { said: [], out: 0, fixed: 0 })
  assert.deepEqual(both('twenty five boys', '25 boys'), { said: ['fixed twenty five>25'], out: 0, fixed: 1 })
  assert.deepEqual(both('we went home', 'we all went home'), { said: ['in >all'], out: 0, fixed: 0 })
  assert.deepEqual(both('um we went', 'The we went'), { said: ['fixed um>The'], out: 0, fixed: 1 })
})
test('marks that stand alone are not counted as words', () => {
  assert.deepEqual(both('well — I know ... it', 'I know it'), { said: ['out well>', 'out —>', 'out ...>'], out: 1, fixed: 0 })
})
test('every language, mixed scripts, emoji, empty sides and long rambles come through whole', () => {
  const lines = ['அம் இது அந்த இடம்', 'আমি আমি যাই', 'ਮੈਂ ਊਂ ਜਾਂਦਾ ਹਾਂ', 'હું, અ, જાઉં છું', 'ମୁଁ ଯାଉଛି', 'నేను వెళ్తున్నాను', 'ನಾನು ಹೋಗುತ್ತೇನೆ', 'ഞാൻ പോകുന്നു', 'मी जातो', '...', '🙂 ok ?!', '', 'क\u200dष ok', 'um '.repeat(150)]
  for (const a of lines) for (const b of lines) whole(a, b)
})
