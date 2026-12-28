// Notes written by hand, joined into one text that still reads as sentences.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { asOneText } from '../src/screens/own/asOneText'

test('rows without a full stop become sentences', () => {
  assert.equal(asOneText(['गोदान, अध्याय 3', 'होरी को एक गाय की बड़ी इच्छा है', 'धनिया कहती है कि वह बहुत झुकता है', 'मुझे उस पर दया आई', 'क्या उसे गाय मिलेगी?']),
    'गोदान, अध्याय 3: होरी को एक गाय की बड़ी इच्छा है। धनिया कहती है कि वह बहुत झुकता है। मुझे उस पर दया आई। क्या उसे गाय मिलेगी?')
  assert.equal(asOneText(['Chapter 3', 'Hori wants a cow', 'His wife says he bows too low']), 'Chapter 3: Hori wants a cow. His wife says he bows too low')
})
test('a sentence that runs over the end of a row stays one sentence', () => {
  assert.equal(asOneText(['Hori wants a cow more than anything', 'else in the world.', 'I felt sorry for him.']), 'Hori wants a cow more than anything else in the world. I felt sorry for him.')
  assert.equal(asOneText(['उसकी पत्नी धनिया को लगता है', 'कि वह ज़मींदार के आगे बहुत', 'झुकता है']), 'उसकी पत्नी धनिया को लगता है कि वह ज़मींदार के आगे बहुत झुकता है')
  assert.equal(asOneText(['He walked to the village and then', 'I thought of my own father']), 'He walked to the village and then I thought of my own father')
})
test('nothing is added to a single row, and empty rows are left out', () => {
  assert.equal(asOneText(['Hori wants a cow']), 'Hori wants a cow')
  assert.equal(asOneText(['', 'one', ' ']), 'one')
  assert.equal(asOneText([]), '')
})
