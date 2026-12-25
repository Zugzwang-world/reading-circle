// POST /api/continue { book, section, characterId, steer, lang }
// The reader says what should happen next and Sarvam 105B writes it, in the manner of the book. Only for novels
// whose copyright has ended, and always shown as the reader's and the AI's, never as the author's.
import type { ContinueReply, TraceStep } from '../src/engine/api-types.js'
import { nextSection } from '../src/books/index.js'
import { numberedLines } from '../src/engine/lines.js'
import { askJson, isWrittenIn, realText } from '../lib/chat.js'
import { decide } from '../lib/prism.js'
import { Problem, englishName, findSection, readJson, readLang, readText, serve } from '../lib/request.js'
import { json, translateSpeech } from '../lib/sarvam.js'

const FEWEST_WORDS = 105 // we ask for 125 to 145; a little over or under is fine
const MOST_WORDS = 170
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
      },
      'Checked that your idea can be a next scene',
    )
    if ((idea.answers['does not belong here'].noul ?? 1) >= 0.7 || (idea.answers['could happen in a story'].noul ?? 0) < 0.45) {
      throw new Problem(400, 'That idea does not suit this story. Try another one.')
    }

    const trace: TraceStep[] = [idea.step]
    for (let attempt = 1; attempt <= TRIES; attempt++) {
      // Written in the book's own language, where its manner and the check against the real pages both hold.
      const { value: text, step } = await askJson({
        system: SYSTEM,
        example: EXAMPLE,
        user: [
          `Story: "${book.title}"`,
          `The passage:\n${passage.join('\n')}`,
          '',
          `What the reader wants next: ${steer}`,
          ...(character ? [`Stay close to: ${character.name} (${character.who})`] : []),
          `Write in ${englishName(book.language)}, about 130 words, never more than 150.`,
        ].join('\n'),
        did: 'Went on with the scene the way you asked',
        maxTokens: 900,
        temperature: 0.8,
        check: (raw) => {
          const written = realText(raw.text, 'scene', 2500)
          if (!isWrittenIn(book.language, written)) throw new Error(`the scene was not in ${englishName(book.language)}`)
          const words = wordsOf(written)
          if (words.length < FEWEST_WORDS || words.length > MOST_WORDS) throw new Error(`the scene had ${words.length} words`)
          if (sharesRun(words, realNext)) throw new Error('it repeated the real next pages of the book')
          if (sharesRun(words, wordsOf(passage.join(' ')))) throw new Error('it repeated the pages just read')
          return written
        },
      })

      const { answers, step: checked } = await decide(
        { passage, reader_wants_next: steer, continuation: text },
        {
          'follows your idea': { type: 'noul', instructions: 'Does what the reader wants next happen, or clearly begin to happen, in the continuation?' },
          'breaks the story': { type: 'noul', instructions: 'Does the continuation contradict something the passage says has already happened?' },
        },
        'Checked the scene against your idea and the pages you read',
      )
      trace.push(step, checked)
      const follows = (answers['follows your idea'].noul ?? 0) >= 0.5
      const breaks = (answers['breaks the story'].noul ?? 0) >= 0.7
      if ((!follows || breaks) && attempt < TRIES) {
        checked.rejected = follows ? 'Thrown away: it went against the pages you read.' : 'Thrown away: it did not follow your idea.'
        continue
      }
      // The last try is shown even if it strays a little: it is the reader's play, not a fact.
      const paragraphs = text.split(/\n\s*\n/)
      if (lang === book.language) return json({ text, trace } satisfies ContinueReply)
      // Each paragraph goes on its own, so the breaks between them survive.
      const carried = await Promise.all(paragraphs.map((p) => translateSpeech(p, book.language, lang)))
      trace.push(...carried.map((c) => c.step))
      return json({ text: carried.map((c) => c.text).join('\n\n'), trace } satisfies ContinueReply)
    }
    throw new Error('no usable scene')
  },
})

const wordsOf = (text: string) => text.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []

// True when eight or more words in a row are the same in both.
function sharesRun(a: string[], b: string[]): boolean {
  const runs = new Set<string>()
  for (let i = 0; i + SAME_RUN <= b.length; i++) runs.add(b.slice(i, i + SAME_RUN).join(' '))
  for (let i = 0; i + SAME_RUN <= a.length; i++) if (runs.has(a.slice(i, i + SAME_RUN).join(' '))) return true
  return false
}
