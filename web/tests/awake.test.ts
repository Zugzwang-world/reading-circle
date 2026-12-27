// Knowing whether Sarvam can answer: a reply that says it cannot is believed at once, and it is asked again later, not at once.
import assert from 'node:assert/strict'
import { mock, test } from 'node:test'
import { isOut, noteOut } from '../src/engine/awake'

const MINUTE = 60_000

test('Sarvam comes back by itself, and one that keeps going again is believed less often', async () => {
  const real = globalThis.fetch
  let awake = true, asked = 0
  globalThis.fetch = (async () => { asked++; return Response.json({ awake }) }) as typeof fetch
  mock.timers.enable({ apis: ['setTimeout'] })
  const wait = async (minutes: number) => { mock.timers.tick(minutes * MINUTE); for (let i = 0; i < 10; i++) await Promise.resolve() }
  try {
    assert.equal(isOut(), false)
    noteOut()
    assert.equal(isOut(), true)
    await wait(4)
    assert.equal(asked, 0)
    await wait(1)
    assert.equal(isOut(), false)

    noteOut() // it said it was there, and was not
    await wait(5)
    assert.equal(isOut(), true)
    await wait(5)
    assert.equal(isOut(), false)

    awake = false
    noteOut()
    await wait(20)
    assert.equal(isOut(), true)
    awake = true
    await wait(5) // the server itself said "out", so it is asked again after the usual five
    assert.equal(isOut(), false)
  } finally {
    mock.timers.reset()
    globalThis.fetch = real
  }
})
