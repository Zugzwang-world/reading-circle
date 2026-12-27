// While a phone's keyboard is up, the reader has to see what they were asked, the field, and then the button.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { scrollFor } from '../src/ui/aboveKeyboard'

const seen = { top: 0, bottom: 425 }

test('nothing moves when the question, the field and the button are all in sight', () => {
  assert.equal(scrollFor({ ...seen, asked: 52, field: 293, button: 363 }), 0)
})

test('the page goes up just far enough for the button', () => {
  assert.equal(scrollFor({ ...seen, asked: 161, field: 360, button: 430 }), 17)
})

test('the question is never pushed over the edge for the sake of the button', () => {
  const by = scrollFor({ ...seen, asked: 40, field: 400, button: 520 })
  assert.equal(40 - by, 12)
})

test('a question that had gone over the edge comes back', () => {
  assert.equal(scrollFor({ ...seen, asked: -122, field: 262, button: 332 }), -134)
})

test('when both cannot fit, the field being typed in wins', () => {
  const by = scrollFor({ ...seen, asked: 20, field: 600, button: 670 })
  assert.equal(600 - by, 425 - 12)
})

test('where the browser slid the page up behind the keyboard, what counts is the part that is seen', () => {
  assert.equal(scrollFor({ top: 325, bottom: 750, asked: 377, field: 618, button: 688 }), 0)
})
