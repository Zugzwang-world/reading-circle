// Everything the app asks of Sarvam's voice cloning (beta, part of Content Studio): making a copy of a voice,
// saying words with it, and taking it back. One account holds a fixed number of copies, ours and any others made
// with the same key. Ours are told apart by their names, and no other is ever touched.
import { randomInt } from 'node:crypto'
import type { LangCode } from '../src/engine/types.js'
import { Problem } from './request.js'
import { SarvamError, refusal, sarvamFetch, sarvamJson } from './sarvam.js'

export const DAYS_KEPT = 13 // after the day a copy was made. With one clean-up a day, none grows older than 14 days
const OURS = 'reading-circle '
const NEARLY_FULL = 48 // of the 50 places. From here our oldest copies make room
const MOST_LETTERS = 1000 // of text in one call
const MAKING_MAY_TAKE = 60_000 // ms
const ABOUT_LENGTH = ['duration', 'vocal_duration', 'speech_ratio', 'leading_silence', 'trailing_silence']

// Sarvam answers 403 when every place is taken. A 403 elsewhere means it cannot answer at all, and this does not.
const isFull = (err: unknown) => err instanceof SarvamError && err.code === 'TIER_LIMIT_REACHED'
const plain = (err: unknown) => (isFull(err) ? new Problem(429, 'There is no room for another voice just now. Your note can still go as words.') : err)
const log = (err: unknown) => console.error(err instanceof Error ? err.message : err)

// Listing and deleting cost nothing, so they work also when the day's budget is used up.
async function free(method: 'GET' | 'DELETE', path: string): Promise<Response> {
  const res = await sarvamFetch(path, { method, free: true })
  if (!res.ok) throw plain(await refusal(path, res))
  return res
}

type Voice = { id: string; name: string; made: number }
async function listVoices(): Promise<Voice[]> {
  const { data } = await (await free('GET', '/voices?limit=200')).json()
  return data.voices
    .filter((v: any) => v.status !== 'deleted')
    .map((v: any) => ({ id: String(v.id), name: String(v.name), made: Date.parse(v.created_at) }))
}
const oursOldestFirst = (voices: Voice[]) => voices.filter((v) => v.name.startsWith(OURS)).sort((a, b) => a.made - b.made)

/** Takes one copy back. True when it is gone, also when it was gone already. */
export async function deleteVoice(id: string): Promise<boolean> {
  try {
    await free('DELETE', `/voices/delete/${encodeURIComponent(id)}`)
    return true
  } catch (err) {
    if (err instanceof SarvamError && err.status === 404) return true
    log(err)
    return false
  }
}

/** Deletes our copies whose days are over, and our oldest while the places are nearly all taken. Says how many. */
export async function cleanUp(): Promise<number> {
  const voices = await listVoices()
  let taken = voices.length, deleted = 0
  for (const voice of oursOldestFirst(voices)) {
    const over = Date.now() - voice.made > DAYS_KEPT * 24 * 60 * 60 * 1000
    if ((over || taken >= NEARLY_FULL) && (await deleteVoice(voice.id))) { deleted++; taken-- }
  }
  return deleted
}

type Made = ({ voice: string } | { problem: 'short' | 'unclear' }) & { ms: number }
async function create(sound: Blob, lang: LangCode): Promise<Made> {
  const form = new FormData()
  form.set('file', new File([sound], 'note.wav', { type: 'audio/wav' }))
  // Letters drawn by chance: a voice's name never says whose it is or which book it was made for.
  form.set('name', OURS + Array.from({ length: 8 }, () => String.fromCharCode(97 + randomInt(26))).join(''))
  form.set('language', lang)
  const started = Date.now()
  try {
    const { data, ms } = await sarvamJson('/voices/create', form, MAKING_MAY_TAKE)
    if (!data?.data?.voice_id) throw new Error('Sarvam made a voice and did not say which')
    return { voice: String(data.data.voice_id), ms }
  } catch (err) {
    // A recording that did not pass Sarvam's checks: too little speech in it, or else not clear enough.
    if (!(err instanceof SarvamError && err.status === 422 && err.code === 'VALIDATION_FAILED')) throw err
    return { problem: err.failed?.some((check) => ABOUT_LENGTH.includes(check)) ? 'short' : 'unclear', ms: Date.now() - started }
  }
}

export async function makeVoice(sound: Blob, lang: LangCode): Promise<Made> {
  await cleanUp().catch(log) // room is made first; a list that cannot be read must not stop the making
  try {
    return await create(sound, lang)
  } catch (err) {
    // Every place was taken after all: our oldest goes, and it is tried once more.
    const oldest = isFull(err) ? oursOldestFirst(await listVoices())[0] : undefined
    if (!oldest || !(await deleteVoice(oldest.id))) throw plain(err)
    return await create(sound, lang).catch((again) => { throw plain(again) })
  }
}

// One call takes only so much text. A longer one is cut where its sentences end.
export function inParts(text: string): string[] {
  const parts = ['']
  const add = (piece: string) => {
    const last = parts.length - 1
    const joined = parts[last] ? `${parts[last]} ${piece}` : piece
    if (joined.length <= MOST_LETTERS) parts[last] = joined
    else parts.push(piece)
  }
  for (const sentence of text.split(/(?<=[.!?।॥…]["'”’)]?)\s+/)) {
    if (sentence.length <= MOST_LETTERS) add(sentence)
    else for (const word of sentence.split(/\s+/)) for (let at = 0; at < word.length; at += MOST_LETTERS) add(word.slice(at, at + MOST_LETTERS))
  }
  return parts.filter(Boolean)
}

/** The text in the copied voice, as mp3. 'gone' when that copy is not there any more. */
export async function speakAs(voice: string, text: string, lang: LangCode): Promise<{ audio: Buffer; ms: number } | 'gone'> {
  const sounds: Buffer[] = []
  let ms = 0
  try {
    for (const part of inParts(text)) {
      const form = new FormData()
      form.set('voice_id', voice)
      form.set('text', part)
      form.set('language_code', lang)
      form.set('output_audio_codec', 'mp3')
      const reply = await sarvamJson('/voices/clone', form)
      const sound = reply.data?.audio_b64 ?? reply.data?.audio
      if (!sound) throw new Error('Sarvam sent back no sound')
      sounds.push(Buffer.from(sound, 'base64'))
      ms += reply.ms
    }
  } catch (err) {
    // Sarvam's pages do not say how it answers for a voice that is not there, so after a 400 its own list decides.
    const gone = err instanceof SarvamError && (err.status === 404 || (err.status === 400 && !(await listVoices()).some((v) => v.id === voice)))
    if (gone) return 'gone'
    throw plain(err)
  }
  return { audio: Buffer.concat(sounds), ms }
}
