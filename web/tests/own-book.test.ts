// A book the reader brings: what is set beside their words, when the shelf offers it, and the talk at its end.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { broughtBook } from '../src/engine/left-off'
import { getReader, setLang, type OwnBook } from '../src/engine/store'
import type { Thought } from '../src/engine/types'
import { besideOf, pairFor } from '../src/screens/own/beside'
import { chapterInWords } from '../src/engine/words'
import { chapterAfter, keepAndFinish, sayInTalk, say, addOwnBook, threadId, tidyChapter } from '../src/screens/own/own-books'
import { ownTalk } from '../src/screens/own/ownTalk'
import type { Answered } from '../src/stages/done/talk'

const said = (text: string, at: number, sectionId = 'Chapter 1', kind: Thought['kind'] = 'answer') => ({ id: `t${at}`, bookId: 'own:x', lang: 'en-IN', text, at, sectionId, kind }) as Thought

test('beside new words stands the earlier thing that shares the most of them', () => {
  assert.equal(besideOf('I kept thinking about the man who ran away', [said('The man ran off and ran away', 1), said('She counts coins', 9)])?.at, 1)
  assert.equal(besideOf('वह भागा हुआ आदमी', [said('आदमी भागा था', 1), said('सिक्के गिने', 2)])?.at, 1)
})

test('words that everybody says do not count, and with nothing shared the newest stands there', () => {
  assert.equal(besideOf('I think it was the best', [said('I think it was that', 1), said('nothing here', 2)])?.at, 2)
  assert.equal(besideOf('Quite different', [said('coins', 1), said('matches', 5), said('tree', 3)])?.at, 5)
  assert.equal(besideOf('Anything', []), undefined)
})

test('an answer is never set beside something from its own chapter', () => {
  const all = [said('coins and rain', 1, 'Chapter 1', 'note'), said('coins again', 2, 'Chapter 2', 'note'), said('rain', 3, 'Chapter 2')]
  assert.deepEqual([pairFor(all, 'Chapter 2')?.mine.at, pairFor(all, 'Chapter 2')?.other.at], [3, 1])
  assert.equal(pairFor(all.slice(1), 'Chapter 2'), undefined)
})

const book = (id: string, at: number, ...times: number[]): OwnBook => ({ id, title: id, author: '', chapter: 'Chapter 1', at, said: times.map((t) => ({ chapter: 'Chapter 1', text: 'x', at: t })) })

test('the shelf offers a brought book only when it is the last thing they were in and is not finished', () => {
  const ownBooks = [book('old', 1, 5), book('new', 2, 9)]
  assert.equal(broughtBook({ ownBooks, finished: {} })?.id, 'new')
  assert.equal(broughtBook({ ownBooks, finished: {}, lastPlace: { bookId: 'gita', sectionId: 's1', at: 8 } })?.id, 'new')
  assert.equal(broughtBook({ ownBooks, finished: {}, lastPlace: { bookId: 'gita', sectionId: 's1', at: 10 } }), undefined)
  assert.equal(broughtBook({ ownBooks, finished: { 'own:new': 12 } }), undefined)
  assert.equal(broughtBook({ ownBooks: [], finished: {} }), undefined)
})

test('the talk at the end asks three things, shows nothing twice, and closes with their own first and last words', async () => {
  const id = addOwnBook('The Well', '', 'Chapter 1')
  const now = () => getReader().ownBooks.find((b) => b.id === id)!
  say(now(), 'note', 'The well went dry in summer', 'typing', 'en-IN')
  say(now(), 'answer', 'She blames her brother for the well', 'typing', 'en-IN')
  keepAndFinish(now(), 'Water remembers', 'typing', 'en-IN')
  const { partner } = ownTalk(now(), 'en-IN')
  const first = await partner.open()
  const rounds: Answered[] = [{ words: first.said!.text, lang: 'en-IN', reply: first }]
  const shown = [first.said!.text, first.beside?.text]
  for (const words of ['The dry well', 'Her brother', 'I would forgive him']) {
    const reply = await partner.answer(rounds, words)
    rounds.push({ words, lang: 'en-IN', reply })
    if (reply.beside) shown.push(reply.beside.text)
  }
  assert.equal(new Set(rounds.map((r) => r.reply.ask).filter(Boolean)).size, 3)
  assert.equal(new Set(shown).size, shown.length)
  assert.equal(rounds[3].reply.ask, null)
  assert.match(rounds[3].reply.say!, /The well went dry in summer[^]*I would forgive him/)
})

test('a talk with nothing said before it still opens and closes', async () => {
  const id = addOwnBook('Empty', '', 'Chapter 1')
  const { partner } = ownTalk(getReader().ownBooks.find((b) => b.id === id)!, 'en-IN')
  const first = await partner.open()
  assert.deepEqual([first.said, first.beside], [null, undefined])
  const rounds: Answered[] = [{ words: '', lang: 'en-IN', reply: first }]
  for (const words of ['One', 'Two', 'Three']) rounds.push({ words, lang: 'en-IN', reply: await partner.answer(rounds, words) })
  assert.match(rounds[3].reply.say!, /One[^]*Three/)
})

test('the same words said again in a talk are tied once', () => {
  const id = addOwnBook('Twice', '', 'Chapter 1')
  const now = () => getReader().ownBooks.find((b) => b.id === id)!
  for (const words of ['It stays', 'It stays ', 'It goes']) sayInTalk(now(), words, 'typing', 'en-IN')
  assert.equal(getReader().thoughts.filter((t) => t.bookId === threadId(id)).length, 2)
  assert.equal(now().said.length, 2)
})

test('a chapter stays the same one when the app changes its language', () => {
  for (const typed of ['3', 'chapter 3', 'Chapter  3', 'अध्याय 3', '३', 'अध्याय ३']) assert.equal(tidyChapter(typed), 'Chapter 3', typed)
  assert.equal(tidyChapter(' The Last  Lesson '), 'The Last Lesson')
  assert.equal(chapterAfter(tidyChapter('१२')), 'Chapter 13')
  const lang = getReader().lang
  try {
    setLang('hi-IN')
    assert.equal(chapterInWords('Chapter 3'), 'अध्याय 3')
    assert.equal(chapterInWords('The Last Lesson'), 'The Last Lesson')
    setLang('en-IN')
    assert.equal(chapterInWords('अध्याय 3'), 'Chapter 3') // one kept before today
  } finally { setLang(lang) }
})
