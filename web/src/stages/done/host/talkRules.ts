// What a talk decides that needs no browser: which place the host is at, what counts as an answer, and when to stop.
import { CUT_OFF, OPENING, UNHEARD, WIND_DOWN } from '../../../engine/host'
import type { HostPoint } from '../../../engine/api-types'

/** In seconds. Only a test hands in other ones. */
export type Times = { windDown: number; cutOff: number; opening: number; unheard: number }
export const TIMES: Times = { windDown: WIND_DOWN, cutOff: CUT_OFF, opening: OPENING, unheard: UNHEARD }

// ---- which place ----

// Letters and numbers only: stops, quotes and spaces are written differently every time.
const bare = (text: string) => text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '')
const MAY_DIFFER = 0.18 // of the letters of a sentence, between how it was given and how it was written down

/** Whether some stretch of the text is this sentence, give or take a few letters. */
export function holds(text: string, sentence: string): boolean {
  const all = bare(text), part = bare(sentence)
  if (!part) return false
  const most = Math.floor(part.length * MAY_DIFFER)
  // For each length of the sentence's start: how many letters must change for it to end right here in the text.
  const cost = Array.from({ length: part.length + 1 }, (_, i) => i)
  for (const letter of all) {
    let before = 0 // a match may begin anywhere
    for (let i = 1; i <= part.length; i++) {
      const was = cost[i]
      cost[i] = Math.min(before + (part[i - 1] === letter ? 0 : 1), was + 1, cost[i - 1] + 1)
      before = was
    }
    if (cost[part.length] <= most) return true
  }
  return false
}

/** The furthest place whose first sentence or question the host has said. It never goes back. */
export function placeReached(said: string, points: Pick<HostPoint, 'why' | 'ask'>[], from: number): number {
  for (let i = points.length - 1; i > from; i--) if (holds(said, points[i].ask) || holds(said, points[i].why)) return i
  return from
}

// ---- whose words ----

// Words may come sentence by sentence, or each time with everything so far.
export const joined = (soFar: string, more: string) => (!soFar || more.startsWith(soFar) ? more : `${soFar} ${more}`)

// Sounds people make while they think, and what a noise is written down as. None of them is an answer.
const NOISES = new Set(['m', 'mm', 'mmm', 'hm', 'hmm', 'hmmm', 'mhm', 'uh', 'uhh', 'uhm', 'um', 'umm', 'ah', 'eh', 'er', 'huh', 'oh', 'हूँ', 'हूं', 'हुं', 'हम्म', 'उम्म', 'उम', 'अं', 'अँ', 'आं', 'ऊँ', 'ம்', 'ம்ம்', 'হুম', 'উম'])
export const isAnswer = (words: string) =>
  words.replace(/[([<][^)\]>]*[)\]>]/g, ' ').toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).some((w) => w && !NOISES.has(w))

// A reader who cuts in before the host can have reached its next question is still on the last one.
const CUT_IN_EARLY = 3000 // ms from the host's first word
/** The place they are still answering, if they cut in this early. */
export const cutInAt = (hostBegan: number, now: number, placeBefore: number) => (now - hostBegan < CUT_IN_EARLY ? placeBefore : null)

