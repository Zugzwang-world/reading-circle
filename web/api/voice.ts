// A note heard in its writer's own voice. All four are POST:
//   /api/voice?do=make&book&lang  (WAV as the body)   copies the writer's voice from what they recorded
//   /api/voice?do=seal { copy, note }                 the mark that lets the note's link be heard in that voice
//   /api/voice?do=say  { seal, note, text, lang, proof? }  says the note in that voice
//   /api/voice?do=back { copies }                     takes copies back
// A copied voice says only the words its writer approved, or our own translation of them that passed the check.
// No sound and no words are stored or logged here.
import type { NoteSaid, TraceStep, VoiceBackReply, VoiceMakeReply, VoiceSealReply } from '../src/engine/api-types.js'
import { getBook } from '../src/books/index.js'
import { MOST_WORDS, plainWords } from '../src/engine/note-words.js'
import { addVoice, mayMakeVoice } from '../lib/limits.js'
import { onlyWith } from '../lib/parts.js'
import { readRecording } from '../lib/recording.js'
import { Problem, findSection, readJson, readLang, readText, serve } from '../lib/request.js'
import { json } from '../lib/sarvam.js'
import { carried, mine, openSeal, same, seal } from '../lib/seal.js'
import { cut, traceHeader } from '../lib/trace.js'
import { DAYS_KEPT, deleteVoice, makeVoice, speakAs } from '../lib/voices.js'

const MODEL = 'voice cloning (beta)'
const MOST_SAID = 4000 // letters: a note in another language can be much longer than the note
const MOST_BACK = 20 // copies in one go
const NOT_THESE = 'This voice can only say the words of its own note.'

// Days are counted as a note's day is, by the calendar in India.
const today = () => Math.floor((Date.now() + 5.5 * 60 * 60 * 1000) / 86_400_000)
const gone = () => json({ error: 'This voice is not there any more. It was taken back, or its days are over.', gone: true }, 410)

// Only a book on our shelf has lines to tie a note to, and nobody's voice is copied around a children's book.
function bookForVoice(id: unknown) {
  const book = getBook(String(id ?? ''))
  if (!book) throw new Problem(403, 'A note can be said in your own voice only in a book on this shelf.')
  if (book.kind === 'children') throw new Problem(403, 'We do not copy a voice for a children’s book.')
  return book
}

// The note written as the one who opens its link will have it, so that both sides sign and check the same words.
function readNote(value: unknown): NoteSaid {
  const note = (value ?? {}) as Record<string, unknown>
  const { book, section } = findSection(bookForVoice(note.book).id, note.section)
  const line = section.paragraphs.flatMap((p) => p.lines).find((l) => l.id === note.line)?.id
  if (!line) throw new Problem(404, 'That line is not in this section.')
  const words = plainWords(typeof note.words === 'string' ? note.words : '')
  if (!words || [...words].length > MOST_WORDS) throw new Problem(400, `A note must be 1 to ${MOST_WORDS} letters.`)
  return { book: book.id, section: section.id, line, lang: readLang(note.lang), words }
}

// A copy as the writer's phone holds it. ours: the server did make it for whoever holds this.
function readCopy(value: unknown) {
  const copy = (value ?? {}) as Record<string, unknown>
  const voice = typeof copy.voice === 'string' ? copy.voice : ''
  const until = Number.isInteger(copy.until) ? (copy.until as number) : 0
  return { voice, until, ours: voice !== '' && same(copy.mine, mine(voice, until)) }
}

type Act = (request: Request, url: URL) => Promise<Response>

const make: Act = async (request, url) => {
  bookForVoice(url.searchParams.get('book'))
  const lang = readLang(url.searchParams.get('lang'))
  const recording = await readRecording(request)
  if (!recording.type.includes('wav')) throw new Problem(400, 'That file is not a recording we can read.')

  if (!(await mayMakeVoice())) throw new Problem(429, 'Enough voices were copied here for today. Your note can still go as words.')
  const made = await makeVoice(recording, lang)
  const step: TraceStep = { product: 'Sarvam Content Studio', model: MODEL, did: 'Made a copy of your voice from your recording', endpoint: '/voices/create', ms: made.ms, input: `${Math.round(recording.size / 1000)} KB of sound` }
  if ('problem' in made) {
    const rejected = made.problem === 'short' ? 'No copy was made: there was too little speech in the recording' : 'No copy was made: the recording was not clear enough'
    return json({ problem: made.problem, trace: [{ ...step, rejected }] } satisfies VoiceMakeReply)
  }
  await addVoice()
  const until = today() + DAYS_KEPT
  return json({ copy: { voice: made.voice, until, mine: mine(made.voice, until) }, trace: [step] } satisfies VoiceMakeReply)
}

const sealNote: Act = async (request) => {
  const body = await readJson(request)
  const note = readNote(body.note)
  const copy = readCopy(body.copy)
  if (!copy.ours) throw new Problem(403, 'This phone cannot use that voice.')
  if (today() > copy.until) return gone()
  return json({ seal: seal(copy.voice, copy.until, note) } satisfies VoiceSealReply)
}

const say: Act = async (request) => {
  const body = await readJson(request)
  const note = readNote(body.note)
  const text = readText(body.text, 'text', MOST_SAID)
  const lang = readLang(body.lang)
  const opened = openSeal(body.seal, note)
  if (!opened) throw new Problem(403, NOT_THESE)
  if (today() > opened.until) return gone()
  const theirOwn = lang === note.lang && text === note.words
  if (!theirOwn && !same(body.proof, carried(note.words, note.lang, lang, text))) throw new Problem(403, NOT_THESE)

  const spoken = await speakAs(opened.voice, text, lang)
  if (spoken === 'gone') return gone()
  const step: TraceStep = { product: 'Sarvam Content Studio', model: MODEL, did: 'Said the note in a copy of its writer’s voice', ms: spoken.ms, input: cut(text), output: `${Math.round(spoken.audio.length / 1000)} KB of sound` }
  return new Response(new Uint8Array(spoken.audio), { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store', ...traceHeader([step]) } })
}

// What is not this phone's to take back, or did not go, is said to be still there.
const back: Act = async (request) => {
  const body = await readJson(request)
  const copies = Array.isArray(body.copies) ? body.copies.map(readCopy) : []
  const left: string[] = []
  for (const [nth, copy] of copies.entries()) {
    if (nth >= MOST_BACK || !copy.ours || !(await deleteVoice(copy.voice))) left.push(copy.voice)
  }
  return json({ left } satisfies VoiceBackReply)
}

const acts = new Map<string, Act>([['make', make], ['seal', sealNote], ['say', say], ['back', back]])

export default serve({
  async POST(request, url) {
    onlyWith('voice')
    const act = acts.get(url.searchParams.get('do') ?? '')
    if (!act) throw new Problem(404, 'There is nothing by that name here.')
    return act(request, url)
  },
})
