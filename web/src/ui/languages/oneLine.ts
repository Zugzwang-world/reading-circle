// One line of a book, carried into ten languages by Sarvam Translate, spoken in all eleven by Bulbul, and heard back by
// Saaras. Made once, on one day, and kept with the app (src/kept/voices), so it plays also when Sarvam cannot answer.
import kept from '../../kept/voices/line.json'
import type { TraceStep } from '../../engine/api-types'
import { languages } from '../../engine/languages'
import type { LangCode } from '../../engine/types'

const sounds = import.meta.glob<string>('../../kept/voices/*.mp3', { query: '?url', import: 'default', eager: true })

export const { made, book, section, line } = kept
export const says = kept.says as Record<LangCode, { text: string; heard: string; voice: string }>
export const soundOf = (lang: LangCode) => sounds[`../../kept/voices/${lang}.mp3`]
/** Two languages have no voice of their own in Bulbul yet, and a neighbour's reads them. A voice carries its language in its name. */
export const voiceFrom = (lang: LangCode) => languages.find((l) => says[lang].voice.includes(`_${l.code.slice(0, 2)}_`))!

const all = (part: 'text' | 'heard') => languages.map((l) => says[l.code][part]).join(' ')
const then = { ms: 0, cached: true, made }
export const steps: TraceStep[] = [
  { product: 'Sarvam Translate', model: 'sarvam-translate:v1', did: 'Carried one line into ten languages', input: says['en-IN'].text, output: all('text').slice(says['en-IN'].text.length + 1), ...then },
  { product: 'Bulbul', model: 'bulbul:v4-flash', did: 'Said the line in eleven languages', input: all('text'), output: 'Eleven recordings', ...then },
  { product: 'Saaras', model: 'saaras:v4', did: 'Listened to each recording and wrote down what it heard', output: all('heard'), ...then },
]
