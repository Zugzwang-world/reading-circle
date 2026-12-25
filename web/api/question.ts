// GET /api/question?story=home-coming
// Asks Sarvam 105B for one question about a story passage, with the answer and the lines that prove it.
//
// Visitors cannot spend credits: the story comes from a fixed list (no free text reaches the model),
// each warm function keeps its answer in memory, and the CDN caches the response for a day.
import { defaultStoryId, getStory, numberedLines, type NumberedLine } from '../src/data/stories.js'

const SARVAM_CHAT_URL = 'https://api.sarvam.ai/v2/chat/completions'
const MODEL = 'sarvam-105b'

type Question = {
  story: string
  question: string
  answer: string
  lineIds: string[]
  model: string
  generatedAt: string
}

const memo = new Map<string, Question>()

const CACHE_HEADERS = {
  // The CDN keeps the answer for a day and serves the old one while it refreshes; browsers keep it five minutes.
  'Cache-Control': 'public, max-age=300, s-maxage=86400, stale-while-revalidate=604800',
}

const SYSTEM_PROMPT = [
  'You write one reading-comprehension question about a short story passage, for a reader who has just read it.',
  'Use only the numbered lines you are given; never use anything you may know about the rest of the story.',
  'Ask about a concrete event or choice in the passage, answerable in one short sentence.',
  'Reply with a JSON object: question, answer (one short sentence in your own words),',
  'line_numbers (the one to three lines that prove the answer).',
].join(' ')

// One worked example. Without it the model sometimes fills the fields with "..." placeholders.
const EXAMPLE_PASSAGE = [
  '[1] Meera found a stray kitten under the bench at the station.',
  '[2] She had missed her train, but she did not mind.',
  '[3] She wrapped the kitten in her scarf and walked home.',
].join('\n')
const EXAMPLE_REPLY = JSON.stringify({
  question: 'What did Meera use to keep the kitten warm?',
  answer: 'She wrapped it in her scarf.',
  line_numbers: [3],
})

type ModelReply = { question: string; answer: string; line_numbers: number[] }

// The model's JSON is checked here rather than trusted: real text in both fields, and line numbers as integers.
function readReply(content: string): ModelReply | null {
  let raw: Record<string, unknown>
  try {
    raw = JSON.parse(content)
  } catch {
    return null
  }
  const question = typeof raw.question === 'string' ? raw.question.trim() : ''
  const answer = typeof raw.answer === 'string' ? raw.answer.trim() : ''
  const real = (s: string) => s.replace(/[.\s]/g, '').length >= 3
  if (!real(question) || !real(answer)) return null
  const numbers = String(JSON.stringify(raw.line_numbers ?? raw.lines ?? ''))
    .match(/\d+/g)
    ?.map(Number) ?? []
  return { question, answer, line_numbers: numbers }
}

function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } })
}

async function askSarvam(apiKey: string, title: string, lines: NumberedLine[]): Promise<ModelReply> {
  const passage = lines.map((l) => `[${l.n}] ${l.text}`).join('\n')
  const body = JSON.stringify({
    model: MODEL,
    // Reasoning is on by default on sarvam-105b; switch it off so the whole budget goes to the JSON answer.
    reasoning_effort: null,
    max_tokens: 400,
    temperature: 0.5,
    // JSON mode. Strict json_schema output came back as "..." placeholders on a passage this long (tested 25 Dec 2026).
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: `Story: "An example"\n\nPassage:\n${EXAMPLE_PASSAGE}` },
      { role: 'assistant', content: EXAMPLE_REPLY },
      { role: 'user', content: `Story: "${title}"\n\nPassage:\n${passage}` },
    ],
  })

  // Up to three tries: on 429 or 503 (Sarvam's docs say retry with a pause) and on an unusable reply.
  // 402 means the credits are gone, so it stops at once.
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(SARVAM_CHAT_URL, {
      method: 'POST',
      headers: { 'api-subscription-key': apiKey, 'Content-Type': 'application/json' },
      body,
      signal: AbortSignal.timeout(25_000),
    })
    if (res.status === 429 || res.status === 503) {
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)))
      continue
    }
    if (!res.ok) throw new Error(`Sarvam answered ${res.status}`)
    const data = await res.json()
    const content = data?.choices?.[0]?.message?.content
    const reply = typeof content === 'string' ? readReply(content) : null
    if (reply) return reply
  }
  throw new Error('no usable question after three tries')
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET') return json({ error: 'Use GET' }, 405, { Allow: 'GET' })

    const storyId = new URL(request.url).searchParams.get('story') ?? defaultStoryId
    const story = getStory(storyId)
    if (!story) return json({ error: 'Unknown story' }, 404)

    const cached = memo.get(story.id)
    if (cached) return json(cached, 200, CACHE_HEADERS)

    const apiKey = process.env.SARVAM_API_KEY
    if (!apiKey) return json({ error: 'The server has no Sarvam key yet' }, 503)

    const lines = numberedLines(story)
    try {
      const out = await askSarvam(apiKey, story.title, lines)
      const byNumber = new Map(lines.map((l) => [l.n, l.id]))
      const lineIds = [...new Set(out.line_numbers)].map((n) => byNumber.get(n)).filter((id): id is string => Boolean(id))
      const question: Question = {
        story: story.id,
        question: out.question,
        answer: out.answer,
        lineIds,
        model: MODEL,
        generatedAt: new Date().toISOString(),
      }
      memo.set(story.id, question)
      return json(question, 200, CACHE_HEADERS)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'unknown error'
      return json({ error: `Could not get a question: ${message}` }, 502)
    }
  },
}
