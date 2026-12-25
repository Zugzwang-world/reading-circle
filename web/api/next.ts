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
import { json, translateLines } from '../lib/sarvam.js'
import { named, quoted } from '../lib/trace.js'

const PICKS = 3
const LOOK_AT = 6 // the nearest books, among which Prism looks for real links
const MOST_THOUGHTS = 20
const LINKED_AT = 0.3 // on 12 pairs sorted beforehand, unrelated ones scored 0.07 or less and all but one real link 0.48 or more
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
    const nearest = near.slice(0, LOOK_AT)
    const linked = (await findLinks(nearest, trace)).slice(0, PICKS)
    const written = linked.length > 0 ? await writeReasons(linked, trace) : new Map<Near, string>()
    // After a story read with a child comes the next story for the child. Then books with a real link, then the nearest of the rest.
    const forTheChild = getBook(String(body.finished))?.kind === 'children' ? near.filter((n) => n.book.kind === 'children') : []
    const top = [...new Set([...forTheChild, ...linked, ...nearest])].slice(0, PICKS)
    const hook = (n: Near) => n.book.hook + (/[.?!]$/.test(n.book.hook) ? '' : '.')
    const inEnglish = top.map((n) => written.get(n) ?? (forTheChild.includes(n) ? `Another story to read aloud and draw. ${hook(n)}` : linked.includes(n) ? `Close to what you said. ${hook(n)}` : `Something quite different next. ${hook(n)}`))
    const reasons = await inLanguage(inEnglish, lang, trace)
    return json({ picks: top.map((n, i) => ({ book: n.book.id, reason: reasons[i], score: n.score })), trace } satisfies NextReply)
  },
})

const about = (n: Near) => `"${n.book.title}" by ${n.book.author}. ${n.book.hook}. ${n.book.blurb}`

// The nearest book on a small shelf can still be far away. Prism says which ones have a real link,
// and only those get a written reason, so nobody is asked to argue for a link that is not there.
async function findLinks(nearest: Near[], trace: TraceStep[]): Promise<Near[]> {
  const { answers, step } = await decide(
    nearest.map((n, i) => ({ book: i + 1, reader_said: n.thought, next_book: about(n) })),
    Object.fromEntries(
      nearest.map((_, i) => [
        `book ${i + 1}`,
        { type: 'noul' as const, instructions: `Look at book ${i + 1}. Is there a real link between what the reader said and what the next book is about?` },
      ]),
    ),
    'Looked for a real link between your words and each book',
  )
  named(step, Object.fromEntries(nearest.map((n, i) => [`book ${i + 1}`, `a link to ${quoted(n.book.title)}`])))
  trace.push(step)
  return nearest.filter((_, i) => (answers[`book ${i + 1}`].noul ?? 0) >= LINKED_AT)
}

const SYSTEM = [
  'A reader has read all this app holds of a book. For each next book, write one sentence that tells them why it follows from what they said.',
  'First point at the one part of their words that matters here, beginning "You said", "You noticed", "You felt", "You remembered" or similar. They were talking about the book they just read or about themselves, never about the next book.',
  'Then name the one thing in the next book, from its description, that it leads to. Leave out numbers and times.',
  'Say nothing about a book that is not in its description. Never say other readers liked it. Never praise the reader or the book.',
  'Under 28 words each, plain and warm. Reply in JSON: {"reasons": ["...", "..."]}, one for each book in order.',
].join(' ')

const EXAMPLE = {
  user: [
    'Book 1: "The Lamp" by A. Rao. A keeper and his ships. A lighthouse keeper counts the ships that do not come back.',
    'The reader said: I kept thinking about the mother waiting at the door, it was the saddest part for me.',
    '',
    'Book 2: "Salt" by B. Sen. Where salt comes from. How sea water becomes the salt on your plate.',
    'The reader said: The river was my favourite thing in it.',
    '',
    'Write one sentence for each of the 2 books.',
  ].join('\n'),
  reply: {
    reasons: [
      'You kept thinking about the mother waiting at the door. Here a lighthouse keeper waits too, for ships that do not come back.',
      'You liked the river best, and this one follows sea water until it is salt on your plate.',
    ],
  },
}

