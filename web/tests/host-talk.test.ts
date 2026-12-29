// The host's talk, where no browser is needed: which place it is at, whose answer the words are, when it ends,
// and what the server is asked to prepare it from.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CUT_OFF, MOST_NOTES_READ, OPENING, UNHEARD, WIND_DOWN } from '../src/engine/host'
import { getReader, setReader } from '../src/engine/store'
import { change, getTogether, type Arrived } from '../src/engine/together'
import { canHost, forReader, forSample } from '../src/stages/done/host/material'
import { cutInAt, heardFrom, holds, hostBreath, isAnswer, isPause, isQuestion, leftToSay, noRoomFor, placeReached, readerVoice, secondsSince, stageAt, TIMES } from '../src/stages/done/host/talkRules'

const points = [
  { why: 'At the beating, one of you was sad.', ask: 'Would you have wanted his mother to ask Phatik a question there?' },
  { why: 'At the log, one of you noticed Makhan "does not say a word, and he wins all the same".', ask: 'Have you known someone like Makhan, who wins without speaking?' },
  { why: 'जब माखन लुढ़क गया, तब फटिक डरा हुआ था।', ask: 'उस पल फटिक के डर पर आपको क्या महसूस हुआ?' },
]

test('a sentence of the host is found however it is written down', () => {
  assert.ok(holds('Hmm. have you known someone like Makhan who wins, without speaking', points[1].ask))
  assert.ok(holds('at the log one of you noticed makhan “does not say a word and he wins all the same”', points[1].why))
  assert.ok(holds('तो, उस पल फटिक के डर पर आप को क्या महसूस हुआ', points[2].ask))
  assert.ok(!holds('Have you known someone like Phatik?', points[1].ask))
  assert.ok(!holds('anything at all', ''))
})

test('the place goes forward when its sentence or question is said, and never back', () => {
  assert.equal(placeReached('Tell me more.', points, 0), 0)
  assert.equal(placeReached(`I see. ${points[1].why}`, points, 0), 1)
  assert.equal(placeReached(points[2].ask, points, 0), 2)
  assert.equal(placeReached(points[0].ask, points, 2), 2)
})

test('pieces of one answer are joined, and a noise is no answer', () => {
  const answers: string[] = []
  assert.equal(heardFrom(answers, 0, 'Mm.'), null)
  assert.equal(heardFrom(answers, 0, '  '), null)
  assert.equal(heardFrom(answers, 0, 'I think so.'), 'I think so.')
  assert.equal(heardFrom(answers, 0, 'She was tired.'), 'I think so. She was tired.')
  assert.equal(heardFrom(answers, 1, 'He is sly'), 'He is sly')
  assert.equal(heardFrom(answers, 1, 'He is sly, I know one.'), 'He is sly, I know one.') // the same words, grown
  assert.deepEqual(answers, ['I think so. She was tired.', 'He is sly, I know one.'])
  assert.equal(heardFrom(answers, 1, 'He sits there', true), 'He is sly, I know one. He sits there')
  assert.equal(heardFrom(answers, 1, 'and wins'), 'He is sly, I know one. He sits there and wins') // still the same breath
  assert.equal(heardFrom(answers, 1, 'Poor boy', true), 'He is sly, I know one. He sits there and wins. Poor boy')
  assert.equal(heardFrom(['उसे डर लगा'], 0, 'मुझे भी', true), 'उसे डर लगा। मुझे भी')
  // Sarvam sends the whole sentence again, with other commas or another last word
  const grown = ['I was sad. She had 2 sons, and she believed']
  assert.equal(heardFrom(grown, 0, 'She had 2 sons and she believed the one who cried.'), 'I was sad. She had 2 sons and she believed the one who cried.')
  assert.equal(heardFrom(grown, 0, 'She had 2 sons and she believed the one who cries first.'), 'I was sad. She had 2 sons and she believed the one who cries first.')
  for (const noise of ['Hmm, umm.', 'हम्म।', '(coughs)', '[noise] uh', '...']) assert.ok(!isAnswer(noise), noise)
  for (const word of ['No.', 'हाँ', 'Oh, poor boy', 'ஆமாம்']) assert.ok(isAnswer(word), word)
})

test('a reader who cuts in as the host begins is still answering the place before', () => {
  assert.equal(cutInAt(10_000, 11_000, 0), 0)
  assert.equal(cutInAt(10_000, 15_000, 0), null)
})

test('the talk winds down and is cut off by the agreed seconds', () => {
  assert.deepEqual(TIMES, { windDown: WIND_DOWN, cutOff: CUT_OFF, opening: OPENING, unheard: UNHEARD })
  assert.equal(stageAt(WIND_DOWN - 1, TIMES), 'talking')
  assert.equal(stageAt(WIND_DOWN, TIMES), 'winding')
  assert.equal(stageAt(CUT_OFF, TIMES), 'over')
})

test('time is read from the clock that has moved furthest', () => {
  const began = { wall: 1_000_000, mono: 500 }
  assert.equal(secondsSince(began, 1_010_000, 10_500), 10)
  assert.equal(secondsSince(began, 1_130_000, 2_500), 130) // a phone that slept
  assert.equal(secondsSince(began, 900_000, 30_500), 30) // the time of day was set back
})

