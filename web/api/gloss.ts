// POST /api/gloss { book, section, lineId, lang }
// For a story read in its own language: every word of one line with its small meaning, the line as a whole,
// and what someone who grew up with it hears in it, when there is something to hear.
// Sarvam 105B proposes, code checks that no word is missing, and Prism checks what the words are said to mean.
// The helping words of the language (of, is, in) and the family's names come from a list of our own.
// Whatever does not pass is left out, and the reply says so.
import type { TraceStep } from '../src/engine/api-types.js'
import { numberedLines } from '../src/engine/lines.js'
import type { LangCode } from '../src/engine/types.js'
import { asSounded } from '../src/moments/language/asSounded.js'
import type { Opened } from '../src/moments/language/opened.js'
import { smallWord } from '../src/moments/language/smallWords.js'
import { splitWords } from '../src/moments/language/splitWords.js'
import { askJson, isWrittenIn, realText } from '../lib/chat.js'
import { decide, type PrismAnswer, type PrismQuestion } from '../lib/prism.js'
import { Problem, englishName, findSection, readJson, readLang, readText, serve } from '../lib/request.js'
import { CACHE_FOR_A_DAY, isLeftAsItWas, json, translateLines } from '../lib/sarvam.js'
import { remember } from '../lib/trace.js'

// How sure Prism must be before a reader sees something as true.
const SURE_OF_A_WORD = 0.6
const LOOK_AGAIN = 0.75 // below this a word gets a second look, and the version Prism is surer of is kept
const SURE_OF_THE_LINE = 0.6
const SURE_OF_A_CLAIM = 0.7
const PLAIN_ENOUGH = 0.35 // above this, a line is left to mean what it says
const NOT_SURE = '?' // what 105B writes for a word it cannot place

const SYSTEM = [
  'You help someone read a story in a language they did not grow up with. You explain one line of it in English. You never guess.',
  '"words": one row for every numbered word, in the same order: [its number, the word copied exactly, its small meaning in this line].',
  'A small meaning is one to three plain English words, such as "in", "are", "his". Only a word with no English word of its own gets its job in brackets instead, such as "(adds stress)".',
  'The same word can mean he or she, his or her, one or many: decide from the lines before.',
  `If a word looks misspelt or you do not know it, its small meaning is "${NOT_SURE}".`,
  '"more": the expressions in the line that a learner cannot understand even when they know each word: an idiom, a proverb, a name from legend, a custom, a curse or tease, a form of respect.',
  'Give at most two. "copied": the expression exactly as it stands in the line. "readings": three different things it might mean here, the likeliest first, each one full sentence in good English that begins with the expression in quotation marks and says what it really comes to, not the same words again. Add no facts of your own.',
  'When a word is echoed by a rhyme that means nothing by itself (चाय-वाय), the echo waves the thing away: "tea and all that".',
  'Most lines are plain. A plain line, or one with only a simple comparison or description, has an empty "more".',
  '"whole": the whole line in good natural English, as a careful translator would write it, with nothing left out and nothing added. Where an expression means more than its words, give what it really means here. Get right who does what, and whose is whose.',
  'Reply in JSON with exactly these three fields.',
].join(' ')

const EXAMPLE = {
  user: 'Story: "An example" (Hindi)\nLines before: माँ ने दरवाज़ा खोला।\nTHE LINE: बेटे को देखते ही उसकी आँखें भर आईं।\nLines after: वह कुछ बोल न सकी।\n\nIts 8 words, numbered: 1 बेटे 2 को 3 देखते 4 ही 5 उसकी 6 आँखें 7 भर 8 आईं',
  reply: {
    words: [
      [1, 'बेटे', 'son'], [2, 'को', '(to whom)'], [3, 'देखते', 'seeing'], [4, 'ही', '(just, only)'],
      [5, 'उसकी', 'her'], [6, 'आँखें', 'eyes'], [7, 'भर', 'full'], [8, 'आईं', 'came'],
    ],
    more: [{
      copied: 'आँखें भर आईं',
      readings: [
        '"Eyes coming full" is the everyday way to say that she was suddenly close to tears.',
        '"Eyes coming full" says that she had seen all she wanted to see.',
        '"Eyes coming full" says that she was very sleepy.',
      ],
    }],
    whole: 'The moment she saw her son, her eyes filled with tears.',
  },
}

type Claim = { copied: string; readings: string[] }
type Proposed = { means: string[]; whole: string; claims: Claim[] }

