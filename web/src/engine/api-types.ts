// What the browser sends to /api and what comes back. Server functions and screens both import this file.
import type { LangCode, MarkResult } from './types.js'

// One step Sarvam did. Every reply carries its steps, so the app can show a reader exactly what happened.
export type TraceStep = {
  product: 'Sarvam 105B' | 'Sarvam Prism' | 'Saaras' | 'Bulbul' | 'Mayura' | 'Sarvam Translate' | 'EmbeddingGemma'
  model: string
  did: string // plain words: "Compared your answer with line 17"
  ms: number // measured, or 0 when the reply came from our cache
  cached?: boolean
  input?: string // short, cut to 300 characters
  output?: string
  rejected?: string // what a check threw away, and why
  numbers?: Record<string, number> // probabilities, token counts: real values only
}
export type Traced = { trace: TraceStep[] }

// GET /api/question?book&section&lang
export type QuestionReply = Traced & { question: string; expected: string; lineIds: string[] }
// POST /api/mark
export type MarkRequest = { book: string; section: string; question: string; expected: string; lineIds: string[]; answer: string }
export type MarkReply = Traced & { result: MarkResult; probabilities: Record<string, number> }
// POST /api/listen?book&section&lang  (audio bytes as the body)
export type ListenReply = Traced & { text: string; language: string | null }
// GET /api/speak?book&section&line&lang  -> audio/mpeg, trace in the x-trace header (encodeURIComponent JSON)
// POST /api/speak { text, lang }         -> the same, text up to 400 characters
export type SpeakRequest = { text: string; lang: LangCode }
// GET /api/translate?book&section&lang
export type TranslateReply = Traced & { lines: Record<string, string> }
// POST /api/carry: a reader's or a critic's words into another language
export type CarryRequest = { text: string; from: LangCode; to: LangCode }
export type CarryReply = Traced & { text: string }
// POST /api/recap: only up to the reader's own place
export type RecapRequest = { book: string; section: string; lineId?: string; lang: LangCode; thoughts: string[] }
export type RecapReply = Traced & { recap: string }
// POST /api/reflect: the companion answers a thought. It never grades one and never says what a scripture means.
export type ReflectRequest = { book: string; section: string; lang: LangCode; thought: string }
export type ReflectReply = Traced & { reply: string; lineId: string | null }
// POST /api/lean: which phrases of the verse a view rests on, 0 to 1 each
export type LeanRequest = { book: string; section: string; view: string }
export type LeanReply = Traced & { weights: Record<string, number> }
// POST /api/diagram: which arrows of the section's map clear up this answer
export type DiagramRequest = { book: string; section: string; question: string; answer: string; lang: LangCode }
export type DiagramReply = Traced & { arrowIds: string[]; note: string | null }
// POST /api/continue: the reader steers what happens next. Out-of-copyright books only.
export type ContinueRequest = { book: string; section: string; characterId?: string; steer: string; lang: LangCode }
export type ContinueReply = Traced & { text: string }
// POST /api/gloss: what a line of a foreign-language story really means
export type GlossRequest = { book: string; section: string; lineId: string; lang: LangCode }
export type GlossReply = Traced & { literal: string; meaning: string; words: { word: string; means: string }[] }
// POST /api/next: the next book, with a reason that comes from what the reader said
export type NextRequest = { finished: string; done: string[]; thoughts: string[]; lang: LangCode }
export type NextReply = Traced & { picks: { book: string; reason: string; score: number }[] }
// POST /api/own: a question about a book the app does not hold, from the reader's own words only
export type OwnRequest = { title: string; author: string; chapter: string; said: string[]; lang: LangCode }
export type OwnReply = Traced & { question: string }
// POST /api/discuss: talking a finished book over. Each reply sets the reader's words beside one exact line.
export type DiscussRound = { words: string; say: string | null; ask: string | null; section: string; line: string }
export type DiscussRequest = { book: string; lang: LangCode; said: { section: string; line?: string; text: string }[]; rounds: DiscussRound[]; words?: string }
// said: which of the things they said it starts from. ask is null in the last reply. line is in the reader's language.
export type DiscussReply = Traced & { said: number | null; say: string | null; ask: string | null; sectionId: string; lineId: string; line: string }
