// Being read to: the sleep timer, one line fetched ahead and no more, and what a section that was only heard counts as.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getBook } from '../src/books'
import { getReader, updateSection } from '../src/engine/store'
import { forgetPlace, keepPlace, markHeard, voiceWasAt, waitingIn } from '../src/listening/heard'
import { awake, due, loudness, minutesLeft, sleepFor } from '../src/listening/sleep'

const book = getBook('home-coming')!
const [first, second, third] = book.sections
const stageOf = (id: string) => getReader().progress[book.id]?.[id]?.stage

test('the sleep timer is due when its minutes are over, and the voice fades but is never cut off mid-line', () => {
  const sleep = sleepFor(10)
  assert.ok(sleep.kind === 'minutes')
  assert.equal(due(sleep), false)
  assert.equal(minutesLeft(sleep), 10)
  assert.equal(loudness(sleep, false, 30), 1)
  const over = { ...sleep, until: Date.now() - 60_000 }
  assert.equal(due(over), true)
  assert.ok(loudness(over, false, 30) > 0)
  assert.equal(due(awake), false)
})

test('a timer set to the end of the section grows quiet only on its last line', () => {
  const sleep = sleepFor('section')
  assert.equal(loudness(sleep, false, 1), 1)
  assert.ok(loudness(sleep, true, 1) < 1)
})

test('a section heard to its end waits for the reader’s words, and one already finished is left alone', () => {
  updateSection(book.id, first.id, { stage: 'done', doneAt: 1 })
  updateSection(book.id, third.id, { stage: 'keep' })
  for (const section of [first, second, third]) markHeard(book, section)
  assert.deepEqual([stageOf(first.id), stageOf(second.id), stageOf(third.id)], ['done', 'say', 'keep'])
  assert.deepEqual(waitingIn(book).map((s) => s.id), [second.id])
})

test('the line the voice stopped at is kept for its own section, until the section has been heard', () => {
  const line = second.paragraphs[0].lines[0].id
  keepPlace(book, second, line)
  assert.equal(voiceWasAt(book.id, second.id)(getReader().listening.at), line)
  assert.equal(voiceWasAt(book.id, third.id)(getReader().listening.at), undefined)
  forgetPlace(book, second)
  assert.equal(voiceWasAt(book.id, second.id)(getReader().listening.at), undefined)
})
