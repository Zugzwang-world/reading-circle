// Several lines can prove an answer. The one that says it is brought forward.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getBook } from '../src/books'
import { numberedLines } from '../src/engine/lines'
import { mainProof } from '../src/stages/say/ProofLines'

const page = (section: string) => numberedLines(getBook('home-coming')!.sections.find((s) => s.id === section)!).map((l) => ({ ...l, shown: l.text, shownLang: 'en-IN' as const }))
const picks = (section: string, lineIds: string[], question: string, expected: string) => mainProof(page(section), lineIds, { question, expected })?.shown

test('the order to roll the log, and not the boys who begin to push', () => {
  const lines = page('s1'), ids = lines.filter((l) => /^The boys began to heave|^He gave the word of command/.test(l.text)).map((l) => l.id)
  assert.equal(ids.length, 2)
  assert.match(picks('s1', ids, 'What did Phatik do when his brother would not get off the log?', 'He ordered the boys to roll the log with Makhan still sitting on it.')!, /^He gave the word of command/)
})
test('with nothing in common the first line of the proof comes forward', () => {
  const [, second, third] = page('s1')
  assert.equal(picks('s1', [third.id, second.id], 'xyz?', 'xyz'), second.text)
})