// What is written down does not always end with a stop. With the host's words in between, the next ones are a new sentence.
const ended = (words: string) => (!words || /[.!?।॥…]["'”’)]*$/.test(words) ? words : words + (/[\u0900-\u0a7f\u0b00-\u0b7f]$/.test(words) ? '।' : '.'))

/** Adds what was heard to the answer at a place and gives that answer, or nothing for a noise. anew: the host has spoken since. */
export function heardFrom(answers: string[], place: number, content: string, anew = false): string | null {
  if (!isAnswer(content)) return null
  const more = content.trim()
  const kept = answers[place] ?? '', before = notYetIn(kept, more)
  return (answers[place] = joined(anew && before === kept && !more.startsWith(before) ? ended(before) : before, more))
}

// Sarvam sends a sentence again as it grows, and may have changed its commas or its last word by then. What it says again
// is taken out of what was kept, so that nobody finds their own words twice.
function notYetIn(before: string, more: string) {
  const old = before.split(/\s+/).filter(Boolean), grown = more.split(/\s+/).map(bare)
  for (let from = 0; from < old.length; from++) {
    const tail = old.slice(from).map(bare)
    if (from > 0 && tail.length < 3) break // two words in common are only two words in common
    const same = tail.findIndex((word, i) => word !== grown[i])
    if (same < 0 || (same >= 3 && same === tail.length - 1)) return old.slice(0, from).join(' ')
  }
  return before
}

// ---- when to stop ----

/** What the clock says of a talk that has run this long. */
export const stageAt = (seconds: number, times: Times) => (seconds >= times.cutOff ? 'over' : seconds >= times.windDown ? 'winding' : 'talking')

// Near the end a turn of the host's that no longer fits is not cut off in the middle of a sentence. It ends at a breath.
const FOR_AN_ANSWER = 5 // seconds. A question that leaves the reader less than this need not be asked
const LETTERS_A_SECOND = 14 // of an unhurried voice, in any of the languages
/** Seconds the host still needs for this turn, by the words it is going to say and by the sound of it that is here. */
export const leftToSay = (words: string, spokenFor: number, sound: number) => Math.max(sound, words.length / LETTERS_A_SECOND - spokenFor / 1000)
/** seconds: how long the talk has run. toSay: how many more the host needs. */
export const noRoomFor = (seconds: number, toSay: number, times: Times) => seconds + toSay > times.cutOff - FOR_AN_ANSWER

const VOICE = 0.1 // of 1: louder than this is speech
const HUSH = 0.45 // of how loud it has been speaking. Some voices are never quite silent between two sentences
const BREATH = 150 // ms: longer than the gap between two words, shorter than the one between two sentences
/** Fed the host's loudness many times a second, says whether it is taking a breath. */
export function hostBreath() {
  let usual = VOICE // how loud it has been of late
  let quietSince: number | null = null
  return (loud: number, now: number) => {
    if (loud > VOICE) usual += (loud - usual) * 0.05
    if (loud > usual * HUSH) quietSince = null
    else quietSince ??= now
    return quietSince !== null && now - quietSince >= BREATH
  }
}

const PAUSE = 1500 // ms with nobody speaking
const PAUSE_AFTER_READER = 4000 // longer when the last word was the reader's, so that the host can answer it
/** asked: the host's last words were a question, so the quiet is the reader's time to begin an answer. */
export const isPause = (quietFor: number, readerSpokeLast: boolean, asked = false) => quietFor >= (readerSpokeLast ? PAUSE_AFTER_READER : asked ? FOR_AN_ANSWER * 1000 : PAUSE)
export const isQuestion = (words: string) => /[?？]/.test(words)

export type Began = { wall: number; mono: number }
export const begunNow = (): Began => ({ wall: Date.now(), mono: performance.now() })
// Both clocks are read: one of them stands still on some phones while they sleep, the other moves when the time is set.
export const secondsSince = (began: Began, wall = Date.now(), mono = performance.now()) => Math.max(wall - began.wall, mono - began.mono) / 1000

// ---- whether the reader is speaking ----

// The same measure the app uses on a recording (audio/recorder.ts): a voice stands out from the noise of the room.
const QUIETEST = 0.16 // the quietest loudness that counts as speaking
const ABOVE_ROOM = 0.13 // and how far it must stand out from the room
const LOUDEST_ROOM = 0.45
const SURE_AFTER = 150 // ms: a dropped spoon is shorter than this, a word is not
const OVER_AFTER = 800 // ms of quiet that end it

/** Fed the loudness many times a second, says whether the reader is speaking. */
export function readerVoice() {
  let room = LOUDEST_ROOM // drops at once to any quiet moment, creeps up slowly
  let loudSince: number | null = null
  let lastLoud = -Infinity
  let speaking = false
  return (loud: number, now: number) => {
    room = Math.min(LOUDEST_ROOM, loud < room ? loud : room + 0.001)
    if (loud > Math.max(QUIETEST, Math.min(room, LOUDEST_ROOM - ABOVE_ROOM) + ABOVE_ROOM)) {
      loudSince ??= now
      lastLoud = now
      if (now - loudSince >= SURE_AFTER) speaking = true
    } else {
      loudSince = null
      if (now - lastLoud >= OVER_AFTER) speaking = false
    }
    return speaking
  }
}
