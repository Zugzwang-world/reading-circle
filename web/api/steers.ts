// GET /api/steers?book&section&lang
// What could happen next, offered as choices where nobody has written any by hand. Sarvam 105B proposes six,
// plain code drops the ones that are malformed or name someone the reader has not met, and Prism keeps those
// that fit these people and do not give away what really comes next. At most three are shown.
import type { SteersReply, TraceStep } from '../src/engine/api-types.js'
import { nextSection } from '../src/books/index.js'
import { numberedLines } from '../src/engine/lines.js'
import type { Book, Section } from '../src/engine/types.js'
import { namedAt } from '../src/moments/novel/cast.js'
import { askJson, isWrittenIn, realText } from '../lib/chat.js'
import { decide, type PrismQuestion } from '../lib/prism.js'
import { Problem, englishName, findSection, readLang, serve } from '../lib/request.js'
import { CACHE_FOR_A_DAY, json, translateLines } from '../lib/sarvam.js'
import { forget, remember, named, quoted } from '../lib/trace.js'

const PROPOSED = 6
const SHOWN = 3
const MOST_WORDS = 5 // "under six words"
// Measured on the opening pages of the three long books. A phone or a spaceship came out at 0.97 out of place
// and most fair guesses under 0.6. What the next pages really tell mostly came out at 0.65 or more on "gives away".
const OUT_OF_PLACE = 0.7 // at least this sure that it does not belong here: not offered
const GIVES_AWAY = 0.5 // at least this sure that the next pages tell it: not offered

const SYSTEM = [
  'You help someone reading an old story guess what could happen next.',
  `You are given the part they have just read and the people they have met. Propose ${PROPOSED} different things that could happen straight after it.`,
  `Each one says who does what, very briefly: three or four words, never more than ${MOST_WORDS}. A name such as "Mr. Bennet" counts as two words. Leave out every word you can.`,
  'Use only the people in the passage or the list, by the names written there, or plain words such as "a servant".',
  'Make them different in kind: something said, something done, something going wrong, someone arriving, a choice, a surprise.',
  'Keep them to the time, the place and the manners of the passage. They are your own guesses: do not retell the real book.',
  'The example is from another story: never use its names.',
  'Reply in JSON: {"ideas": ["...", "..."]}',
].join(' ')

const EXAMPLE = {
  user: 'Story: "The Ferry"\nPeople met so far: Meera, who is crossing the river; the ferryman, who takes the fares\nThe part just read:\nThe ferryman counted the coins twice. "You are one short," he said, and Meera felt her face grow hot.\n\nWrite in English.',
  reply: { ideas: ['A stranger pays', 'Meera offers her comb', 'The ferryman relents', 'Meera jumps and swims', 'The boat runs aground', 'Meera finds the coin'] },
}

export default serve({
  GET: async (_request, url) => {
    const { book, section } = findSection(url.searchParams.get('book'), url.searchParams.get('section'))
    if (book.kind !== 'novel' || book.credit.licence !== 'Public domain') {
      throw new Problem(403, 'Only stories whose copyright has ended can be continued here.')
    }
    const lang = readLang(url.searchParams.get('lang'))

    // The same choices serve every reader of a section, so they are thought of once and then only carried across.
    const where = `steers/${book.id}/${section.id}`
    const written = () => remember(`${where}/${book.language}`, () => think(book, section))
    const reply = lang === book.language ? await written() : await remember(`${where}/${lang}`, async (): Promise<SteersReply> => {
      const own = await written()
      if (!own.steers.length) return own
      const carried = await translateLines(own.steers, book.language, lang, 'Carried the choices into your language')
      return { steers: carried.texts, trace: [...own.trace, carried.step] }
    })
    // One choice or none is a poor draw. It is given this once and kept nowhere, so the next reader gets a new one.
    if (reply.steers.length >= 2) return json(reply, 200, CACHE_FOR_A_DAY)
    forget(`${where}/${book.language}`)
    forget(`${where}/${lang}`)
    return json(reply)
  },
})

