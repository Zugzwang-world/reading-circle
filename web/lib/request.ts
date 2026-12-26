// What every function does before and after its own work: check the method, read the request with limits,
// find the section, and turn any error into one plain sentence.
import { getSection } from '../src/books/index.js'
import { languages } from '../src/engine/languages.js'
import type { Book, LangCode, Section } from '../src/engine/types.js'
import { asVisitor } from './limits.js'
import { MissingKeyError, SarvamError, json } from './sarvam.js'
import './long-books.js'

// An error whose message is safe and useful to show the reader.
export class Problem extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

type Work = (request: Request, url: URL) => Promise<Response>

// export default serve({ GET: ... }) is a whole server function.
export function serve(work: { GET?: Work; POST?: Work }) {
  return {
    async fetch(request: Request): Promise<Response> {
      const run = work[request.method as 'GET' | 'POST']
      if (!run) {
        const allowed = Object.keys(work).join(', ')
        return json({ error: `Use ${allowed}` }, 405, { Allow: allowed })
      }
      // Browsers say when a request comes from another site's page. Such a page could spend our Sarvam credits.
      if (request.headers.get('sec-fetch-site') === 'cross-site') return json({ error: 'This answers its own page only.' }, 403)
      try {
        return await asVisitor(request.headers.get('x-real-ip'), () => run(request, new URL(request.url)))
      } catch (err) {
        return errorReply(err)
      }
    },
  }
}

export function errorReply(err: unknown): Response {
  if (err instanceof Problem) return json({ error: err.message }, err.status)
  if (err instanceof MissingKeyError) return json({ error: 'The server has no Sarvam key yet.' }, 503)
  // The detail goes to the server log only. It holds Sarvam's message, never what a reader said.
  console.error(err instanceof Error ? err.message : err)
  if (err instanceof SarvamError && (err.status === 429 || err.status === 503)) {
    return json({ error: 'Sarvam is busy. Try again in a moment.' }, 429)
  }
  // No credits left, or a key that no longer works: trying again will not help, so the reader is not told to.
  if (err instanceof SarvamError && [401, 402, 403].includes(err.status)) {
    return json({ error: 'Sarvam cannot answer right now. You can read on, and come back to this later.', out: true }, 503)
  }
  if (err instanceof Error && err.name === 'TimeoutError') {
    return json({ error: 'Sarvam took too long. Try again in a moment.' }, 502)
  }
  return json({ error: 'Sarvam could not do that this time. Try again in a moment.' }, 502)
}

// ---- reading the request ----

export async function readJson(request: Request, mostBytes = 20_000): Promise<Record<string, unknown>> {
  const text = await request.text()
  if (text.length > mostBytes) throw new Problem(400, 'That is too long to send.')
  try {
    const body = JSON.parse(text)
    if (typeof body === 'object' && body !== null && !Array.isArray(body)) return body
  } catch {
    // falls through to the same message
  }
  throw new Problem(400, 'Send a JSON object.')
}

// A required piece of text, trimmed and capped. name is how the reader would call it: "answer".
export function readText(value: unknown, name: string, most: number): string {
  const text = typeof value === 'string' ? value.trim() : ''
  if (text.length < 1 || text.length > most) throw new Problem(400, `The ${name} must be 1 to ${most} characters.`)
  return text
}

export function readLang(value: unknown): LangCode {
  const found = languages.find((l) => l.code === value)
  if (!found) throw new Problem(400, 'Unknown language.')
  return found.code
}
export const englishName = (code: LangCode): string => languages.find((l) => l.code === code)?.english ?? code

// Only books on our own shelf reach the models, so nobody can send in a text of their own here.
export function findSection(book: unknown, section: unknown): { book: Book; section: Section } {
  const found = getSection(String(book ?? ''), String(section ?? ''))
  if (!found) throw new Problem(404, 'That section is not on the shelf.')
  return found
}