export default serve({
  POST: async (request) => {
    const body = await readJson(request)
    const { book, section } = findSection(body.book, body.section)
    const lineId = readText(body.lineId, 'line', 40)
    const lang = readLang(body.lang)
    const lines = numberedLines(section)
    const at = lines.findIndex((l) => l.id === lineId)
    if (at < 0) throw new Problem(404, 'That line is not in this section.')

    const line = lines[at].text
    const before = lines.slice(Math.max(0, at - 10), at).map((l) => l.text).join(' ')
    const after = lines.slice(at + 1, at + 3).map((l) => l.text).join(' ')
    const from = `${book.title}" (${englishName(book.language)})`

    // Every line has one answer, the same for all readers, so each is asked for once and then only carried across.
    const where = `opened-line/${book.id}/${section.id}/${lineId}`
    const english = () => remember(`${where}/en-IN`, () => open(`Story: "${from}`, book.language, line, before, after))
    const reply = lang === 'en-IN' ? await english() : await remember(`${where}/${lang}`, async () => carry(await english(), lang))
    return json(reply, 200, CACHE_FOR_A_DAY)
  },
})

type Scored = { means: string; p: number }
type Checked = { words: Scored[]; whole: Scored; claims: { copied: string; reading: string }[]; plain: number; step: TraceStep }

async function open(story: string, language: LangCode, line: string, before: string, after: string): Promise<Opened> {
  const words = splitWords(line).map((w) => w.text)
  const known = words.map((_, i) => smallWord(words, i, language))
  const family = words.flatMap((w, i) => (known[i] && !known[i].startsWith('(') ? [`${w} is "${known[i]}"`] : []))
  const state = { before, line, after }
  const task = [
    story,
    `Lines before: ${before || '(this is the first line)'}`,
    `THE LINE: ${line}`,
    `Lines after: ${after || '(this is the last line)'}`,
    '',
    `Its ${words.length} words, numbered: ${words.map((w, i) => `${i + 1} ${w}`).join(' ')}`,
    family.length > 0 ? `Sure already: ${family.join('; ')}` : '',
  ].join('\n')

  const first = await propose(task, line, words, 'Gave every word of the line its small meaning')
  let best = await check(first.value, words, known, state)
  const trace = [first.step, best.step]
  const doubts = doubtsIn(best, words)
  if (doubts.length > 0) {
    // One more try, told exactly what did not pass. For each part, the version Prism is surer of is kept.
    const again = await propose(`${task}\n\nAn earlier try was not sure of these, so think again about them: ${doubts.join('; ')}`, line, words, 'Looked again at what did not pass')
    const second = await check(again.value, words, known, state)
    trace.push(again.step, second.step)
    best = better(best, second)
  }

  // What a line hints at is only worth saying when the line itself was understood.
  const plain = best.plain >= PLAIN_ENOUGH
  const understood = best.whole.p >= SURE_OF_THE_LINE
  const claims = plain || !understood ? [] : best.claims
  const held = best.words.flatMap((w, i) => (w.p < SURE_OF_A_WORD ? [`${words[i]} "${w.means}" ${w.p.toFixed(2)}`] : []))
  if (!understood) held.push(`"${best.whole.means}" ${best.whole.p.toFixed(2)}`)
  if (held.length > 0) trace[trace.length - 1] = { ...trace[trace.length - 1], rejected: `Not shown, because Prism was not sure: ${held.join(', ')}` }
  return {
    words: words.map((word, i) => ({ word, means: best.words[i].p >= SURE_OF_A_WORD ? best.words[i].means : '' })),
    literal: understood ? best.whole.means : '',
    meaning: claims.map((c) => c.reading).join(' '),
    about: claims[0]?.copied ?? '',
    more: claims.length > 0 ? 'shown' : plain && understood ? 'plain' : 'unsure',
    trace,
  }
}

const propose = (task: string, line: string, words: string[], did: string) => askJson<Proposed>({
  system: SYSTEM,
  example: EXAMPLE,
  user: task,
  did,
  temperature: 0.2,
  maxTokens: 400 + words.length * 40,
  check: (raw) => {
    const whole = raw.whole === NOT_SURE ? '' : realText(raw.whole, 'whole line', 700)
    if (whole && !isWrittenIn('en-IN', whole)) throw new Error('the whole line was not in English')
    const means = everyWord(raw.words, words)
    sameOwner(means, whole)
    return { means, whole, claims: readClaims(raw.more, line) }
  },
})

function doubtsIn(checked: Checked, words: string[]): string[] {
  const wrong = checked.words.flatMap((w, i) => (w.p < LOOK_AGAIN ? [words[i]] : []))
  if (checked.whole.p < SURE_OF_THE_LINE) wrong.push(`whether the line really says "${checked.whole.means}"`)
  if (checked.plain < PLAIN_ENOUGH && checked.claims.length === 0) wrong.push('what a learner would not understand in it, for "more"')
  return wrong
}

