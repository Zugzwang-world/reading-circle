// GET /api/steers?book&section&lang
// What could happen next, offered as choices where nobody has written any by hand. Sarvam 105B proposes six,
// plain code drops the ones that are malformed or name someone the reader has not met, and Prism keeps those
// that belong to this page, fit these people and do not give away what really comes next. At most three are shown.
import type { SteersReply, TraceStep } from '../src/engine/api-types.js'
import { nextSection } from '../src/books/index.js'
import { numberedLines } from '../src/engine/lines.js'
import type { Book, Character, Section } from '../src/engine/types.js'
import { namedAt } from '../src/moments/novel/cast.js'
import { askJson, isWrittenIn, realText } from '../lib/chat.js'
import { decide, type PrismQuestion } from '../lib/prism.js'
import { Problem, englishName, findSection, readLang, serve } from '../lib/request.js'
import { CACHE_FOR_A_DAY, json, translateLines } from '../lib/sarvam.js'
import { forget, remember, named, quoted } from '../lib/trace.js'

const PROPOSED = 6
const SHOWN = 3
const MOST_WORDS = 7
const ROUNDS = 2 // when fewer than three survive, six more are asked for, once
// Measured on the opening pages of the three long books. A phone or a spaceship came out at 0.97 out of place
// and most fair guesses under 0.6. What the next pages really tell mostly came out at 0.65 or more on "gives away".
const OUT_OF_PLACE = 0.7 // at least this sure that it does not belong here: not offered
const GIVES_AWAY = 0.5 // at least this sure that the next pages tell it: not offered
// "A surprise occurs now" fits every story, so it is never out of place. It has to be asked about by itself. Read on
// a hundred ideas, this number is good at putting them in order and too harsh as a limit, so only the emptiest go.
const ANY_STORY = 0.85 // at least this sure that it would suit any story: not offered

const SYSTEM = [
  'You help someone reading an old story guess what could happen next.',
  `You are given the part they have just read and the people they have met. Propose ${PROPOSED} different things that could happen straight after it.`,
  `Each one says who does what, briefly: four to six words, never more than ${MOST_WORDS}.`,
  'Each one starts from the moment where the passage ends, and holds one particular person or thing from the passage, so that it could belong to no other story.',
  'Choose people who are there at the end of the passage. Call them by the names written there, or by plain words such as "a servant".',
  'Never write an idea that only says that something happens, such as "a surprise occurs" or "a choice is made". Say what the surprise is.',
  'Make the six different from one another: words that are blurted out, an object put to a new use, a plan that goes wrong, a secret let slip, a refusal, somebody at the door.',
  'Keep them to the time, the place and the manners of the passage. They are your own guesses: do not retell the real book.',
  'The example is from another story: never use its names.',
  'Reply in JSON: {"ideas": ["...", "..."]}',
].join(' ')

const EXAMPLE = {
  user: 'Story: "The Ferry"\nPeople on this page: Meera, who is crossing the river; the ferryman, who takes the fares\nThe part just read:\nThe ferryman counted the coins twice. "You are one short," he said, and Meera felt her face grow hot.\n\nWrite in English.',
  reply: { ideas: ['A stranger pays the missing coin', 'Meera offers her silver comb', 'The ferryman rows back in anger', 'Meera jumps in and swims', 'The boat runs onto the sand', 'The coin falls from his sleeve'] },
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
      // By itself "Alice hides" does not say that Alice is a girl, and the verb came out wrong. So who they are goes along.
      const who = (book.characters ?? []).filter((c) => own.steers.some((idea) => namedAt(c, idea) >= 0)).map((c) => `${asPerson(c)}.`)
      const carried = await translateLines([...who, ...own.steers], book.language, lang, 'Carried the choices into your language')
      return { steers: carried.texts.slice(who.length).map((t) => t.replace(/[.!।\s]+$/u, '')), trace: [...own.trace, carried.step] }
    })
    // One choice or none is a poor draw. It is given this once and kept nowhere, so the next reader gets a new one.
    if (reply.steers.length >= 2) return json(reply, 200, CACHE_FOR_A_DAY)
    forget(`${where}/${book.language}`)
    forget(`${where}/${lang}`)
    return json(reply)
  },
})

type Scored = { idea: string; odd: number; gives: number; any: number }
const usable = (s: Scored) => s.odd < OUT_OF_PLACE && s.gives < GIVES_AWAY && s.any < ANY_STORY

