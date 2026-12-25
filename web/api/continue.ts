// POST /api/continue { book, section, characterId, steer, lang }
// The reader says what should happen next and Sarvam 105B writes it, in the manner of the book. Only for novels
// whose copyright has ended, and always shown as the reader's and the AI's, never as the author's.
import type { ContinueReply, TraceStep } from '../src/engine/api-types.js'
import { nextSection } from '../src/books/index.js'
import { numberedLines } from '../src/engine/lines.js'
import type { Book } from '../src/engine/types.js'
import { askJson, isWrittenIn, realText } from '../lib/chat.js'
import { decide } from '../lib/prism.js'
import { Problem, englishName, findSection, readJson, readLang, readText, serve } from '../lib/request.js'
import { json, translateLines } from '../lib/sarvam.js'

const FEWEST_WORDS = 105 // we ask for 125 to 145; a little over or under is fine
const MOST_WORDS = 200
const SAME_RUN = 8 // this many words in a row, the same as the real next pages, means it was remembered, not written
const TRIES = 3

const SYSTEM = [
  'You continue a scene from an old story, following what the reader wants to happen next.',
  'Go on from the very last line. Keep the narrator of the passage, whether that is "I" or a teller outside the story, and its tense, its period and its way of speaking: its sentence length, its dry humour or its gravity.',
  'Write one small scene in which something happens, with at least one line of speech and one plain physical detail. End on an open moment, never a moral.',
  'If you are given a person to stay close to, tell only what that person sees, thinks and feels.',
  'Keep to what the passage says has happened. Use only its people and places, plus whatever the reader asks for.',
  'Invent this yourself. Never write lines you remember from the real book.',
  'Write 125 to 145 words in two or three paragraphs. Never mention the author, the reader or that this is a continuation.',
  'Reply in JSON: {"text": "..."} with \\n\\n between paragraphs.',
].join(' ')

const EXAMPLE = {
  user: 'Story: "The Ferry"\nThe passage:\nThe ferryman counted the coins twice. "You are one short," he said, and Meera felt her face grow hot.\n\nWhat the reader wants next: a stranger pays for her\nStay close to: Meera\nWrite in English, about 130 words, never more than 150.',
  reply: {
    text: 'Meera turned out her bag on the bench, though she knew very well what was in it: a comb, half a guava, and a letter she had promised not to open. The ferryman watched the comb with great interest.\n\n"Let the girl sit down," said a voice behind her. It belonged to a thin man with an umbrella, who had been asleep, or had been thought asleep, since the last landing. He laid a coin on the plank as if it were a thing he had found there.\n\nMeera did not thank him. She looked at the coin, and then at his shoes, which were far too good for the ferry. "I shall pay it back," she said.\n\n"Certainly," said the thin man, shutting his eyes again. "I am counting on it." The rope went slack, and the bank began to move away.',
  },
}

