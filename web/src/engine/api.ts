// The one place the browser talks to the server. Each call returns typed data or throws a plain sentence.
import { noteOut } from './awake'
import type * as T from './api-types'
import { orKept, nameOf } from './kept-with-app'
import type { LangCode } from './types'
import { pageOrKept } from '../offline/pages'

// When each step's request left and when its reply was in hand. A total is built from these and not by adding the
// steps up, because calls that ran side by side on the server were only waited for once.
export type Span = { from: number; to: number }
const waits = new WeakMap<T.TraceStep, Span>()
export const waitOf = (step: T.TraceStep) => waits.get(step)
function noteWait(steps: T.TraceStep[], from: number, headers: Headers) {
  const span = { from, to: performance.now() }
  // A stored copy of a reply still carries the times of the day it was made. It gives itself away by its headers,
  // or by arriving sooner than the work it reports.
  const stored = /HIT|STALE/.test(headers.get('x-vercel-cache') ?? '') || steps.some((s) => s.ms > span.to - span.from)
  for (const step of steps) {
    if (stored) Object.assign(step, { cached: true, ms: 0 })
    waits.set(step, span)
  }
}

/** What was asked for is no longer there, and asking again will not help: a voice its owner took back. */
export class Gone extends Error {}
async function read<R>(res: Response): Promise<R> {
  const body = await res.json().catch(() => ({}))
  if (body.out === true) noteOut()
  if (body.gone === true) throw new Gone(body.error)
  if (!res.ok) throw new Error(body.error || `The server answered ${res.status}`)
  return body as R
}
const query = (o: Record<string, string | undefined>) =>
  new URLSearchParams(Object.entries(o).filter((e): e is [string, string] => e[1] !== undefined)).toString()
async function send<R>(url: string, init?: RequestInit): Promise<R> {
  const from = performance.now()
  const res = await fetch(url, init)
  const reply = await read<R>(res)
  noteWait((reply as { trace?: T.TraceStep[] }).trace ?? [], from, res.headers)
  return reply
}
const json = (body: unknown): RequestInit => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
const get = <R>(path: string, o: Record<string, string | undefined>) => send<R>(`/api/${path}?${query(o)}`)
const post = <R>(path: string, body: unknown) => send<R>(`/api/${path}`, json(body))

export type Spoken = { url: string; trace: T.TraceStep[] }
async function sound(url: string, init?: RequestInit): Promise<Spoken> {
  const from = performance.now()
  const res = await fetch(url, init)
  if (!res.ok) return read<never>(res)
  const header = res.headers.get('x-trace')
  const spoken = { url: URL.createObjectURL(await res.blob()), trace: header ? JSON.parse(decodeURIComponent(header)) : [] }
  noteWait(spoken.trace, from, res.headers)
  return spoken
}

// Several screens show the same page in the reader's language, one after another. It is asked for once while the app is
// open, and only the first to ask is given the steps, so the panel does not tell of the same work twice.
const pages = new Map<string, Promise<T.TranslateReply>>()
function translate(book: string, section: string, lang: LangCode): Promise<T.TranslateReply> {
  const key = `${book}/${section}/${lang}`
  const had = pages.get(key)
  if (had) return had.then((page) => ({ ...page, trace: [] }))
  const asked = orKept(book, lang, nameOf.page(section), () => pageOrKept(book, section, lang, () => get<T.TranslateReply>('translate', { book, section, lang })))
  pages.set(key, asked)
  asked.catch(() => pages.delete(key)) // one that failed may be asked for again
  return asked
}

export const api = {
  question: (book: string, section: string, lang: LangCode) => orKept(book, lang, nameOf.question(section), () => get<T.QuestionReply>('question', { book, section, lang })),
  mark: (r: T.MarkRequest) => post<T.MarkReply>('mark', r),
  listen: (blob: Blob, o: { book?: string; section?: string; lang?: string }) =>
    send<T.ListenReply>(`/api/listen?${query(o)}`, { method: 'POST', headers: { 'Content-Type': blob.type || 'audio/webm' }, body: blob }),
  speakLine: (book: string, section: string, line: string, lang: LangCode) => sound(`/api/speak?${query({ book, section, line, lang })}`),
  speakText: (r: T.SpeakRequest) => sound('/api/speak', json(r)),
  translate,
  carry: (r: T.CarryRequest) => post<T.CarryReply>('carry', r),
  tidy: (blob: Blob, o: { book?: string; lang?: string }) =>
    send<T.TidyReply>(`/api/tidy?${query(o)}`, { method: 'POST', headers: { 'Content-Type': blob.type || 'audio/webm' }, body: blob }),
  makeVoice: (wav: Blob, o: { book: string; lang: string }) =>
    send<T.VoiceMakeReply>(`/api/voice?${query({ do: 'make', ...o })}`, { method: 'POST', headers: { 'Content-Type': 'audio/wav' }, body: wav }),
  sealVoice: (copy: T.VoiceCopy, note: T.NoteSaid) => post<T.VoiceSealReply>('voice?do=seal', { copy, note }),
  sayInVoice: (r: T.VoiceSayRequest) => sound('/api/voice?do=say', json(r)),
  takeVoiceBack: (copies: T.VoiceCopy[]) => post<T.VoiceBackReply>('voice?do=back', { copies }),
  recap: (r: T.RecapRequest) => post<T.RecapReply>('recap', r),
  reflect: (r: T.ReflectRequest) => post<T.ReflectReply>('reflect', r),
  lean: (r: T.LeanRequest) => post<T.LeanReply>('lean', r),
  diagram: (r: T.DiagramRequest) => post<T.DiagramReply>('diagram', r),
  continueStory: (r: T.ContinueRequest) => post<T.ContinueReply>('continue', r),
  steers: (book: string, section: string, lang: LangCode) => get<T.SteersReply>('steers', { book, section, lang }),
  word: (book: string, section: string, line: string, at: number, lang: LangCode) => get<T.WordReply>('word', { book, section, line, at: String(at), lang }),
  gloss: (r: T.GlossRequest) => orKept(r.book, r.lang, nameOf.gloss(r.section, r.lineId), () => post<T.GlossReply>('gloss', r)),
  next: (r: T.NextRequest) => post<T.NextReply>('next', r),
  own: (r: T.OwnRequest) => post<T.OwnReply>('own', r),
  discuss: (r: T.DiscussRequest) => post<T.DiscussReply>('discuss', r),
  hostReady: (r: T.HostReadyRequest) => post<T.HostReadyReply>('host-ready', r),
  readHandwriting: (photo: Blob, lang: LangCode) =>
    send<T.HandwritingReply>(`/api/handwriting?${query({ lang })}`, { method: 'POST', headers: { 'Content-Type': photo.type }, body: photo }),
}
