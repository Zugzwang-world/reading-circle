// When a kept word comes back: the next calendar day, then after 3, 7 and 21 days, and then it rests.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { afterHad, afterNotYet, askAgain, dayNumber, daysUntil, dueWords, rests, type Schedule } from '../src/engine/words-due'

const on = (day: number, hour = 12, minute = 0) => new Date(2027, 0, day, hour, minute).getTime() // days of January run on into February

test('a word kept before there were steps is due the day after it was kept', () => {
  const old: Schedule = { at: on(1, 9) }
  assert.equal(daysUntil(old, on(1, 23)), 1)
  assert.equal(daysUntil(old, on(2, 0, 1)), 0)
  assert.equal(daysUntil(old, on(9)), -7)
})

test('the next day is the next calendar day, not 24 hours later', () => {
  const late: Schedule = { at: on(1, 23, 50) }
  assert.equal(daysUntil(late, on(1, 23, 59)), 1)
  assert.equal(daysUntil(late, on(2, 0, 5)), 0)
  assert.equal(dayNumber(on(2, 0, 5)) - dayNumber(on(1, 23, 50)), 1)
})

test('had each time it comes back after 1, 3, 7 and 21 days, and then rests', () => {
  let word: Schedule = { at: on(1) }
  let day = 1
  for (const gap of [1, 3, 7, 21]) {
    assert.equal(daysUntil(word, on(day)), gap)
    assert.equal(dueWords([word], on(day + gap - 1)).length, 0)
    day += gap
    assert.equal(dueWords([word], on(day)).length, 1)
    word = { ...word, ...afterHad(word, on(day)) }
  }
  assert.ok(rests(word))
  assert.equal(daysUntil(word, on(day + 400)), undefined)
  assert.equal(dueWords([word], on(day + 400)).length, 0)
})

test('not yet brings it back the next day and starts the steps over', () => {
  let word: Schedule = { at: on(1) }
  word = { ...word, ...afterHad(word, on(2)) }
  word = { ...word, ...afterHad(word, on(5)) }
  word = { ...word, ...afterNotYet(on(12)) }
  assert.equal(daysUntil(word, on(12)), 1)
  word = { ...word, ...afterHad(word, on(13)) }
  assert.equal(daysUntil(word, on(13)), 3)
})

test('a resting word that is asked for is waiting at once; had, it rests again; not yet, it starts over', () => {
  const resting: Schedule = { at: on(1), step: 4, day: dayNumber(on(32)) }
  const woken = { ...resting, ...askAgain(on(40)) }
  assert.equal(daysUntil(woken, on(40)), 0)
  assert.ok(rests({ ...woken, ...afterHad(woken, on(40)) }))
  assert.equal(daysUntil({ ...woken, ...afterNotYet(on(40)) }, on(40)), 1)
})

test('the one that has waited longest comes first, then the one kept first', () => {
  const words = [{ id: 'c', at: on(3, 10) }, { id: 'b', at: on(1, 11) }, { id: 'a', at: on(1, 9) }, { id: 'today', at: on(8) }]
  assert.deepEqual(dueWords(words, on(8)).map((w) => w.id), ['a', 'b', 'c'])
})