const surer = (a: Scored, b: Scored) => (b.p > a.p ? b : a)
const better = (a: Checked, b: Checked): Checked => ({
  ...a, words: a.words.map((w, i) => surer(w, b.words[i])), whole: surer(a.whole, b.whole), claims: a.claims.length > 0 ? a.claims : b.claims,
})

// The promise of this screen, kept by code: one small meaning for every word of the line, in order, or the reply is thrown away.
function everyWord(raw: unknown, words: string[]): string[] {
  const rows = Array.isArray(raw) ? raw : []
  if (rows.length !== words.length) throw new Error(`it gave ${rows.length} of the line's ${words.length} words`)
  let slips = 0
  return rows.map((row, i) => {
    const [n, copied, means] = Array.isArray(row) ? row.map((cell) => String(cell ?? '').trim()) : []
    // It may write आई for the book's आयी. The number and the sound still say which word it means.
    // One slip in copying a long line is let through: with the count and every other word right it cannot have lost its place,
    // and Prism still checks the meaning against the word as the book has it.
    const wrote = asSounded(bare(copied)) === asSounded(bare(words[i]))
    if (Number(n) !== i + 1 || (!wrote && ++slips > words.length / 12)) throw new Error(`word ${i + 1} should be ${words[i]}`)
    if (means === NOT_SURE) return ''
    if (!means || means.length > 60 || !isWrittenIn('en-IN', means)) throw new Error(`${words[i]} had no small meaning in English`)
    return means.replace(/,? or \(.*$/, '') // "news, or (knows)": the first is the meaning, the rest is a habit
  })
}
// Hindi has one word for "his" and "her". The sentence has to choose, so Prism is asked separately whom the word points to.
const ONE_PERSON = /^(उसका|उसकी|उसके|उसे|उसने|उसको)$/
const inSentence = (whole: string): 'him' | 'her' | undefined => {
  const him = /\b(he|him|his)\b/i.test(whole)
  const her = /\b(she|her|hers)\b/i.test(whole)
  return him === her ? undefined : him ? 'him' : 'her'
}

// उसके is "his" and "her", and the model can say one in the list and the other in the sentence. Then neither can be trusted.
function sameOwner(means: string[], whole: string) {
  const said = (word: string, text: string) => new RegExp(`\\b${word}\\b`, 'i').test(text)
  const list = means.join(' ')
  for (const [one, other] of [['his', 'her'], ['her', 'his']]) {
    if (said(one, list) && !said(other, list) && said(other, whole) && !said(one, whole)) throw new Error(`the words say "${one}" and the whole line says "${other}"`)
  }
}

const bare = (word = '') => word.normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]/gu, '')

