// A book's page in another language, line by line, so that every line keeps its id.
// Sarvam Translate does the page. Prism compares every line with its original, and a line that says something else,
// or has English letters left in it, is written again by Sarvam 105B, which sees the lines around it.
// Of the two, the reader gets the one Prism is surer of. When it still doubts that one, the page says so at the line.
import type { TraceStep } from '../src/engine/api-types.js'
import { numberedLines, type NumberedLine } from '../src/engine/lines.js'
import type { Book, LangCode, Line, Section } from '../src/engine/types.js'
import { askJson, isWrittenIn } from './chat.js'
import { namesUsed } from './names.js'
import { decide, type PrismQuestion } from './prism.js'
import { englishName } from './request.js'
import { batchesOf, inParallel, translateLines } from './sarvam.js'
import { cut, remember, named, quoted } from './trace.js'

const DIFFERS_AT = 0.5 // at least this sure that a line says something else: it is written again

const SYSTEM = [
  'You are a fine translator of books into Indian languages. Your page reads as if it had been written in that language, in the words people really use, and says exactly what the book says.',
  'The page comes as numbered lines, and you are told which of them to translate. Give back each of those under its own number. A line may stop in the middle of what somebody is saying: stop there too, and never join two lines or move words from one to another.',
  'Leave nothing out, add nothing and explain nothing. Keep every "not", who does what to whom, and whether each person is a man or a woman.',
  'Put spoken words between “ and ”.',
  'Reply in JSON: {"lines": [{"n": 1, "text": "..."}, {"n": 2, "text": "..."}]}',
].join(' ')

const EXAMPLE = {
  user: [
    'From English into Hindi. The one who says "I" is a woman.',
    '[4] I ran to the gate.',
    '[5] “You are late,” said my uncle, laughing. “Never mind.',
    '[6] Come in and eat!”',
    'Translate these lines: 5, 6',
  ].join('\n'),
  reply: { lines: [
    { n: 5, text: '“तुमने देर कर दी,” मामा ने हँसते हुए कहा। “कोई बात नहीं।' },
    { n: 6, text: 'अंदर आओ और खाना खाओ!”' },
  ] },
}

// The same the other way round. Shown only English into Hindi, it answered in Hindi when the page was to be English.
const EXAMPLE_INTO_ENGLISH = {
  user: [
    'From Hindi into English. The one who says "I" is a woman.',
    '[4] मैं दौड़कर फाटक तक गई।',
    '[5] “तुमने देर कर दी,” मामा ने हँसते हुए कहा। “कोई बात नहीं।',
    '[6] अंदर आओ और खाना खाओ!”',
    'Translate these lines: 5, 6',
  ].join('\n'),
  reply: { lines: [
    { n: 5, text: '“You are late,” said my uncle, laughing. “Never mind.' },
    { n: 6, text: 'Come in and eat!”' },
  ] },
}

type Page = { lines: Record<string, string>; unsure: string[]; trace: TraceStep[] }

/** With onlyLine, just the batch that holds that line, from the same memory as the page, so the line a reader hears is the line they see. */
export async function translateSection(book: Book, section: Section, lang: LangCode, onlyLine?: string): Promise<Page> {
  if (lang === book.language) return { lines: Object.fromEntries(numberedLines(section).map((l) => [l.id, l.text])), unsure: [], trace: [] }
  const wanted = batchesOf(section).map((batch, i) => ({ batch, i })).filter(({ batch }) => !onlyLine || batch.some((l) => l.id === onlyLine))
  const done = await inParallel(wanted, ({ batch, i }) => remember(`translate/${book.id}/${section.id}/${lang}/${i}`, () => carry(book, batch, lang)))
  return { lines: Object.assign({}, ...done.map((d) => d.lines)), unsure: done.flatMap((d) => d.unsure), trace: done.flatMap((d) => d.trace) }
}

/** One line as it stood on the reader's page. In a book read to learn its language, it stays in that language. */
export async function inTheirLanguage(book: Book, line: Line & { section: Section }, lang: LangCode): Promise<{ text: string; trace: TraceStep[] }> {
  if (lang === book.language || book.kind === 'language') return { text: line.text, trace: [] }
  try {
    const { lines, trace } = await translateSection(book, line.section, lang, line.id)
    return { text: lines[line.id] ?? line.text, trace }
  } catch {
    return { text: line.text, trace: [] } // the book's own words are always right
  }
}

async function carry(book: Book, batch: NumberedLine[], lang: LangCode): Promise<Page> {
  const which = batch.length === 1 ? `line ${batch[0].n}` : `lines ${batch[0].n} to ${batch[batch.length - 1].n}`
  const { texts, step } = await translateLines(batch.map((l) => l.text), book.language, lang, `Translated ${which}`, book.teller)
  const page = new Map(batch.map((l, i) => [l.id, curly(texts[i])]))
  const trace = [step]
  const unsure = new Set<string>()
  // Scripture stays with the model that keeps closest to the words.
  if (book.kind !== 'scripture') {
    try {
      await repair(book, batch, lang, page, unsure, trace)
    } catch (err) {
      // What went wrong, never the page. The reader still gets every line, as it was first translated.
      console.error(err instanceof Error ? err.message : err)
    }
  }
  return { lines: Object.fromEntries(page), unsure: [...unsure], trace }
}

