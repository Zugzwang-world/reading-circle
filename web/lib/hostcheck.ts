// Is a question prepared for the host good enough to be said aloud? What can be told without a model is checked in code:
// the line, whose words stand there, quotations that are word for word, the length, the language, the polite form, no
// numbers or praise, the names. What takes judgement is asked of Sarvam Prism, once for all the places of a try.
import type { TraceStep } from '../src/engine/api-types.js'
import type { Whose } from '../src/engine/host.js'
import type { LangCode } from '../src/engine/types.js'
import { isWrittenIn } from './chat.js'
import type { BookLine, Spoken } from './homework.js'
import { decide, type PrismQuestion } from './prism.js'
import { named } from './trace.js'

const MOST_WHY = 34 // words
const MOST_ASK = 16
const SURE = 0.5 // Prism: at least this sure of a fault, the place is not used

export type FriendsNote = Required<Spoken> & { place: number } // place: in the list the browser sent
export type Material = { lang: LangCode; lines: BookLine[]; said: Spoken[]; notes: FriendsNote[]; names: [string, string][] }
/** A place in the book that may be talked about. heard: the words that stand at it, by the people named. */
export type Place = { line: BookLine; whose: Whose[]; heard: { who: 'the reader' | 'a friend'; words: string }[]; why: string; ask: string }
export type Thrown = { text: string; why: string }

// ---- quotation marks ----
const LETTER = /[\p{L}\p{M}\p{N}]/u
const partOfWord = (c: string | undefined) => c !== undefined && LETTER.test(c)

/** The passages in quotation marks, single, double or curly, and the sentence with each of them taken out.
 *  An apostrophe inside a word, as in "didn't", is not a mark. open: a mark was left without its partner. */
export function quotations(text: string): { quoted: string[]; rest: string; open: boolean } {
  const letters = [...text]
  const quoted: string[] = []
  let rest = '', open = false
  for (let i = 0; i < letters.length; i++) {
    const c = letters[i], before = letters[i - 1], after = letters[i + 1]
    const double = '"“„«'.includes(c)
    const single = "'‘".includes(c) && !partOfWord(before) && after !== undefined && after.trim() !== ''
    if (double || single) {
      const end = letters.findIndex((d, j) => j > i + 1 && (double ? '"”“»'.includes(d) : "'’".includes(d) && !partOfWord(letters[j + 1])))
      if (end > i) {
        quoted.push(letters.slice(i + 1, end).join(''))
        rest += ' … '
        i = end
        continue
      }
      open = true
    } else if ('”»'.includes(c)) open = true
    // What is left: an apostrophe inside a word, or after the s of "the boys' game". Anything else has lost its partner.
    else if ("'’‘".includes(c) && !(partOfWord(before) && (partOfWord(after) || (/s/i.test(before) && after === ' ')))) open = true
    rest += c
  }
  return { quoted, rest, open }
}

