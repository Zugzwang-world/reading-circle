// The things the README promises, checked where they would be broken.
import assert from 'node:assert/strict'
import { mkdtempSync, readdirSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeEach, test } from 'node:test'
import { getBook } from '../src/books'
import { inQuotes } from '../src/engine/notices'
import { asked, call, sarvamAnswers, type Judged } from './stand-in'

beforeEach(() => { console.error = () => {} })

test('a book you bring: its title, author and chapter never reach a model', async () => {
  sarvamAnswers({ write: () => ({ question: 'What made him seem strange to you?' }) })
  const { body } = await call('own', { title: 'Malgudi Days', author: 'R. K. Narayan', chapter: 'An Astrologer', said: ['A stranger asks him something he is afraid of.'], lang: 'en-IN' })
  assert.equal(body.question, 'What made him seem strange to you?')
  assert.ok(asked.length > 0)
  assert.ok(!/Malgudi|Narayan|Astrologer/.test(JSON.stringify(asked)))
})
test('a book you bring: a question that gives something away is not shown', async () => {
  sarvamAnswers({ write: () => ({ question: 'Why did the astrologer once stab him?' }), judge: () => ({ noul: 0.95 }) })
  const { body } = await call('own', { title: 'x', author: '', chapter: '1', said: ['A stranger asks him something.'], lang: 'en-IN' })
  assert.equal(body.ready, true)
  assert.ok(!body.question.includes('stab'))
})
test('a note that loses its "not" is thrown out, and the closest of the rest is used', async () => {
  sarvamAnswers({
    translate: (_, body) => (body.model.startsWith('mayura') ? 'तुमने मेरा इंतज़ार किया' : 'तुमने मेरा इंतज़ार नहीं किया'),
    write: () => ({ note: 'तुम मेरे लिए कभी नहीं रुके' }),
    judge: (id, state) => {
      const name = /translation_\d/.exec(id)?.[0]
      if (name) return { noul: /नहीं/.test(state[name]) ? 0.05 : 0.97 }
      return { choice: 'translation_2', probabilities: { translation_1: 0.2, translation_2: 0.7, translation_3: 0.1 } }
    },
  })
  const { carryClosely } = await import('../lib/closely')
  const { text, unsure } = await carryClosely('You never waited for me', 'en-IN', 'hi-IN')
  assert.match(text, /नहीं/)
  assert.equal(unsure, false)
})
test('what a reader says is never written to a file, and a page is', async () => {
  const folder = mkdtempSync(join(tmpdir(), 'kept-'))
  process.env.KEPT_REPLIES = folder
  try {
    sarvamAnswers({ translate: () => 'पंक्ति', judge: () => ({ noul: 0.02, choice: 'right', probabilities: { right: 1 } }) })
    const marked = await call('mark', { book: 'home-coming', section: 's1', question: 'q', expected: 'e', lineIds: ['p1.l1'], answer: 'a secret of mine' })
    assert.equal(marked.body.result, 'right')
    assert.equal(readdirSync(folder).length, 0)
    await call('translate', undefined, '?book=leaf&section=s1&lang=hi-IN')
    const files = readdirSync(folder)
    assert.ok(files.length > 0)
    assert.ok(!files.some((f) => /a secret of mine|"mark"/.test(readFileSync(join(folder, f), 'utf8')))) // nor what Prism made of it
  } finally { delete process.env.KEPT_REPLIES }
})
test('scripture is never given a reply that says what a verse means', async () => {
  sarvamAnswers({
    write: () => ({ replies: [1, 2, 3].map((n) => ({ said_number: 1, line_number: n, say: 'You let the result go.', ask: 'When did you last do that?' })) }),
    judge: (id): Judged => {
      if (id === 'best') return { choice: 'A', probabilities: { A: 1 } }
      if (id.endsWith('manner')) return { choice: 'repeats', probabilities: { repeats: 1 } }
      return { noul: id.endsWith('says what it means') ? 0.99 : 0.01 }
    },
  })
  const { body } = await call('discuss', { book: 'gita', lang: 'en-IN', said: [{ section: 's1', text: 'I let the result go' }], rounds: [] })
  assert.equal(body.say, null) // only a line of the book and a plain question are left
  assert.ok(getBook('gita')!.sections.some((s) => s.id === body.sectionId))
})
test('when Sarvam has nothing for us, the reader gets the question written ahead of time, and is told so', async () => {
  sarvamAnswers({ status: { write: 402, judge: 402, translate: 402 } })
  for (const lang of ['en-IN', 'hi-IN']) {
    const { status, body } = await call('question', undefined, `?book=alice&section=s20&lang=${lang}`)
    assert.equal(status, 200)
    assert.equal(body.question, 'What does the Pigeon take Alice to be?')
    assert.match(body.trace[0].did, /written ahead of time/)
    assert.equal(body.trace[0].product, 'This app') // never put down to Sarvam
  }
})
test('speech inside a quoted line gets marks of its own, always in pairs', () => {
  assert.equal(inQuotes('“You see,” said Holmes, “it is simple.”', 80), '‘You see,’ said Holmes, ‘it is simple.’')
  assert.equal(inQuotes('“You may call me the Count.'), 'You may call me the Count.')
  assert.equal(inQuotes('"Get up," he said', 80), '‘Get up,’ he said')
})