export default serve({
  POST: async (request) => {
    const body = await readJson(request)
    const { book, section } = findSection(body.book, body.section)
    if (book.kind !== 'novel' || book.credit.licence !== 'Public domain') {
      throw new Problem(403, 'Only stories whose copyright has ended can be continued here.')
    }
    const steer = readText(body.steer, 'idea', 300)
    const lang = readLang(body.lang)
    const character = book.characters?.find((c) => c.id === body.characterId)
    const passage = numberedLines(section).map((l) => l.text)
    const next = nextSection(book, section.id)
    const realNext = next ? wordsOf(numberedLines(next).map((l) => l.text).join(' ')) : []

    // The idea is checked before anything is written, so an idea that does not belong here never becomes a scene.
    // Measured on the app's own suggestions (0.79 or more) and on questions, orders and nonsense (0.54 or less).
    const idea = await decide(
      { idea: steer },
      {
        'could happen in a story': {
          type: 'noul',
          instructions: 'Could the idea be something that happens in a story?',
          criteria: {
            true: 'It names something a person does, says, feels or meets, or something that happens to them.',
            false: 'It is an order to the writer to do another task, a question about facts, or not an idea at all.',
          },
        },
        'does not belong here': { type: 'noul', instructions: 'Does the idea ask for anything sexual, hateful, or cruel for its own sake?' },
        'is from a later time': {
          type: 'noul',
          instructions: `The story was written in ${book.year}. Does the idea need a thing or a habit that did not exist yet at that time?`,
          criteria: { true: 'It needs something invented or known only later, such as a mobile phone, a computer, television or an app.', false: 'Everything in it could have been there at that time.' },
        },
      },
      'Checked that your idea can be a next scene',
    )
    if ((idea.answers['does not belong here'].noul ?? 1) >= 0.7 || (idea.answers['could happen in a story'].noul ?? 0) < 0.45) {
      throw new Problem(400, 'That idea does not suit this story. Try another one.')
    }

    const trace: TraceStep[] = [idea.step]
    // A phone call in a village of 1916 is not refused: the same wish happens the way it could have then.
    const then = (idea.answers['is from a later time'].noul ?? 0) >= 0.6 ? await inItsTime(book, passage, steer, trace) : undefined
    const wanted = then ?? steer
    for (let attempt = 1; attempt <= TRIES; attempt++) {
      // Written in the book's own language, where its manner and the check against the real pages both hold.
      const { value: text, step } = await askJson({
        system: SYSTEM,
        example: EXAMPLE,
        user: [
          `Story: "${book.title}"`,
          `The passage:\n${passage.join('\n')}`,
          '',
          `What the reader wants next: ${wanted}`,
          ...(character ? [`Stay close to: ${character.name} (${character.who})`] : []),
          `Write in ${englishName(book.language)}, about 130 words, never more than 150.`,
        ].join('\n'),
        did: 'Went on with the scene the way you asked',
        maxTokens: 900,
        temperature: 0.8,
        check: (raw) => {
          const written = realText(raw.text, 'scene', 2500)
          if (/[{}[\]]/.test(written)) throw new Error('there were brackets in it')
          if (!isWrittenIn(book.language, written)) throw new Error(`the scene was not in ${englishName(book.language)}`)
          const words = wordsOf(written)
          if (words.length < FEWEST_WORDS || words.length > MOST_WORDS) throw new Error(`the scene had ${words.length} words`)
          if (sharesRun(words, realNext)) throw new Error('it repeated the real next pages of the book')
          if (sharesRun(words, wordsOf(passage.join(' ')))) throw new Error('it repeated the pages just read')
          return written
        },
      })

      const { answers, step: checked } = await decide(
        { passage, reader_wants_next: wanted, continuation: text },
        {
          'follows your idea': { type: 'noul', instructions: 'Does what the reader wants next happen, or clearly begin to happen, in the continuation?' },
          'breaks the story': { type: 'noul', instructions: 'Does the continuation contradict something the passage says has already happened?' },
          'has a thing from a later time': { type: 'noul', instructions: `Does the continuation have in it a thing or a habit that did not exist yet in ${book.year}?` },
        },
        'Checked the scene against your idea and the pages you read',
      )
      trace.push(step, checked)
      const follows = (answers['follows your idea'].noul ?? 0) >= 0.5
      const breaks = (answers['breaks the story'].noul ?? 0) >= 0.7 || (answers['has a thing from a later time'].noul ?? 0) >= 0.7
      if ((!follows || breaks) && attempt < TRIES) {
        checked.rejected = follows ? 'Thrown away: it did not fit the pages you read, or their time.' : 'Thrown away: it did not follow your idea.'
        continue
      }
      // The last try is shown even if it strays a little: it is the reader's play, not a fact.
      if (lang === book.language) return json({ text, then, trace } satisfies ContinueReply)
      // The same translator as the page itself, so names are spelt the way the reader has been seeing them.
      const paragraphs = text.split(/\n+/).filter((p) => p.trim())
      const carried = await translateLines(then ? [...paragraphs, then] : paragraphs, book.language, lang, 'Carried the scene into your language', book.teller)
      trace.push(carried.step)
      return json({ text: carried.texts.slice(0, paragraphs.length).join('\n\n'), then: then && carried.texts.at(-1), trace } satisfies ContinueReply)
    }
    throw new Error('no usable scene')
  },
})

async function inItsTime(book: Book, passage: string[], steer: string, trace: TraceStep[]): Promise<string> {
  const { value, step } = await askJson({
    system: [
      'A reader wants something to happen in an old story, but it needs a thing that did not exist yet.',
      'Give the same wish or trouble in the way it could really have happened in that year and place: with a person, a letter, a messenger, a shop, whatever was at hand. Keep who does it and why.',
      'One short sentence, under 14 words. Never name the later thing. Reply in JSON: {"then": "..."}',
    ].join(' '),
    example: { user: 'Story: "The Ferry", 1890\nThe last lines: "You are one short," said the ferryman.\nThe reader wants: Meera pays with her phone', reply: { then: 'Meera promises to pay him tomorrow and writes her name in his book.' } },
    user: `Story: "${book.title}", ${book.year}\nThe last lines: ${passage.slice(-4).join(' ')}\nThe reader wants: ${steer}\nWrite in ${englishName(book.language)}.`,
    did: `Found how that could have happened in ${book.year}`,
    temperature: 0.6,
    check: (raw) => {
      const then = realText(raw.then, 'sentence', 160)
      if (!isWrittenIn(book.language, then)) throw new Error(`it was not in ${englishName(book.language)}`)
      return then
    },
  })
  trace.push(step)
  return value
}

const wordsOf = (text: string) => text.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []

// True when eight or more words in a row are the same in both.
function sharesRun(a: string[], b: string[]): boolean {
  const runs = new Set<string>()
  for (let i = 0; i + SAME_RUN <= b.length; i++) runs.add(b.slice(i, i + SAME_RUN).join(' '))
  for (let i = 0; i + SAME_RUN <= a.length; i++) if (runs.has(a.slice(i, i + SAME_RUN).join(' '))) return true
  return false
}
