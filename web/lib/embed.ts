// Turns text into lists of numbers that sit close together when the texts are about similar things.
// Used to find which book on the shelf is nearest to what a reader said.
import type { TraceStep } from '../src/engine/api-types.js'
import type { Book } from '../src/engine/types.js'
import { sarvamJson } from './sarvam.js'
import { cut } from './trace.js'

const MODEL = 'embeddinggemma-2'

async function embed(texts: string[], did: string): Promise<{ vectors: number[][]; step: TraceStep }> {
  const { data, ms } = await sarvamJson('/v2/embeddings', { model: MODEL, input: texts })
  const vectors: number[][] = (data?.data ?? []).map((d: { embedding: number[] }) => d.embedding)
  if (vectors.length !== texts.length || vectors.some((v) => !Array.isArray(v) || v.length === 0)) {
    throw new Error('The embedding model left a text out')
  }
  return { vectors, step: { product: 'EmbeddingGemma', model: MODEL, did, ms, input: cut(texts.join(' / ')), numbers: { texts: texts.length } } }
}

// The model expects each text to say what it is for. These two openings are the documented ones for search.
const asQuery = (text: string) => `task: search result | query: ${text}`
const asDocument = (book: Book) => {
  const firstLines = book.sections[0]?.paragraphs.flatMap((p) => p.lines.map((l) => l.text)).slice(0, 6).join(' ') ?? ''
  return `title: ${book.title} | text: ${book.hook}. ${book.blurb} ${firstLines}`
}

// The shelf does not change while the server runs, so each book is embedded once. Readers' words are never kept.
const bookVectors = new Map<string, number[]>()

export type Near = { book: Book; score: number; thought: string }

// A thought already used for a nearer book is passed over when another one is almost as close,
// so three picks do not all lean on the same sentence.
const ALMOST = 0.06

// Every book with the one thing the reader said that comes closest to it, nearest book first.
export async function nearestBooks(thoughts: string[], books: Book[]): Promise<{ near: Near[]; trace: TraceStep[] }> {
  const trace: TraceStep[] = []
  const missing = books.filter((b) => !bookVectors.has(b.id))
  const [said, fresh] = await Promise.all([
    embed(thoughts.map(asQuery), 'Turned what you said into numbers'),
    missing.length > 0 ? embed(missing.map(asDocument), 'Turned the books on the shelf into numbers') : null,
  ])
  trace.push(said.step)
  if (fresh) {
    missing.forEach((b, i) => bookVectors.set(b.id, fresh.vectors[i]))
    trace.push(fresh.step)
  }
  const scored = books.map((book) => {
    const scores = said.vectors.map((v) => cosine(v, bookVectors.get(book.id)!))
    return { book, scores, best: Math.max(...scores) }
  })
  scored.sort((a, b) => b.best - a.best)

  const used = new Set<number>()
  const near = scored.map(({ book, scores, best }) => {
    const unused = scores.map((score, i) => ({ score, i })).filter((t) => !used.has(t.i) && t.score >= best - ALMOST)
    const at = unused.length > 0 ? unused.sort((a, b) => b.score - a.score)[0].i : scores.indexOf(best)
    used.add(at)
    return { book, score: Math.round(best * 1000) / 1000, thought: thoughts[at] }
  })
  return { near, trace }
}

// The vectors come back at length one, so multiplying them is the cosine similarity.
const cosine = (a: number[], b: number[]) => a.reduce((sum, x, i) => sum + x * b[i], 0)