async function repair(book: Book, batch: NumberedLine[], lang: LangCode, page: Map<string, string>, unsure: Set<string>, trace: TraceStep[]) {
  const first = await differs(batch, page, 'Compared every line with the original')
  trace.push(first.step)
  const wrong = batch.filter((l) => first.sure(l) >= DIFFERS_AT || strayLetters(page.get(l.id)!, l.text, lang))
  if (wrong.length === 0) return
  for (const l of wrong) unsure.add(l.id) // until a new line passes, and still if none comes
  first.step.rejected = cut(`Not close enough: ${wrong.map((l) => `“${page.get(l.id)}”`).join(', ')}`)

  const names = namesUsed(batch.map((l) => l.text).join('\n'), lang)
  const { value: again, step } = await askJson({
    did: wrong.length === 1 ? 'Wrote one line again' : `Wrote ${wrong.length} lines again`,
    system: SYSTEM,
    example: lang === 'en-IN' ? EXAMPLE_INTO_ENGLISH : EXAMPLE,
    user: [
      `From ${englishName(book.language)} into ${englishName(lang)}.${book.teller ? ` The one who says "I" is a ${book.teller}.` : ''}`,
      ...(names.length > 0 ? [`Write the names so: ${names.map(([name, spelt]) => `${name} = ${spelt}`).join(', ')}.`] : []),
      ...batch.map((l) => `[${l.n}] ${curly(l.text)}`),
      `Translate these lines: ${wrong.map((l) => l.n).join(', ')}`,
    ].join('\n'),
    temperature: 0.2,
    maxTokens: 300 + wrong.reduce((sum, l) => sum + l.text.length, 0) * 3, // now and then it runs on and on; this stops it early
    tries: 2,
    check(raw) {
      const rows = new Map((Array.isArray(raw.lines) ? raw.lines : []).map((row) => [Number(row?.n), row?.text]))
      const usable = new Map(wrong.flatMap((l) => {
        const text = rows.get(l.n)
        return typeof text === 'string' && isWrittenIn(lang, text) && !strayLetters(text, l.text, lang) ? [[l.id, text.trim()] as const] : []
      }))
      if (usable.size === 0) throw new Error(`none of it was in ${englishName(lang)}, line by line`)
      return usable
    },
  })
  step.input = cut(wrong.map((l) => l.text).join(' '))
  step.output = cut([...again.values()].join(' '))
  trace.push(step)

  const second = await differs(wrong.filter((l) => again.has(l.id)), again, 'Compared the new lines with the original')
  trace.push(second.step)
  for (const l of wrong) {
    const better = again.get(l.id)
    if (better && (second.sure(l) < first.sure(l) || strayLetters(page.get(l.id)!, l.text, lang))) {
      page.set(l.id, better)
      if (second.sure(l) < DIFFERS_AT) unsure.delete(l.id)
    }
  }
}

// For each line, how sure Prism is that the translation says something else.
async function differs(lines: NumberedLine[], translated: Map<string, string>, did: string) {
  const questions: Record<string, PrismQuestion> = Object.fromEntries(lines.map((l) => [`line ${l.n} says something else`, {
    type: 'noul',
    instructions: `Does "line ${l.n}" of the translation say something else than "line ${l.n}" of the original?`,
    criteria: {
      true: 'It carries words that belong to another line, or leaves out or adds something that matters, loses a "not", or changes who does what or whether somebody is a man or a woman.',
      false: 'It says the same thing, even if the words or their order are different.',
    },
  }]))
  const { answers, step } = await decide(
    { original: Object.fromEntries(lines.map((l) => [`line ${l.n}`, l.text])), translation: Object.fromEntries(lines.map((l) => [`line ${l.n}`, translated.get(l.id)!])) },
    questions,
    did,
  )
  named(step, Object.fromEntries(lines.map((l) => [`line ${l.n} says something else`, `${quoted(l.text)} came out saying something else`])))
  return { step, sure: (l: NumberedLine) => answers[`line ${l.n} says something else`].noul ?? 1 }
}

// Straight quotes inside a line break the reply's JSON now and then; curly ones do not.
const curly = (text: string) => text.replace(/"(?=[\p{L}\p{M}‘'])/gu, '“').replace(/"/g, '”')

// Now and then it slips into English letters halfway through a word ("फuries"). Only what the book itself writes so may stay: ATP, CO2.
const strayLetters = (text: string, original: string, lang: LangCode) => lang !== 'en-IN' && (text.match(/[A-Za-z]+/g) ?? []).some((word) => !original.includes(word))
