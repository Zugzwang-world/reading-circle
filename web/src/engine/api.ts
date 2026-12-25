// The one place the browser talks to the server. Each call returns typed data or throws a plain sentence.
import type * as T from './api-types'
import type { LangCode } from './types'

async function read<R>(res: Response): Promise<R> {
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body.error || `The server answered ${res.status}`)
  return body as R
}
const query = (o: Record<string, string | undefined>) =>
  new URLSearchParams(Object.entries(o).filter((e): e is [string, string] => e[1] !== undefined)).toString()
const get = <R>(path: string, o: Record<string, string | undefined>) => fetch(`/api/${path}?${query(o)}`).then(read<R>)
const post = <R>(path: string, body: unknown) =>
  fetch(`/api/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(read<R>)

export type Spoken = { url: string; trace: T.TraceStep[] }
async function audio(res: Response): Promise<Spoken> {
  if (!res.ok) return read<never>(res)
  const header = res.headers.get('x-trace')
  return { url: URL.createObjectURL(await res.blob()), trace: header ? JSON.parse(decodeURIComponent(header)) : [] }
}

export const api = {
  question: (book: string, section: string, lang: LangCode) => get<T.QuestionReply>('question', { book, section, lang }),
  mark: (r: T.MarkRequest) => post<T.MarkReply>('mark', r),
  listen: (blob: Blob, o: { book?: string; section?: string; lang?: string }) =>
    fetch(`/api/listen?${query(o)}`, { method: 'POST', headers: { 'Content-Type': blob.type || 'audio/webm' }, body: blob }).then(read<T.ListenReply>),
  speakLine: (book: string, section: string, line: string, lang: LangCode) => fetch(`/api/speak?${query({ book, section, line, lang })}`).then(audio),
  speakText: (r: T.SpeakRequest) =>
    fetch('/api/speak', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(r) }).then(audio),
  translate: (book: string, section: string, lang: LangCode) => get<T.TranslateReply>('translate', { book, section, lang }),
  carry: (r: T.CarryRequest) => post<T.CarryReply>('carry', r),
  recap: (r: T.RecapRequest) => post<T.RecapReply>('recap', r),
  reflect: (r: T.ReflectRequest) => post<T.ReflectReply>('reflect', r),
  lean: (r: T.LeanRequest) => post<T.LeanReply>('lean', r),
  diagram: (r: T.DiagramRequest) => post<T.DiagramReply>('diagram', r),
  continueStory: (r: T.ContinueRequest) => post<T.ContinueReply>('continue', r),
  gloss: (r: T.GlossRequest) => post<T.GlossReply>('gloss', r),
  next: (r: T.NextRequest) => post<T.NextReply>('next', r),
  own: (r: T.OwnRequest) => post<T.OwnReply>('own', r),
  discuss: (r: T.DiscussRequest) => post<T.DiscussReply>('discuss', r),
  readHandwriting: (photo: Blob, lang: LangCode) =>
    fetch(`/api/handwriting?${query({ lang })}`, { method: 'POST', headers: { 'Content-Type': photo.type }, body: photo }).then(read<T.HandwritingReply>),
}