async function think(book: Book, section: Section): Promise<SteersReply> {
  const textOf = (s: Section) => numberedLines(s).map((l) => l.text).join(' ')
  const passage = textOf(section)
  const soFar = book.sections.filter((s) => s.number <= section.number).map(textOf).join(' ')
  const met = (book.characters ?? []).filter((c) => namedAt(c, soFar) >= 0)
  const known = [passage, ...met.flatMap((c) => [c.name, ...(c.called ?? [])])].join(' ')

  let tries = 0
  const { value: ideas, step } = await askJson({
    system: SYSTEM,
    example: EXAMPLE,
    user: [
      `Story: "${book.title}"`,
      `People met so far: ${met.map((c) => `${c.name}, ${c.who.charAt(0).toLowerCase()}${c.who.slice(1)}`).join('; ') || 'nobody by name'}`,
      `The part just read:\n${passage}`,
      '',
      `Write in ${englishName(book.language)}.`,
    ].join('\n'),
    did: 'Thought of things that could happen next',
    temperature: 0.8,
    check: (raw) => {
      const rows = Array.isArray(raw.ideas) ? raw.ideas : []
      const good = rows.flatMap((row) => {
        try {
          const idea = realText(row, 'idea', 80).replace(/[.!]+$/, '')
          return isWrittenIn(book.language, idea) && idea.split(/\s+/).length <= MOST_WORDS && !/["“”?]/.test(idea) && !strangerIn(idea, known) ? [idea] : []
        } catch { return [] }
      })
      const different = [...new Map(good.map((i) => [i.toLowerCase(), i])).values()]
      // Three or more, or try again; on the last try even one is better than none.
      if (different.length < (++tries < 3 ? SHOWN : 1)) throw new Error(`only ${different.length} of the ideas could be used`)
      return different.slice(0, PROPOSED)
    },
  })

  const next = nextSection(book, section.id)
  const questions: Record<string, PrismQuestion> = {}
  ideas.forEach((_, i) => {
    // Asked this way round, Prism tells a phone in Wonderland from a surprise far more clearly than "does it fit".
    questions[`idea ${i + 1} is out of place`] = {
      type: 'noul',
      instructions: `Does idea ${i + 1} bring in something that could not be part of this story at this point?`,
      criteria: {
        true: 'It names a thing or a habit from another time or world, or it goes against what the passage says has happened.',
        false: 'Everything in it could belong to this story, these people and this place, even if it would be a surprise.',
      },
    }
    if (next) questions[`idea ${i + 1} gives away`] = {
      type: 'noul',
      instructions: `Is idea ${i + 1} what really happens in "what comes next"?`,
      criteria: { true: 'The next pages tell of this same event, even in other words.', false: 'The next pages do not tell of this.' },
    }
  })
  const state = { passage, ...(next ? { 'what comes next': textOf(next) } : {}), ideas: Object.fromEntries(ideas.map((idea, i) => [`idea ${i + 1}`, idea])) }
  const { answers, step: checked } = await decide(state, questions, 'Checked each one fits the story and gives nothing away')
  named(checked, Object.fromEntries(ideas.flatMap((idea, i) => [[`idea ${i + 1} is out of place`, `${quoted(idea)} is out of place`], [`idea ${i + 1} gives away`, `${quoted(idea)} gives the story away`]])))

  const scored = ideas.map((idea, i) => ({
    idea,
    odd: answers[`idea ${i + 1} is out of place`].noul ?? 1,
    gives: next ? answers[`idea ${i + 1} gives away`].noul ?? 1 : 0,
  }))
  const kept = scored.filter((s) => s.odd < OUT_OF_PLACE && s.gives < GIVES_AWAY).sort((a, b) => a.odd - b.odd).slice(0, SHOWN)
  const left = scored.filter((s) => !kept.includes(s))
  if (left.length) checked.rejected = `Not offered: ${left.map((s) => `"${s.idea}"${s.gives >= GIVES_AWAY ? ' (it is what the book does)' : ''}`).join(', ')}`
  const trace: TraceStep[] = [step, checked]
  return { steers: kept.map((s) => s.idea), trace }
}

// A capital letter in an idea is taken to be a name. It must be one the passage or the people met so far use;
// only the first word may be capital for no other reason.
const OPENERS = new Set(['A', 'An', 'The', 'Her', 'His', 'Their', 'One', 'Two', 'Someone', 'Somebody', 'Everyone', 'Nobody', 'No', 'She', 'He', 'They', 'It', 'Another', 'Both', 'All', 'Then', 'Suddenly', 'Now', 'Soon'])
function strangerIn(idea: string, known: string): boolean {
  const capitals = new Set(known.match(/\p{Lu}[\p{L}]*/gu) ?? [])
  const small = new Set(known.match(/(?<![\p{L}])\p{Ll}[\p{L}]*/gu) ?? [])
  return (idea.match(/[\p{L}]+(?:['’]s)?/gu) ?? []).some((word, i) => {
    const bare = word.replace(/['’]s$/, '')
    if (!/^\p{Lu}/u.test(bare) || bare === 'I' || capitals.has(bare)) return false
    return !(i === 0 && (OPENERS.has(bare) || small.has(bare.toLowerCase())))
  })
}
