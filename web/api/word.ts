// GET /api/word?book&section&line&at&lang
// A reader stops at a word: what does it mean here, in this very line, in the reader's own language?
// at is the number of the word in the line. Sarvam 105B explains it, or the whole expression it belongs to. Code checks
// that the expression really stands in the line and holds that word. Prism checks the meaning, and that it says the same
// in the reader's language. What does not pass is thought about once more, and then the reader is told it is not sure.
// Not for scripture: there the app never says what the words mean.
import type { TraceStep, WordReply } from '../src/engine/api-types.js'
import { numberedLines } from '../src/engine/lines.js'
import type { Book, LangCode } from '../src/engine/types.js'
import { wordsOf } from '../src/engine/word-at.js'
import { askJson, isWrittenIn, realText } from '../lib/chat.js'
import { decide, type PrismQuestion } from '../lib/prism.js'
import { Problem, englishName, findSection, readLang, serve } from '../lib/request.js'
import { CACHE_FOR_A_DAY, json } from '../lib/sarvam.js'
import { forget, named, remember } from '../lib/trace.js'

const SURE = 0.6 // at least this sure of both, or it is not shown
const TRIES = 2
const LINES_BEFORE = 4

const SYSTEM = [
  'Someone is reading a story or a book and stops at one word. You tell them what it means in this line, the way a friend who knows the language well would, in one short sentence.',
  '"phrase": the word, copied exactly from the line. If it only makes sense together with the words around it, copy the whole expression instead, as short as possible and at most five words.',
  '"english": what the phrase means here, in plain English that a child of twelve knows, at most fifteen words. Say what it means in this line, not everything it can mean.',
  '"yours": the same meaning in the language the reader asked for, in everyday words. When that is English, the same as "english".',
  'Never use the word itself to explain it. For a name, say who or what it is, as far as the lines tell or everyone knows.',
  'Do not say what happens later in the story.',
  'Reply in JSON: {"phrase": "...", "english": "...", "yours": "..."}',
].join(' ')

const EXAMPLE = {
  user: 'From "The Ferry", in English. Lines before: Meera had only two coins.\nTHE LINE: The ferryman drove a hard bargain, and she paid with her comb.\nThe word: bargain\nThe reader wants it in Hindi.',
  reply: { phrase: 'drove a hard bargain', english: 'He would not lower his price and gave nothing away easily.', yours: 'वह अपनी क़ीमत पर अड़ा रहा और आसानी से नहीं माना।' },
}

export default serve({
  GET: async (_request, url) => {
    const { book, section } = findSection(url.searchParams.get('book'), url.searchParams.get('section'))
    if (book.kind === 'scripture') throw new Problem(403, 'In scripture the words are left to you and to the readers before you.')
    const lang = readLang(url.searchParams.get('lang'))
    const lines = numberedLines(section)
    const i = lines.findIndex((l) => l.id === url.searchParams.get('line'))
    if (i < 0) throw new Problem(404, 'That line is not in this section.')
    const at = Number(url.searchParams.get('at'))
    const word = Number.isInteger(at) ? wordsOf(lines[i].text)[at] : undefined
    if (!word) throw new Problem(404, 'There is no such word in that line.')
    const before = lines.slice(Math.max(0, i - LINES_BEFORE), i).map((l) => l.text).join(' ')
    const key = `word/${book.id}/${section.id}/${lines[i].id}/${at}/${lang}`
    const reply = await remember(key, () => explain(book, before, lines[i].text, at, lang))
    if (reply.means) return json(reply, 200, CACHE_FOR_A_DAY)
    forget(key) // "not sure" is said this once; the next reader who asks gets a new try
    return json(reply)
  },
})

async function explain(book: Book, before: string, line: string, at: number, lang: LangCode): Promise<WordReply> {
  const word = wordsOf(line)[at]
  const trace: TraceStep[] = []
  const ask = [
    `From "${book.title}" (${book.year}), in ${englishName(book.language)}.${before ? ` Lines before: ${before}` : ''}`,
    `THE LINE: ${line}`,
    `The word: ${word.text}`,
    `The reader wants it in ${englishName(lang)}.`,
  ].join('\n')

  let doubt = ''
  for (let attempt = 1; attempt <= TRIES; attempt++) {
    const { value, step } = await askJson({
      system: SYSTEM,
      example: EXAMPLE,
      user: doubt ? `${ask}\n\nAn earlier try was "${doubt}", and that is probably not what it means here. Think again.` : ask,
      did: attempt === 1 ? 'Said what the word means here' : 'Thought about the word once more',
      temperature: 0.2,
      maxTokens: 500,
      check(raw) {
        const phrase = expressionIn(line, at, realText(raw.phrase, 'phrase', 80))
        const english = realText(raw.english, 'meaning', 200)
        const yours = lang === 'en-IN' ? english : realText(raw.yours, 'meaning', 260)
        if (!isWrittenIn('en-IN', english)) throw new Error('the English meaning was not in English')
        if (!isWrittenIn(lang, yours)) throw new Error(`the meaning was not in ${englishName(lang)}`)
        if (bare(english) === bare(phrase)) throw new Error('it only said the word again')
        return { phrase, english, yours }
      },
    })
    const questions: Record<string, PrismQuestion> = {
      right: {
        type: 'noul',
        instructions: 'Is "meaning" what "phrase" means in this line?',
        criteria: {
          true: 'Put in the place of the phrase, it gives the line the sense it has here.',
          false: 'It is another sense of the word, or a guess, or it leaves out what matters, or it says what the whole line says and not what the phrase means.',
        },
      },
    }
    if (lang !== 'en-IN') questions.same = { type: 'noul', instructions: 'Does "meaning_for_the_reader" say the same as "meaning", in good everyday words of its own language?' }
    const { answers, step: checked } = await decide(
      { before, line, phrase: value.phrase, meaning: value.english, ...(lang === 'en-IN' ? {} : { meaning_for_the_reader: value.yours }) },
      questions,
      'Checked that meaning against the line',
    )
    const sure = Math.min(answers.right.noul ?? 0, answers.same?.noul ?? 1)
    named(checked, { right: 'it is what the word means in this line', same: `it says the same in ${englishName(lang)}` })
    trace.push(step, checked)
    if (sure >= SURE) return { word: word.text, phrase: value.phrase, means: value.yours, trace }
    checked.rejected = `Not shown, because Prism was not sure: “${value.yours}”`
    doubt = value.english
  }
  return { word: word.text, phrase: word.text, means: '', trace }
}

// What it says the reader pointed at must stand in the line, word for word, and hold the word itself. If not, it is just the word.
function expressionIn(line: string, at: number, phrase: string): string {
  const words = wordsOf(line)
  const wanted = wordsOf(phrase).map((w) => bare(w.text))
  if (wanted.length > 1 && wanted.length <= 6) {
    for (let from = Math.max(0, at - wanted.length + 1); from <= at; from++) {
      if (wanted.every((w, i) => words[from + i] && bare(words[from + i].text) === w)) return line.slice(words[from].from, words[from + wanted.length - 1].to)
    }
  }
  return words[at].text
}
const bare = (text: string) => text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N} ]/gu, '')
