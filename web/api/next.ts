// POST /api/next { finished, done, thoughts, lang }
// Which book next, and why. The reader's own words choose it: embeddings find the nearest books, then Sarvam 105B
// writes one sentence for each that points at something the reader really said.
import type { NextReply, TraceStep } from '../src/engine/api-types.js'
import { books, getBook } from '../src/books/index.js'
import type { Book, LangCode } from '../src/engine/types.js'
import { askJson, realText } from '../lib/chat.js'
import { nearestBooks, type Near } from '../lib/embed.js'
import { decide } from '../lib/prism.js'
import { readJson, readLang, serve } from '../lib/request.js'
import { json, translateSpeech } from '../lib/sarvam.js'

const PICKS = 3
const MOST_THOUGHTS = 20
const CLOSE_AT = 0.62 // in our trials, books that answered a thought scored above this and unrelated ones below
// Reasons that moved a reader's words onto the wrong person scored 0.68 to 0.80 here; honest ones 0.89 or more.
const HONEST_AT = 0.85
const TRIES = 2

export default serve({
  POST: async (request) => {
    const body = await readJson(request, 40_000)
    const lang = readLang(body.lang)
    const read = new Set([body.finished, ...(Array.isArray(body.done) ? body.done : [])].map(String))
    const thoughts = (Array.isArray(body.thoughts) ? body.thoughts : [])
      .map((t) => String(t ?? '').trim().slice(0, 300))
      .filter((t) => t.length > 1)
      .slice(-MOST_THOUGHTS)
    const left = books.filter((b) => !read.has(b.id))
    if (left.length === 0) return json({ picks: [], trace: [] } satisfies NextReply)
    if (thoughts.length === 0) return json(await differentKind(getBook(String(body.finished)), left, lang))

    const { near, trace } = await nearestBooks(thoughts, left)
    const top = near.slice(0, PICKS)
    const reasons = await writeReasons(top, lang, trace)
    return json({ picks: top.map((n, i) => ({ book: n.book.id, reason: reasons[i], score: n.score })), trace } satisfies NextReply)
  },
})

const SYSTEM = [
  'A reader has finished a book. For each next book, write one sentence that tells them why it follows from what they said.',
  'First point at the one part of their words that matters here, beginning "You said", "You noticed", "You felt", "You remembered" or similar. They were talking about the book they finished or about themselves, never about the next book.',
  'Then name the one detail of the next book, from its description, that it leads to.',
  'When the link is marked "a change", say openly that this book is a change from that.',
  'Say nothing about a book that is not in its description. Never say other readers liked it. Never praise the reader or the book.',
  'Under 28 words each, plain and warm. Reply in JSON: {"reasons": ["...", "..."]}, one for each book in order.',
].join(' ')

const EXAMPLE = {
  user: [
    'Book 1: "The Lamp" by A. Rao. A keeper and his ships. A lighthouse keeper counts the ships that do not come back.',
    'The reader said: I kept thinking about the mother waiting at the door, it was the saddest part for me.',
    'Link: close',
    '',
    'Book 2: "Salt" by B. Sen. Where salt comes from. How sea water becomes the salt on your plate.',
    'The reader said: The river was my favourite thing in it.',
    'Link: a change',
    '',
    'Write one sentence for each of the 2 books.',
  ].join('\n'),
  reply: {
    reasons: [
      'You kept thinking about the mother waiting at the door. Here a lighthouse keeper waits too, for ships that do not come back.',
      'You liked the river best. This is a change from stories: it follows sea water until it is salt on your plate.',
    ],
  },
}

const about = (n: Near) => `"${n.book.title}" by ${n.book.author}. ${n.book.hook}. ${n.book.blurb}`

// Written and checked in English, where the checks were measured, and carried into the reader's language at the end.
async function writeReasons(top: Near[], lang: LangCode, trace: TraceStep[]): Promise<string[]> {
  const honest: (string | null)[] = top.map(() => null)

  for (let attempt = 0; attempt < TRIES && honest.includes(null); attempt++) {
    const { value: reasons, step } = await askJson({
      system: SYSTEM,
      example: EXAMPLE,
      user: [
        ...top.map((n, i) => `Book ${i + 1}: ${about(n)}\nThe reader said: ${n.thought}\nLink: ${n.score >= CLOSE_AT ? 'close' : 'a change'}\n`),
        `Write one sentence for each of the ${top.length} books.`,
      ].join('\n'),
      did: 'Wrote why each book may suit you, from your own words',
      maxTokens: 500,
      temperature: 0.4,
      check: (raw) => {
        const list = Array.isArray(raw.reasons) ? raw.reasons : []
        if (list.length !== top.length) throw new Error(`it gave ${list.length} reasons for ${top.length} books`)
        return list.map((r) => realText(r, 'reason', 300))
      },
    })
    const { answers, step: checked } = await decide(
      top.map((n, i) => ({ book: i + 1, description: about(n), reader_said: n.thought, reason: reasons[i] })),
      Object.fromEntries(
        top.map((_, i) => [
          `book ${i + 1}`,
          {
            type: 'noul' as const,
            instructions: `Look at book ${i + 1}. Is its reason honest: does everything it says the reader said come from reader_said, and everything it says about the book come from the description?`,
          },
        ]),
      ),
      'Checked each reason against your words and the book',
    )
    trace.push(step, checked)
    const dropped: string[] = []
    reasons.forEach((reason, i) => {
      if ((answers[`book ${i + 1}`].noul ?? 0) >= HONEST_AT) honest[i] ??= reason
      else dropped.push(reason)
    })
    if (dropped.length > 0) checked.rejected = `Not shown, because it may say more than you or the book did: ${dropped.join(' / ')}`
  }
  return Promise.all(top.map((n, i) => (honest[i] ? inLanguage(honest[i], lang, trace) : plainReason(n))))
}

// The reader's words beside the book's own line. Nothing in it is made up, so it can always be shown.
const plainReason = (n: Near) => `“${n.thought}” · ${n.book.title}: ${n.book.hook}`

// Nothing said yet, so there is nothing to match. We offer a change of kind and say that this is the reason.
const OTHER_KIND = 'You have not told me what you thought yet, so this is simply a different kind of book from the last one.'
const SAME_KIND = 'You have not told me what you thought yet, so this is simply the next one on the shelf.'

async function differentKind(finished: Book | undefined, left: Book[], lang: LangCode): Promise<NextReply> {
  const isOther = (b: Book) => b.kind !== finished?.kind
  // One of each kind first, so the three picks differ from each other too.
  const firstOfKind = left.filter((b, i) => isOther(b) && left.findIndex((x) => x.kind === b.kind) === i)
  const top = [...new Set([...firstOfKind, ...left.filter(isOther), ...left])].slice(0, PICKS)
  const trace: TraceStep[] = []
  const other = await inLanguage(OTHER_KIND, lang, trace)
  const same = top.every(isOther) ? other : await inLanguage(SAME_KIND, lang, trace)
  // The score is 0 because nothing was measured.
  return { picks: top.map((b) => ({ book: b.id, reason: isOther(b) ? other : same, score: 0 })), trace }
}

async function inLanguage(text: string, lang: LangCode, trace: TraceStep[]): Promise<string> {
  if (lang === 'en-IN') return text
  const carried = await translateSpeech(text, 'en-IN', lang)
  trace.push(carried.step)
  return carried.text
}
