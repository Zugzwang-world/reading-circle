// There is no database. What the server must trust later, it signs, and it travels with the reader: in the note's link
// or on the writer's phone. The signing key comes from the Sarvam key, so there is no other secret to keep.
import { createHmac, timingSafeEqual } from 'node:crypto'
import type { NoteSaid } from '../src/engine/api-types.js'
import type { LangCode } from '../src/engine/types.js'
import { MARK_BYTES, packSeal, readSeal } from '../src/engine/voice-seal.js'
import { MissingKeyError } from './sarvam.js'

function key(): Buffer {
  const secret = process.env.SARVAM_API_KEY
  if (!secret) throw new MissingKeyError('The server has no Sarvam key yet')
  return createHmac('sha256', secret).update('reading-circle: a note in the writer’s voice').digest()
}
// Each kind of thing is signed under its own label, so that one can never pass for another.
// The label and the fields are written as a list, so that two different lists never read the same.
const mark = (label: 'mine' | 'seal' | 'carried' | 'host', ...fields: (string | number)[]) =>
  createHmac('sha256', key()).update(JSON.stringify([label, ...fields])).digest().subarray(0, MARK_BYTES)

/** This phone may use and delete this copy of a voice. */
export const mine = (voice: string, until: number) => mark('mine', voice, until).toString('base64url')

/** This copy may say this note, up to this day. The note is written the way the one who opens the link will have it. */
export const seal = (voice: string, until: number, note: NoteSaid) =>
  packSeal(voice, until, mark('seal', voice, until, note.book, note.section, note.line, note.lang, note.words))

/** This text is a checked translation of those words. */
export const carried = (words: string, from: LangCode, to: LangCode, text: string) => mark('carried', words, from, to, text).toString('base64url')

export function same(given: unknown, ours: string): boolean {
  if (typeof given !== 'string') return false
  const a = Buffer.from(given), b = Buffer.from(ours)
  return a.length === b.length && timingSafeEqual(a, b)
}

/** The voice and last day of a seal that was made for exactly this note, or null. */
export function openSeal(given: unknown, note: NoteSaid): { voice: string; until: number } | null {
  const read = readSeal(given)
  return read && same(given, seal(read.voice, read.until, note)) ? read : null
}

// The server prepared a talk, and it may be opened for a while. What is said in the talk goes from the page to Sarvam
// directly, so this says nothing about the words. It keeps people who never asked for a talk away from the purse.
const PASS_MINUTES = 60
export function hostPass(now = Date.now()): string {
  const until = Math.floor(now / 60_000) + PASS_MINUTES
  return `${until}.${mark('host', until).toString('base64url')}`
}
export function isHostPass(given: unknown, now = Date.now()): boolean {
  const until = Number(/^(\d{1,12})\./.exec(String(given ?? ''))?.[1])
  const minutes = until - Math.floor(now / 60_000)
  return minutes > 0 && minutes <= PASS_MINUTES && same(given, `${until}.${mark('host', until).toString('base64url')}`)
}
