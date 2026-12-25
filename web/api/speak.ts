// GET  /api/speak?book&section&line&lang  reads one line of a book aloud
// POST /api/speak { text, lang }          speaks a reader's or a critic's own words
// Sarvam's Bulbul does the speaking. The steps travel in the x-trace header, because the body is sound.
import { books } from '../src/books/index.js'
import type { TraceStep } from '../src/engine/api-types.js'
import type { LangCode } from '../src/engine/types.js'
import { Problem, findSection, readJson, readLang, readText, serve } from '../lib/request.js'
import { translateSection } from '../lib/pages.js'
import { CACHE_FOR_A_DAY, sarvamJson } from '../lib/sarvam.js'
import { cut, remember, traceHeader } from '../lib/trace.js'

const MODEL = 'bulbul:v4-flash'
const MOST_CHARACTERS = 400

// One storyteller for each language, picked from Bulbul's live list of voices on 25 Dec 2026.
// Malayalam and Odia have no voice of their own yet, so a neighbouring language's voice reads them.
const VOICES: Record<LangCode, string> = {
  'en-IN': 'shubh_en_narration_gentle',
  'hi-IN': 'roopa_hi_narration',
  'bn-IN': 'roopa_bn_conversational',
  'ta-IN': 'gokul_ta_narration',
  'te-IN': 'lavanya_te_narration',
  'mr-IN': 'mrunal_mr_narration',
  'gu-IN': 'pooja_gu_conversational',
  'kn-IN': 'suchitra_kn_narration',
  'ml-IN': 'meenakshi_ta_narration',
  'pa-IN': 'harpreet_pa_narration',
  'od-IN': 'roopa_bn_conversational',
}

type Spoken = { audio: ArrayBuffer; trace: TraceStep[] }

async function speak(text: string, lang: LangCode, did: string): Promise<Spoken> {
  if (isOriginalVerse(text)) throw new Problem(400, 'The original verse is there to be read. We do not speak it.')
  const { data, ms } = await sarvamJson('/text-to-speech', {
    model: MODEL,
    text,
    language_code: lang,
    speaker: VOICES[lang],
    pace: 0.95, // a little under the voice's own speed, so a listener can follow the page
    enable_preprocessing: true, // numbers and dates are read as words
    output_audio_codec: 'mp3',
  })
  if (typeof data?.audios?.[0] !== 'string' || !data.audios[0]) throw new Error('Bulbul sent back no sound')
  const bytes = Buffer.from(data.audios[0], 'base64')
  const audio = new Uint8Array(bytes).buffer
  const step: TraceStep = { product: 'Bulbul', model: MODEL, did, ms, input: cut(text), output: `${Math.round(bytes.length / 1000)} KB of sound, voice ${VOICES[lang]}` }
  return { audio, trace: [step] }
}

// A wrongly spoken verse would offend, so an original verse, Sanskrit above all, is only ever shown.
// Both whole lines and pieces of a line are caught; a word or two is not enough to tell.
const FEW_LETTERS = 10
function isOriginalVerse(text: string): boolean {
  const letters = (s: string) => s.replace(/[^\p{L}\p{M}]/gu, '').toLowerCase()
  const spoken = letters(text)
  const verses = books.flatMap((b) => b.sections.flatMap((s) => s.moment?.verse?.original ?? [])).map(letters)
  return verses.some((v) => v !== '' && (spoken.includes(v) || (spoken.length > FEW_LETTERS && v.includes(spoken))))
}

const reply = ({ audio, trace }: Spoken, headers: Record<string, string>) =>
  new Response(audio, { headers: { 'Content-Type': 'audio/mpeg', ...headers, ...traceHeader(trace) } })

export default serve({
  async GET(_request, url) {
    const { book, section } = findSection(url.searchParams.get('book'), url.searchParams.get('section'))
    const lang = readLang(url.searchParams.get('lang') ?? book.language)
    const lineId = url.searchParams.get('line') ?? ''
    if (!section.paragraphs.some((p) => p.lines.some((l) => l.id === lineId))) throw new Problem(404, 'That line is not in this section.')

    const spoken = await remember(`speak/${book.id}/${section.id}/${lineId}/${lang}`, async () => {
      const { lines, trace } = await translateSection(book, section, lang, lineId)
      const said = await speak(lines[lineId], lang, 'Read this line aloud')
      return { audio: said.audio, trace: [...trace, ...said.trace] }
    })
    return reply(spoken, CACHE_FOR_A_DAY)
  },

  // Someone's own words are spoken once and not kept.
  async POST(request) {
    const body = await readJson(request)
    const text = readText(body.text, 'text', MOST_CHARACTERS)
    return reply(await speak(text, readLang(body.lang), 'Spoke these words'), { 'Cache-Control': 'no-store' })
  },
})
