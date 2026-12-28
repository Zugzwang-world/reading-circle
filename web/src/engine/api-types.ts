// What the browser sends to /api and what comes back. Server functions and screens both import this file.
import type { HostTell, Whose } from './host.js'
import type { LangCode, MarkResult } from './types.js'

// One step Sarvam did. Every reply carries its steps, so the app can show a reader exactly what happened.
export type TraceStep = {
  // 'This app' is a step no model did, such as using a question that was written ahead of time.
  product: 'Sarvam 105B' | 'Sarvam Prism' | 'Saaras' | 'Bulbul' | 'Mayura' | 'Sarvam Translate' | 'EmbeddingGemma' | 'Sarvam Vision' | 'Sarvam Dictate' | 'Sarvam Content Studio' | 'Sarvam Voice Agents' | 'Sarvam Cowork' | 'This app'
  model: string
  did: string // plain words: "Compared your answer with line 17"
  endpoint?: string // when it is not the product's usual one
  ms: number // measured, or 0 when the reply came from our cache
  cached?: boolean
  made?: string // the day it was made, such as 2026-12-25, when the reply is one we keep with the app
  input?: string // short, cut to 300 characters
  output?: string
  rejected?: string // what a check threw away, and why
  numbers?: Record<string, number> // probabilities, token counts: real values only
}
export type Traced = { trace: TraceStep[] }

// GET /api/question?book&section&lang
// lang is there only when the question could not be put into the reader's language, and says which one it is in.
export type QuestionReply = Traced & { question: string; expected: string; lineIds: string[]; lang?: LangCode }
// POST /api/mark
export type MarkRequest = { book: string; section: string; question: string; expected: string; lineIds: string[]; answer: string }
// borneOut: not sure it is the whole answer, but the page does say what the reader said
export type MarkReply = Traced & { result: MarkResult; probabilities: Record<string, number>; borneOut?: boolean }
// POST /api/listen?book&section&lang  (audio bytes as the body)
export type ListenReply = Traced & { text: string; language: string | null }
// GET /api/live?book&section&lang, as a WebSocket: the reader's words while they are still speaking.
// Up go binary frames of 16 kHz mono 16-bit sound, then {"event":"end"}. These come down.
export type LiveEvent =
  | { event: 'session.begin'; model: string; names: boolean } // names: the book's names went along
  | { event: 'vad.speech_start' | 'vad.speech_end'; utterance_idx: number }
  | { event: 'transcript.partial' | 'transcript.final'; utterance_idx: number; text: string }
  | { event: 'session.end' | 'error' }
// GET /api/speak?book&section&line&lang  -> audio/mpeg, trace in the x-trace header (encodeURIComponent JSON)
// POST /api/speak { text, lang }         -> the same, text up to 400 characters
export type SpeakRequest = { text: string; lang: LangCode }
// GET /api/translate?book&section&lang
export type TranslateReply = Traced & { lines: Record<string, string>; unsure?: string[] } // unsure: lines that Prism still doubts
// POST /api/carry: a reader's or a critic's words into another language
export type CarryRequest = { text: string; from: LangCode; to: LangCode; closely?: boolean } // closely: translated three times and checked
// unsure: no translation passed the check. proof: the server's word that this text is a checked translation of those words,
// so that it may be said in the writer's own voice later on. Only with closely, and only for one that passed.
export type CarryReply = Traced & { text: string; unsure?: boolean; proof?: string }