// The most particular ones first, and never two that say nearly the same thing.
function pick(from: Scored[]): Scored[] {
  const chosen: Scored[] = []
  for (const s of [...from].sort((a, b) => a.any + a.odd / 2 - (b.any + b.odd / 2))) {
    if (chosen.length < SHOWN && !chosen.some((c) => alike(c.idea, s.idea))) chosen.push(s)
  }
  return chosen
}
function alike(a: string, b: string): boolean {
  const stems = (idea: string) => new Set((idea.toLowerCase().match(/[\p{L}]{4,}/gu) ?? []).map((w) => w.slice(0, 5)))
  const [x, y] = [stems(a), stems(b)]
  return [...x].filter((w) => y.has(w)).length >= 0.4 * Math.min(x.size, y.size)
}

async function think(book: Book, section: Section): Promise<SteersReply> {
  const trace: TraceStep[] = []
  let kept: Scored[] = []
  for (let round = 1; round <= ROUNDS && kept.length < SHOWN; round++) {
    try {
      const more = await propose(book, section, trace, kept.map((k) => k.idea))
      kept = pick([...kept, ...more])
    } catch (error) {
      if (!kept.length) throw error // what the first round gave is better than nothing
    }
  }
  return { steers: kept.map((s) => s.idea), trace }
}

const asPerson = (c: Character) => `${c.name}, ${c.who.charAt(0).toLowerCase()}${c.who.slice(1)}`

async function propose(book: Book, section: Section, trace: TraceStep[], already: string[]): Promise<Scored[]> {
  const textOf = (s: Section) => numberedLines(s).map((l) => l.text).join(' ')
  const passage = textOf(section)
  const soFar = book.sections.filter((s) => s.number <= section.number).map(textOf).join(' ')
  const met = (book.characters ?? []).filter((c) => namedAt(c, soFar) >= 0)
  const known = [passage, ...met.flatMap((c) => [c.name, ...(c.called ?? [])])].join(' ')

  // Whoever tells the story is there on every page, even when nobody says their name.
  const here = met.filter((c) => namedAt(c, passage) >= 0 || c.speaksIn?.includes(section.id) || /\btells\b/.test(c.who))
  const away = met.filter((c) => !here.includes(c))

  let tries = 0
  const { value: ideas, step } = await askJson({
    system: SYSTEM,
    example: EXAMPLE,
    user: [
      `Story: "${book.title}"`,
      `People on this page: ${here.map(asPerson).join('; ') || 'nobody by name'}`,
      ...(away.length ? [`People met earlier, who are not here now: ${away.map(asPerson).join('; ')}`] : []),
      `The part just read:\n${passage}`,
      `It ends here: ${numberedLines(section).slice(-3).map((l) => l.text).join(' ')}`,
      ...(already.length ? [`Already offered, so think of others: ${already.join('; ')}`] : []),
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
      const different = [...new Map(good.map((i) => [i.toLowerCase(), i])).values()].filter((i) => !already.includes(i))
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
    questions[`idea ${i + 1} suits any story`] = {
      type: 'noul',
      instructions: `Would idea ${i + 1} suit almost any story, because it says nothing particular to this passage?`,
      criteria: {
        true: 'It only says that something happens, that someone comes, speaks, chooses or feels something, without saying what is special about it here.',
        false: 'It says a particular thing that grows out of what is in this passage.',
      },
    }
    if (next) questions[`idea ${i + 1} gives away`] = {
      type: 'noul',
      instructions: `Is idea ${i + 1} what really happens in "what comes next"?`,
      criteria: { true: 'The next pages tell of this same event, even in other words.', false: 'The next pages do not tell of this.' },
    }
  })
  const state = { passage, ...(next ? { 'what comes next': textOf(next) } : {}), ideas: Object.fromEntries(ideas.map((idea, i) => [`idea ${i + 1}`, idea])) }
  const { answers, step: checked } = await decide(state, questions, 'Checked each one belongs to this page and gives nothing away')
  named(checked, Object.fromEntries(ideas.flatMap((idea, i) => [[`idea ${i + 1} is out of place`, `${quoted(idea)} is out of place`], [`idea ${i + 1} suits any story`, `${quoted(idea)} would suit any story`], [`idea ${i + 1} gives away`, `${quoted(idea)} gives the story away`]])))

  const scored = ideas.map((idea, i) => ({
    idea,
    odd: answers[`idea ${i + 1} is out of place`].noul ?? 1,
    any: answers[`idea ${i + 1} suits any story`].noul ?? 1,
    gives: next ? answers[`idea ${i + 1} gives away`].noul ?? 1 : 0,
  }))
  const dropped = scored.filter((s) => !usable(s))
  const why = (s: Scored) => (s.gives >= GIVES_AWAY ? ' (it is what the book does)' : s.any >= ANY_STORY ? ' (it would suit any story)' : ' (it does not belong here)')
  if (dropped.length) checked.rejected = `Not offered: ${dropped.map((s) => `"${s.idea}"${why(s)}`).join(', ')}`
  trace.push(step, checked)
  return scored.filter(usable)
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