const evened = (text: string) => text.normalize('NFC').replace(/[‌‍]/g, '').replace(/["“”„«»‘’‚]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase()

/** The quoted words stand word for word in these. A quotation may be cut off at its end by a comma, a stop or a danda. */
export function standsIn(quote: string, words: string): boolean {
  const wanted = evened(quote).replace(/[.,।॥…' ]+$/, '')
  if (!wanted) return false
  const exact = wanted.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(?<![\\p{L}\\p{M}\\p{N}]|\\p{L}')${exact}(?![\\p{L}\\p{M}\\p{N}]|'\\p{L})`, 'u').test(evened(words))
}

// ---- the small rules ----
// तू, तुम and their forms. तूफ़ान and तेरह are other words.
const FAMILIAR = /(?<![\p{L}\p{M}])(?:तू(?:ने)?(?![\p{L}\p{M}])|तुम|तुझ|तेर[ाीे](?![\p{L}\p{M}]))/u
export const isFamiliar = (lang: LangCode, text: string) => lang === 'hi-IN' && FAMILIAR.test(text.normalize('NFC'))

const PRAISE = [
  /\b(great|good|wonderful|excellent|brilliant|amazing|insightful|lovely|beautiful|interesting|thoughtful|nice)\s+(point|thought|question|observation|insight|reflection|way)\b/i,
  /\bwell (said|noticed|put)\b/i,
  /(?<![\p{L}\p{M}])(बढ़िया|शानदार|बेहतरीन|(बहुत )?(अच्छा|अच्छी|सुंदर|गहरा|गहरी) (सवाल|प्रश्न|विचार|सोच|टिप्पणी|अवलोकन))/u,
]
export const praises = (text: string) => PRAISE.some((one) => one.test(text.normalize('NFC')))

// "friend 1", "line 47" or "[3]". In other scripts too: a number that neither the line nor anybody's words hold.
export function countsPeopleOrLines(text: string, sources: string[]): boolean {
  if (/\b(friend|line|reader)\s*#?\s*\d/i.test(text) || /[[(]\s*\p{Nd}+\s*[\])]/u.test(text)) return true
  const theirs = new Set(sources.flatMap((s) => s.match(/\p{Nd}+/gu) ?? []))
  return (text.match(/\p{Nd}+/gu) ?? []).some((number) => !theirs.has(number))
}

// The same consonants once vowel signs and the sounds that are easily mistaken for one another are evened out.
const PLAIN: Record<string, string> = { ट: 'त', ठ: 'थ', ड: 'द', ढ: 'ध', ण: 'न', श: 'स', ष: 'स', व: 'ब' }
const bones = (word: string) => [...word.normalize('NFD').replace(/\p{M}/gu, '')].map((c) => PLAIN[c] ?? c).join('')

/** A name of the book left in English letters, or written nearly but not quite as our table has it. */
export function misspells(lang: LangCode, text: string, names: [string, string][]): boolean {
  if (lang === 'en-IN') return false
  const words = text.normalize('NFC').match(/[\p{L}\p{M}]+/gu) ?? []
  return names.some(([english, spelt]) => {
    const stem = spelt.normalize('NFC').replace(/\p{M}+$/u, '') // a suffix may take the place of the last vowel sign
    return new RegExp(`\\b${english}\\b`, 'i').test(text) || (bones(spelt).length >= 3 && words.some((w) => !w.startsWith(stem) && bones(w) === bones(spelt)))
  })
}

const plainWords = (text: string) => new Set(text.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [])
export function alike(a: string, b: string): boolean {
  const x = plainWords(a), y = plainWords(b)
  const shared = [...x].filter((w) => y.has(w)).length
  return shared / (x.size + y.size - shared) >= 0.75
}

const wordsIn = (text: string) => text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length
const oneLine = (value: unknown) => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '')

// ---- one place, as a model gave it ----

/** The place, or an Error that says in plain words why it will not do. taken: the places already chosen. */
export function checkPlace(raw: unknown, from: Material, taken: Place[]): Place {
  const given = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>
  const why = oneLine(given.why), ask = oneLine(given.ask)
  const fail = (reason: string): never => { throw new Error(reason) }

  const n = Number(String(given.line_number).match(/\d+/)?.[0])
  const line = from.lines.find((l) => l.n === n) ?? fail('it pointed to a line that is not there')
  if (taken.some((p) => p.line === line)) fail('it used the same line twice')

  // Only people whose words stand at this line. Anyone else in the list is left out. A model may give a list, or one
  // string such as "friend 3, friend 4".
  const people = new Map<Whose, Place['heard']>()
  for (const one of [given.whose].flat().join(' ').match(/\breader\b|\bfriend[\s_#]*\d+/gi) ?? []) {
    if (/^reader$/i.test(one)) {
      const theirs = from.said.filter((s) => s.line === line).map((s) => ({ who: 'the reader' as const, words: s.text }))
      if (theirs.length) people.set('reader', theirs)
    }
    const note = from.notes[Number(/\d+/.exec(one)?.[0]) - 1]
    if (note?.line === line) people.set(note.place, [{ who: 'a friend', words: note.text }])
  }
  if (!people.size) fail('nobody it named has words at that line')
  const heard = [...people.values()].flat()

  if (!/\p{L}.*\p{L}/u.test(why) || !/\p{L}.*\p{L}/u.test(ask)) fail('it had no words in it')
  if (wordsIn(why) > MOST_WHY || why.length > 400) fail('it was too long')
  if (wordsIn(ask) > MOST_ASK || ask.length > 200) fail('the question was too long')

  const sources = [line.text, ...heard.map((h) => h.words)]
  const parts = [quotations(why), quotations(ask)]
  if (parts.some((p) => p.open)) fail('it left a quotation mark open')
  if (parts.some((p) => p.quoted.some((q) => !sources.some((words) => standsIn(q, words))))) fail('it quoted words that nobody there had said')

  const [ours, asked] = parts.map((p) => p.rest.trim())
  if (/[?？]$/.test(ours)) fail('the sentence before the question was a question')
  if (ask.split('?').length !== 2 || !/\?["”’']?$/.test(ask)) fail('it did not ask exactly one question')
  if (!isWrittenIn(from.lang, ours) || !isWrittenIn(from.lang, asked)) fail('it was not in the reader’s language')
  const own = `${ours} ${asked}`
  if (isFamiliar(from.lang, own)) fail('it did not use the polite form')
  if (countsPeopleOrLines(own, sources)) fail('it spoke of a friend or a line by number')
  if (praises(own)) fail('it praised instead of listening')
  if (misspells(from.lang, own, from.names)) fail('it did not spell a name as it should')
  if (taken.some((p) => alike(p.ask, ask))) fail('it asked the same thing twice')

  return { line, whose: [...people.keys()], heard, why, ask }
}

// ---- what takes judgement ----

const LETTERS = 'ABCDEFGH'
const FAULTS: [name: string, why: string, question: (at: string) => string][] = [
  ['adds something', 'it may say more than the book or the notes do',
    (at) => `Does why or ask in ${at} speak of a person, a thing or an event that is neither in book nor in words_at_the_line of ${at}?`],
  ['says more than was said', 'it may say more than the person said',
    (at) => `Does why in ${at} say that somebody felt, thought or said something that words_at_the_line of ${at} do not say?`],
  ['says what it means', 'it says what the book means or who is right',
    (at) => `Does why or ask in ${at} say what the book or the line means, what it teaches, or who is right?`],
  ['tests you', 'it asks what happened, not what you felt',
    (at) => `Is ask in ${at} a quiz about what happens in book, with one correct answer to be found there, instead of a question about what the reader felt, thinks or would have done?`],
]
const DIFFER = (at: string): PrismQuestion => ({
  type: 'noul',
  instructions: `Do the words in words_at_the_line of ${at} show two people who see this line of the book differently?`,
  criteria: { true: 'They feel about it or judge it in different ways, so that one could answer the other.', false: 'They say much the same, or speak of different things.' },
})
const NTH = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth']

/** What Prism finds in each place: a fault, and whether two people saw its line differently. One call for them all.
 *  faults: false asks only the second, for places that were checked before. */
export async function askPrism(lines: BookLine[], places: Place[], faults = true): Promise<{ found: { fault?: string; differ: boolean }[]; step?: TraceStep }> {
  const at = (i: number) => `point_${LETTERS[i]}`
  const questions: Record<string, PrismQuestion> = {}
  places.forEach((place, i) => {
    if (faults) for (const [name, , question] of FAULTS) questions[`${LETTERS[i]}: ${name}`] = { type: 'noul', instructions: question(at(i)) }
    if (place.whose.length > 1) questions[`${LETTERS[i]}: differ`] = DIFFER(at(i))
  })
  if (!Object.keys(questions).length) return { found: places.map(() => ({ differ: false })) }

  const state = {
    book: lines.map((l) => l.text),
    ...Object.fromEntries(places.map((p, i) => [at(i), { line_of_the_book: p.line.text, words_at_the_line: p.heard.map((h) => `${h.who}: ${h.words}`), why: p.why, ask: p.ask }])),
  }
  const { answers, step } = await decide(state, questions, faults ? 'Checked each question against the book and the notes' : 'Looked for a line that two people saw differently')
  named(step, Object.fromEntries(places.flatMap((_, i) => [...FAULTS.map(([name]) => name), 'differ']
    .map((name) => [`${LETTERS[i]}: ${name}`, `${NTH[i]} place ${name === 'differ' ? 'is seen two ways' : name}`]))))
  // Silence is taken as a fault, and as no difference.
  const found = places.map((place, i) => ({
    fault: faults ? FAULTS.find(([name]) => (answers[`${LETTERS[i]}: ${name}`].noul ?? 1) >= SURE)?.[1] : undefined,
    differ: place.whose.length > 1 && (answers[`${LETTERS[i]}: differ`].noul ?? 0) >= SURE,
  }))
  return { found, step }
}
