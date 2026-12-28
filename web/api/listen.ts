// POST /api/listen?book&section&lang, with the recording as the body
// Turns what the reader said into text with Sarvam's Saaras model.
// The audio lives only inside this one call: it is never stored or logged, and neither is the text.
import type { ListenReply } from '../src/engine/api-types.js'
import { getBook } from '../src/books/index.js'
import { readRecording } from '../lib/recording.js'
import { Problem, readLang, serve } from '../lib/request.js'
import { json, sarvamJson } from '../lib/sarvam.js'

const MODEL = 'saaras:v4'

export default serve({
  async POST(request, url) {
    const recording = await readRecording(request)

    const wanted = url.searchParams.get('lang')
    const form = new FormData()
    form.set('file', recording)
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
        input: `${Math.round(recording.size / 1000)} KB of sound`,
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