test('it ends at a pause, and waits longer when the last word was the reader’s', () => {
  assert.ok(isPause(2000, false))
  assert.ok(!isPause(2000, true))
  assert.ok(isPause(5000, true))
})

test('a question near the end leaves time to begin an answer', () => {
  assert.ok(isQuestion('She let him go. What did you feel then?'))
  assert.ok(isQuestion('तुम्हें उस समय कैसा लगा? आराम से सोचो।'))
  assert.ok(!isQuestion('Thank you for reading with me.'))
  assert.ok(!isPause(4000, false, true))
  assert.ok(isPause(5000, false, true))
})

test('near the end a turn that no longer fits stops at a breath, and one that fits is heard out', () => {
  assert.ok(!noRoomFor(WIND_DOWN, CUT_OFF - WIND_DOWN - 6, TIMES))
  assert.ok(noRoomFor(WIND_DOWN, CUT_OFF - WIND_DOWN + 6, TIMES))
  assert.ok(noRoomFor(CUT_OFF - 2, 0, TIMES)) // more may still be on its way
  assert.equal(leftToSay('x'.repeat(140), 4000, 1.5), 6) // most of a turn may still be on its way when its words are here
  assert.equal(leftToSay('', 4000, 1.5), 1.5)
  const breath = hostBreath()
  const hears = (loudness: number[], from: number) => loudness.map((loud, i) => breath(loud, (from + i) * 60)) // 60 ms apart
  assert.ok(!hears(Array(100).fill(0.5), 0).includes(true))
  assert.ok(!hears([0.05, 0.05, 0.5, 0.4], 100).includes(true)) // between two words
  assert.deepEqual(hears([0.1, 0.05, 0.1, 0.1, 0.5], 104), [false, false, false, true, false]) // between two sentences, in a voice with some noise in it
})

test('a voice is heard above the room, a knock and a steady hum are not', () => {
  const hear = (levels: [number, number][]) => {
    const voice = readerVoice()
    let now = 0
    return levels.map(([loud, ms]) => {
      let speaking = false
      for (let t = 0; t < ms; t += 60) speaking = voice(loud, (now += 60))
      return speaking
    })
  }
  assert.deepEqual(hear([[0, 500], [0.7, 120], [0, 500]]), [false, false, false])
  assert.deepEqual(hear([[0.05, 500], [0.6, 900], [0.05, 500], [0.05, 600]]), [false, true, true, false])
  assert.deepEqual(hear([[0.3, 3000]]), [false])
})

test('the server is asked with the notes of this book, newest first, and no friend’s name', () => {
  const before = { reader: getReader(), kept: getTogether() }
  const note = (id: string, day: number, more: Partial<Arrived> = {}): Arrived =>
    ({ id, at: day, day, bookId: 'home-coming', sectionId: 's1', lineId: 'p3.l1', from: `Friend ${id}`, lang: 'en-IN', to: null, words: `Note ${id}`, dye: 'teal', ...more })
  setReader((s) => ({ ...s, thoughts: [], progress: {} }))
  change({ arrived: [note('a', 1), note('b', 2), note('c', 3, { circle: 'sample' }), note('d', 4, { bookId: 'idgah' })], sent: [] })
  assert.ok(!canHost('home-coming')) // two things to go on
  change({ arrived: [...getTogether().arrived, note('e', 5, { lang: 'hi-IN', words: 'नोट', carried: { 'en-IN': 'Note e, carried' } })] })
  assert.ok(canHost('home-coming'))
  assert.ok(!canHost('idgah'))

  const { request, friends } = forReader('home-coming', 'en-IN')
  assert.deepEqual(request.notes, [
    { section: 's1', line: 'p3.l1', lang: 'hi-IN', text: 'नोट', also: 'Note e, carried' },
    { section: 's1', line: 'p3.l1', lang: 'en-IN', text: 'Note b' },
    { section: 's1', line: 'p3.l1', lang: 'en-IN', text: 'Note a' },
  ])
  assert.deepEqual(friends.map((f) => f.name), ['Friend e', 'Friend b', 'Friend a'])
  assert.ok(!JSON.stringify(request).includes('Friend'))
  assert.ok(!('sample' in request))

  change({ arrived: Array.from({ length: MOST_NOTES_READ + 3 }, (_, i) => note(`n${i}`, i)) })
  assert.equal(forReader('home-coming', 'en-IN').request.notes.length, MOST_NOTES_READ)

  setReader(() => before.reader)
  change(before.kept)
})

test('for the sample circle nothing of the reader’s is sent, and its notes come in the reader’s language', () => {
  const { request, friends } = forSample('hi-IN')
  assert.deepEqual(request, { book: 'home-coming', lang: 'hi-IN', said: [], notes: [], sample: true })
  assert.ok(friends.length >= 3)
  assert.ok(friends.every((f) => f.note.lang === 'hi-IN' || f.note.also))
})