// ---- a note said aloud: clean words, and the writer's own voice ----
// POST /api/tidy?book&lang  (the recording as the body). heard: every word as it was said. text: without the ums, the repeats
// and what they took back, and with the book's names spelt right. tidied is false when only heard could be had.
// Both are empty when nobody spoke.
export type TidyReply = Traced & { text: string; heard: string; lang: LangCode | null; tidied: boolean }
// A copy of the writer's voice at Sarvam. mine: proves that it is this phone's to use and to take back. It never leaves this phone
// except to the server, and never goes into a link. until: the last day, counted like a note's day.
export type VoiceCopy = { voice: string; until: number; mine: string }
// Which note it may say, word for word as it stands in the link.
export type NoteSaid = { book: string; section: string; line: string; lang: LangCode; words: string }
// POST /api/voice?do=make&book&lang  (WAV as the body). short: too little speech for a good copy. unclear: noise, or two voices.
export type VoiceMakeReply = Traced & ({ copy: VoiceCopy } | { problem: 'short' | 'unclear' })
// POST /api/voice?do=seal { copy, note }: the seal goes into the note's link. It holds for these words at this line and nothing else.
export type VoiceSealReply = { seal: string }
// POST /api/voice?do=say { seal, note, text, lang, proof? } -> audio/mpeg, trace in x-trace. text is the note's own words, or a
// translation with its proof. 410 { error, gone: true }: the writer took the voice back, or its days are over.
export type VoiceSayRequest = { seal: string; note: NoteSaid; text: string; lang: LangCode; proof?: string }
// POST /api/voice?do=back { copies }: deletes them at Sarvam. left: the ones that are still there, to be tried again.
export type VoiceBackReply = { left: string[] }
// POST /api/recap: only up to the reader's own place
export type RecapRequest = { book: string; section: string; lineId?: string; lang: LangCode; thoughts: string[] }
export type RecapReply = Traced & { recap: string }
// POST /api/reflect: the companion answers a thought. It never grades one and never says what a scripture means.
// kind: what the reader just said. keep, the line they keep: the companion asks one question back. more, their answer to
// that question (asked), and side, why they stand with someone in the story (who): it answers and asks nothing.
// reply is empty when nothing passed the check, which only happens for more and side.
export type ReflectRequest = { book: string; section: string; lang: LangCode; thought: string; kind?: 'keep' | 'more' | 'side'; asked?: string; who?: string }
export type ReflectReply = Traced & { reply: string; lineId: string | null }
// POST /api/lean: which phrases of the verse a view rests on, 0 to 1 each
export type LeanRequest = { book: string; section: string; view: string }
export type LeanReply = Traced & { weights: Record<string, number> }
// POST /api/diagram: which arrows of the section's map clear up this answer
export type DiagramRequest = { book: string; section: string; question: string; answer: string; lang: LangCode }
export type DiagramReply = Traced & { arrowIds: string[]; note: string | null }
// POST /api/continue: the reader steers what happens next. Out-of-copyright books only.
export type ContinueRequest = { book: string; section: string; characterId?: string; steer: string; lang: LangCode }
export type ContinueReply = Traced & { text: string; then?: string } // then: what their idea became, when it needed something from after the story's time
// GET /api/word?book&section&line&at&lang: what one word means in that line. phrase: the expression it belongs to, as it
// stands in the line, or the word itself. means is empty when Sarvam is not sure.
export type WordReply = Traced & { word: string; phrase: string; means: string }
export type SteersReply = Traced & { steers: string[] }
// POST /api/gloss: what a line of a foreign-language story really means
export type GlossRequest = { book: string; section: string; lineId: string; lang: LangCode }
export type GlossReply = Traced & { literal: string; meaning: string; words: { word: string; means: string }[] }
// POST /api/next: the next book, with a reason that comes from what the reader said
export type NextRequest = { finished: string; done: string[]; thoughts: string[]; lang: LangCode }
export type NextReply = Traced & { picks: { book: string; reason: string; score: number }[] }
// POST /api/own: a question about a book the app does not hold, from the reader's own words only
export type OwnRequest = { title: string; author: string; chapter: string; said: string[]; lang: LangCode }
// ready: written by us ahead of time, because Sarvam could not write one. lang: the language it is in.
export type OwnReply = Traced & { question: string; lang: LangCode; ready?: boolean }
// POST /api/discuss: talking a finished book over. Each reply sets the reader's words beside one exact line.
export type DiscussRound = { words: string; say: string | null; ask: string | null; section: string; line: string }
export type DiscussRequest = { book: string; lang: LangCode; said: { section: string; line?: string; text: string }[]; rounds: DiscussRound[]; words?: string }
// said: which of the things they said it starts from. ask is null in the last reply. line is in the reader's language.
export type DiscussReply = Traced & { said: number | null; say: string | null; ask: string | null; sectionId: string; lineId: string; line: string }
// ---- the host: a talk about the book, out loud ----
// POST /api/host-ready: what the host will talk about. The friends' names are not sent, only their words.
// also: the same note in the reader's language, when the page already has it. sample: the circle we wrote ourselves,
// whose homework was done ahead of time; then said and notes stay away, and whose counts the notes in its own order.
export type HostNote = { section: string; line: string; lang: LangCode; text: string; also?: string }
export type HostReadyRequest = { book: string; lang: LangCode; said: { section: string; line?: string; text: string }[]; notes: HostNote[]; sample?: boolean }
// line, why and ask are in the reader's language. why is said aloud just before ask.
// differ: two people saw this line differently, and Prism agrees that they did.
export type HostPoint = { sectionId: string; lineId: string; line: string; whose: Whose[]; why: string; ask: string; differ: boolean }
// hello: the host's first words, already checked. tell and pass go along when the talk is opened.
// prepared: the day the homework was done, when that was ahead of time. The screen says so.
// Fewer than three points could be found: ready is false, and the written talk opens instead.
export type HostReadyReply = Traced & ({ ready: true; points: HostPoint[]; hello: string; tell: HostTell; pass: string; by: 'Sarvam Cowork' | 'Sarvam 105B' | 'both'; prepared?: string } | { ready: false })
// GET /api/host-open?of=...: where Sarvam's own package for the browser asks for the address of one talk. The pass comes in
// a header. 429: this visitor, or everybody together, has had today's talks.
// POST /api/handwriting?lang  (a photo as the body): the reader's own handwritten notes about their book
// found: 'book' means it read like the book's own words, so nothing of it is sent back.
export type VisionStep = TraceStep & { product: 'Sarvam Vision' }
export type HandwritingReply = Traced & { found: 'notes' | 'nothing' | 'book'; lines: string[]; lang: LangCode; step: VisionStep }