// A reading that only repeats the expression in quotation marks explains nothing.
const afterItsQuote = (reading: string) => reading.replace(/^["“][^"”]*["”]/, '').trim()

// Only expressions that really stand in the line, each with the things it might mean.
function readClaims(raw: unknown, line: string): Claim[] {
  return (Array.isArray(raw) ? raw : [])
    .map((c) => ({
      copied: String(c?.copied ?? '').trim(),
      readings: (Array.isArray(c?.readings) ? c.readings : []).map((r: unknown) => String(r ?? '').trim())
        .filter((r: string) => r.length < 400 && afterItsQuote(r).split(/\s+/).length > 3),
    }))
    .filter((c) => c.copied && c.readings.length > 0 && line.normalize('NFC').includes(c.copied.normalize('NFC')))
    .slice(0, 2)
}

const KINDS = {
  plain: 'The line means just what its words say. A learner who knows each word understands all of it.',
  saying: 'It holds an idiom, a proverb or a picture in words, whose real meaning is not what the words say one by one.',
  tone: 'It holds a word chosen for its tone: a curse, a tease, an endearment, a mocking echo word.',
  respect: 'It holds a form of address or respect that says how two people stand to each other.',
  custom: 'It names a custom, a festival, a belief or a figure from legend that a person from elsewhere would need explained.',
}

// True when the sentence says "her" and Prism is fairly sure it is "him", or the other way round.
const opposite = (person: 'him' | 'her', answer: PrismAnswer) => (answer.probabilities?.[person === 'him' ? 'her' : 'him'] ?? 0) >= 0.6

// One call to Prism, with a question for every word, one for the whole line, one for what kind of line it is,
// and one for each expression: which of its possible meanings is right here, if any.
async function check({ means, whole, claims }: Proposed, words: string[], known: (string | undefined)[], state: object): Promise<Checked> {
  const questions: Record<string, PrismQuestion> = {
    kind: { type: 'choice', instructions: 'What is there to explain in "line", for someone learning the language?', criteria: KINDS },
    whole: { type: 'noul', instructions: `Is this a right and complete English version of "line"? ${whole}` },
  }
  const pointer = words.find((w) => ONE_PERSON.test(w))
  const person = pointer && inSentence(whole)
  if (person) questions.person = {
    type: 'choice',
    instructions: `Read "before", then "line". Whom does ${pointer} point to in "line"?`,
    criteria: { him: 'a man or a boy', her: 'a woman or a girl', other: 'several people, a thing, or it cannot be told' },
  }
  words.forEach((word, i) => {
    if (means[i] && !known[i]) questions[`word ${i + 1}`] = {
      type: 'noul',
      instructions: `In "line", word ${i + 1} is ${word}. Is this its meaning or its job there: ${means[i]}`,
    }
  })
  claims.forEach((claim, i) => {
    claim.readings.forEach((reading, n) => {
      questions[`claim ${i + 1}, reading ${n + 1}`] = { type: 'noul', instructions: `Is this true of ${claim.copied} in "line", and does the story around it bear it out? ${reading}` }
    })
    questions[`claim ${i + 1}`] = {
      type: 'choice',
      instructions: `What does ${claim.copied} mean in "line"?`,
      criteria: { ...Object.fromEntries(claim.readings.map((r, n) => [`reading ${n + 1}`, r])), none: 'None of these is right, or it cannot be told.' },
    }
  })
  const { answers, step } = await decide(state, questions, 'Checked every word, the whole line and each claim against the story')

  const sure = (id: string) => answers[id]?.noul ?? 0
  // A reading is shown when Prism finds it true by itself, and nearly all its weight is on readings it finds true.
  const good = claims.flatMap((claim, i) => {
    const weight = (n: number) => answers[`claim ${i + 1}`].probabilities?.[`reading ${n + 1}`] ?? 0
    const right = claim.readings.map((reading, n) => ({ reading, n })).filter(({ n }) => sure(`claim ${i + 1}, reading ${n + 1}`) >= SURE_OF_A_CLAIM)
    const together = right.reduce((sum, { n }) => sum + weight(n), 0)
    right.sort((a, b) => weight(b.n) - weight(a.n))
    return together >= SURE_OF_A_CLAIM ? [{ copied: claim.copied, reading: right[0].reading }] : []
  })
  const plain = answers.kind.probabilities?.plain ?? 0
  // Forty numbers would bury the four a reader can use.
  const checkedWords = Object.keys(questions).filter((id) => id.startsWith('word ')).map(sure)
  const numbers = {
    'words checked': checkedWords.length,
    'least sure word': Math.min(1, ...checkedWords),
    'the whole line is right': sure('whole'),
    'it means just what it says': plain,
  }
  return {
    words: means.map((m, i) => (known[i] ? { means: known[i], p: 1 } : { means: m, p: sure(`word ${i + 1}`) })),
    whole: { means: whole, p: person && opposite(person, answers.person) ? 0 : sure('whole') },
    claims: good,
    plain,
    step: { ...step, numbers },
  }
}

// The explanation is written and checked in English, then carried into the reader's language.
async function carry(reply: Opened, lang: LangCode): Promise<Opened> {
  const texts = [reply.literal, reply.meaning, ...reply.words.map((w) => w.means)]
  const full = texts.filter(Boolean)
  const carried = await translateLines(full, 'en-IN', lang, 'Carried the explanation into your language')
  const next = (text: string) => (text ? carried.texts[full.indexOf(text)] : '')
  const trace: TraceStep[] = [...reply.trace, carried.step]
  let meaning = next(reply.meaning)
  if (meaning && isLeftAsItWas(meaning, lang)) {
    // It begins with words of the story, and can come back whole because it looks translated already. The page shows those words above it.
    const again = await translateLines([reply.meaning.replace(/^["“][^"”]*["”]/, 'This')], 'en-IN', lang, 'Carried what the line means once more, without its first words')
    trace.push(again.step)
    meaning = isLeftAsItWas(again.texts[0], lang) ? '' : again.texts[0]
  }
  return { ...reply, literal: next(reply.literal), meaning, more: reply.more === 'shown' && !meaning ? 'unsure' : reply.more, words: reply.words.map((w) => ({ word: w.word, means: next(w.means) })), trace }
}