// One sentence per linked book, written and checked in English, where the checks were measured.
async function writeReasons(linked: Near[], trace: TraceStep[]): Promise<Map<Near, string>> {
  const honest = new Map<Near, string>()
  for (let attempt = 0; attempt < TRIES && honest.size < linked.length; attempt++) {
    const waiting = linked.filter((n) => !honest.has(n))
    const { value: reasons, step } = await askJson({
      system: SYSTEM,
      example: EXAMPLE,
      user: [
        ...waiting.map((n, i) => `Book ${i + 1}: ${about(n)}\nThe reader said: ${n.thought}\n`),
        `Write one sentence for each of the ${waiting.length} books.`,
      ].join('\n'),
      did: 'Wrote why each book may suit you, from your own words',
      maxTokens: 500,
      temperature: 0.4,
      check: (raw) => {
        const list = Array.isArray(raw.reasons) ? raw.reasons : []
        if (list.length !== waiting.length) throw new Error(`it gave ${list.length} reasons for ${waiting.length} books`)
        return list.map((r) => realText(r, 'reason', 300))
      },
    })
    const { answers, step: checked } = await decide(
      waiting.map((n, i) => ({ book: i + 1, description: about(n), reader_said: n.thought, reason: reasons[i] })),
      Object.fromEntries(
        waiting.map((_, i) => [
          `book ${i + 1}`,
          {
            type: 'noul' as const,
            instructions: `Look at book ${i + 1}. Is its reason honest: does everything it says the reader said come from reader_said, and everything it says about the book come from the description?`,
          },
        ]),
      ),
      'Checked each reason against your words and the book',
    )
    named(checked, Object.fromEntries(waiting.map((n, i) => [`book ${i + 1}`, `the reason for ${quoted(n.book.title)} is honest`])))
    trace.push(step, checked)
    const dropped: string[] = []
    waiting.forEach((n, i) => {
      if ((answers[`book ${i + 1}`].noul ?? 0) >= HONEST_AT) honest.set(n, reasons[i])
      else dropped.push(reasons[i])
    })
    if (dropped.length > 0) checked.rejected = `Not shown, because it may say more than you or the book did: ${dropped.join(' / ')}`
  }
  return honest
}

// Nothing said yet, so there is nothing to match. We offer a change of kind and say that this is the reason.
const OTHER_KIND = 'You have not told me what you thought yet, so this is simply a different kind of book from the last one.'
const SAME_KIND = 'You have not told me what you thought yet, so this is simply the next one on the shelf.'

async function differentKind(finished: Book | undefined, left: Book[], lang: LangCode): Promise<NextReply> {
  const isOther = (b: Book) => b.kind !== finished?.kind
  // One of each kind first, so the three picks differ from each other too.
  const firstOfKind = left.filter((b, i) => isOther(b) && left.findIndex((x) => x.kind === b.kind) === i)
  const top = [...new Set([...firstOfKind, ...left.filter(isOther), ...left])].slice(0, PICKS)
  const trace: TraceStep[] = []
  const [other, same] = await inLanguage([OTHER_KIND, SAME_KIND], lang, trace)
  // The score is 0 because nothing was measured.
  return { picks: top.map((b) => ({ book: b.id, reason: isOther(b) ? other : same, score: 0 })), trace }
}

async function inLanguage(sentences: string[], lang: LangCode, trace: TraceStep[]): Promise<string[]> {
  if (lang === 'en-IN') return sentences
  // One at a time: the translator settles on one gender for all it is given, and a girl in one book
  // would turn the boy in another into a girl too.
  const carried = await Promise.all(sentences.map((s) => translateLines([s], 'en-IN', lang, 'Carried a reason into your language')))
  trace.push(...carried.map((c) => c.step))
  return carried.map((c) => c.texts[0])
}
