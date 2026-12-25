// POST /api/listen?book&section&lang, with the recording as the body
// Turns what the reader said into text with Sarvam's Saaras model.
// The audio lives only inside this one call: it is never stored or logged, and neither is the text.
import type { ListenReply } from '../src/engine/api-types.js'
import { getBook } from '../src/books/index.js'
import { Problem, readLang, serve } from '../lib/request.js'
import { json, sarvamJson } from '../lib/sarvam.js'

const MODEL = 'saaras:v4'
// The service takes up to 30 seconds, which is at most a few megabytes of sound.
const MAX_BYTES = 4_000_000
const MIN_BYTES = 1_000

// A name Saaras can read, matched to the recording's type. Some browsers label a sound-only recording as video.
const FILE_NAMES: [RegExp, string][] = [
  [/^(audio|video)\/webm$/, 'answer.webm'],
  [/^(audio|video)\/mp4$|^audio\/(x-m4a|aac)$/, 'answer.mp4'],
  [/^audio\/ogg$/, 'answer.ogg'],
  [/^audio\/(mpeg|mp3)$/, 'answer.mp3'],
  [/^audio\/(wav|x-wav|wave)$/, 'answer.wav'],
]

export default serve({
  async POST(request, url) {
    // The type is sent on without its ";codecs=" part.
    const type = (request.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase()
    const fileName = FILE_NAMES.find(([pattern]) => pattern.test(type))?.[1]
    if (!fileName) throw new Problem(400, 'That file is not a recording we can read.')

    const audio = await request.arrayBuffer()
    if (audio.byteLength > MAX_BYTES) throw new Problem(400, 'That recording is too long. Keep it under 30 seconds.')
    if (audio.byteLength < MIN_BYTES) throw new Problem(400, 'That recording was empty. Try again.')

    const wanted = url.searchParams.get('lang')
    const form = new FormData()
    form.set('file', new File([audio], fileName, { type }))
    form.set('model', MODEL)
    form.set('mode', 'transcribe')
    // Without a language, Saaras works out for itself which one it hears.
    form.set('language_code', wanted && wanted !== 'unknown' ? readLang(wanted) : 'unknown')
    // The book's names go along so they come back spelt right. A reader's own book has none.
    const names = getBook(url.searchParams.get('book') ?? '')?.names ?? []
    if (names.length > 0) form.set('keyterms', JSON.stringify(names.slice(0, 50)))

    let { data, ms } = await sarvamJson('/speech-to-text', form)
    let text = textOf(data)
    // Sounds that are not speech can come back as the names we sent. If names are all there is, it listens again without them.
    if (text && names.length > 0 && only(text, [...names, ...YES])) {
      form.delete('keyterms')
      const again = await sarvamJson('/speech-to-text', form)
      ms += again.ms
      const without = textOf(again.data)
      if (!without || (only(without, YES) && !only(text, YES))) text = ''
    }
    if (!text) throw new Problem(400, 'We could not hear any words. Try again, a little closer to the microphone.')
    const language = typeof data.language_code === 'string' && data.language_code ? data.language_code : null

    const reply: ListenReply = {
      text,
      language,
      trace: [{
        product: 'Saaras',
        model: MODEL,
        did: names.length > 0 ? 'Turned your voice into words, knowing the names in this book' : 'Turned your voice into words',
        ms,
        input: `${Math.round(audio.byteLength / 1000)} KB of sound`,
        output: text.slice(0, 300),
      }],
    }
    return json(reply)
  },
})

const textOf = (data: any): string => (typeof data?.transcript === 'string' ? data.transcript.trim() : '')

const wordsOf = (text: string) => text.toLowerCase().split(/[^\p{L}\p{M}]+/u).filter(Boolean)
const YES = ['yes', 'yeah', 'हाँ', 'हां', 'जी'] // what it writes most often when nobody spoke
const only = (text: string, these: string[]) => {
  const known = new Set(these.flatMap(wordsOf))
  return wordsOf(text).every((word) => known.has(word))
}
