// Sarvam's Dictate writes down what a person meant to say: without the ums, the repeats and what they took back,
// and with the names of the book spelt as the book spells them.
import type { TidyReply } from '../src/engine/api-types.js'
import { languages } from '../src/engine/languages.js'
import type { LangCode } from '../src/engine/types.js'
import { sarvamJson } from './sarvam.js'
import { cut } from './trace.js'

const PATH = '/v2/dictate'

// Dictate writes Odia as or-IN. The app, and Sarvam's voices and translation, write it od-IN.
export const fromDictate = (code: unknown): LangCode | null => languages.find((l) => l.code === (code === 'or-IN' ? 'od-IN' : code))?.code ?? null

// Tidying only takes words out and mends names. A clean text with nothing of what was heard, or with a third more
// than was heard, says something of its own.
const letters = (text: string) => text.replace(/[^\p{L}\p{M}\p{N}]/gu, '').length
export const saysMore = (clean: string, heard: string) => (letters(heard) > 0 && letters(clean) === 0) || letters(clean) > (letters(heard) * 4) / 3

export async function tidy(recording: File, names: string[]): Promise<TidyReply> {
  const form = new FormData()
  form.set('file', recording)
  form.set('language_code', 'auto')
  form.set('mode', 'codemix')
  form.set('style', JSON.stringify({ preset: 'clean' }))
  // A part sent empty is refused, so a book with no names sends none.
  if (names.length > 0) form.set('vocabulary', JSON.stringify(names.map((word) => ({ word }))))
  const { data, ms } = await sarvamJson(PATH, form)

  const heard = String(data?.transcript ?? '').trim()
  const clean = String(data?.text ?? '').trim()
  const degraded = String(data?.degraded ?? '')
  if (!heard && degraded.startsWith('asr_')) throw new Error(`Dictate could not hear the recording: ${degraded}`)
  const rejected = degraded ? 'The words could not be tidied this time, so they are shown as they were heard'
    : saysMore(clean, heard) ? 'The tidied words were not the words that were heard, so they are shown as they were heard' : undefined
  const text = rejected ? heard : clean

  return {
    text,
    heard,
    lang: fromDictate(data?.language_code),
    tidied: !rejected && text !== '',
    trace: [{ product: 'Sarvam Dictate', model: String(data?.model ?? 'dictate'), did: 'Wrote down what you meant to say', ms, input: cut(heard), output: cut(text), ...(rejected && { rejected }) }],
  }
}
