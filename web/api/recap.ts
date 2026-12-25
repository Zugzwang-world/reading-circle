// POST /api/recap { book, section, lineId, lang, thoughts }
// A few sentences that bring a returning reader back to the exact line they left, and not one line further.
// The lines past their place are cut off here, before any model is asked, so nothing can be given away.
import type { RecapReply, TraceStep } from '../src/engine/api-types.js'
import { numberedLines } from '../src/engine/lines.js'
import type { Book, LangCode, Section } from '../src/engine/types.js'
import { askJson, isWrittenIn, realText } from '../lib/chat.js'
import { decide } from '../lib/prism.js'
import { englishName, findSection, readJson, readLang, serve } from '../lib/request.js'
import { json, translateLines, translateSection } from '../lib/sarvam.js'
import { cut } from '../lib/trace.js'

const MOST_THOUGHTS = 3
const ROUNDS = 2
const STAYS_INSIDE = 0.5

const SYSTEM = [
  'You help a reader pick a book up again after some time away.',
  'In two or three short sentences, each under 18 words, remind them what was going on and end with what happens in the line where they stopped.',
  'Use only the numbered lines. Never say or hint at what comes next, and never use anything else you know about the book.',
  'Speak to the reader directly, with the polite form of "you".',
  'If the reader left thoughts, weave exactly one of them in, as what they told you. If there are none, do not mention any.',
  'Plain, warm words. No praise, no questions, no line numbers.',
  'Reply with a JSON object: recap.',
].join(' ')
const SCRIPTURE = 'This is scripture. Say only who speaks and what is said. Never say what it means.'

const EXAMPLE = {
  user: [
    'Write in English.',
    'Book: "An example"',
    '[1] Meera found a stray kitten under the bench at the station.',
    '[2] It was shivering, and nobody else had stopped.',
    '[3] She let her train go and wrapped the kitten in her scarf.',
    'They stopped at line [3].',
    "The reader's thoughts:",
    '- I would have caught the train',
  ].join('\n'),
  reply: { recap: 'Meera found a shivering kitten at the station that nobody else had stopped for. You said you would have caught the train. You left her just as she let hers go and wrapped the kitten in her scarf.' },
}

// What the reader has read, in the language they read it, so the names in the recap are the names on their page.
// Near the start of a section there is little behind them, so the section before it comes along too.
const FEW_LINES = 6
async function linesRead(book: Book, section: Section, lineId: unknown, lang: LangCode, trace: TraceStep[]): Promise<string[]> {
  const inTheirLanguage = async (s: Section) => {
    const translated = await translateSection(book, s, lang)
    trace.push(...translated.trace)
    return numberedLines(s).map((l) => translated.lines[l.id])
  }
  const reached = numberedLines(section).findIndex((l) => l.id === lineId) + 1
  const before = book.sections[book.sections.findIndex((s) => s.id === section.id) - 1]
  const read: string[] = []
  if (before && reached < FEW_LINES) read.push(...(await inTheirLanguage(before)))
  if (reached > 0) read.push(...(await inTheirLanguage(section)).slice(0, reached))
  return read
}

async function writeRecap(book: Book, read: string[], thoughts: string[], lang: LangCode, trace: TraceStep[]): Promise<string | null> {
  const language = englishName(lang)
  for (let round = 0; round < ROUNDS; round++) {
    const { value: recap, step } = await askJson({
      did: `Wrote a recap from the ${read.length} lines you have read`,
      system: book.kind === 'scripture' ? `${SYSTEM} ${SCRIPTURE}` : SYSTEM,
      example: EXAMPLE,
      user: [
        `Write in ${language}, in its own script.`,
        `Book: "${book.title}"`,
        ...read.map((text, i) => `[${i + 1}] ${text}`),
        `They stopped at line [${read.length}].`,
        ...(thoughts.length > 0 ? ["The reader's thoughts:", ...thoughts.map((t) => `- ${t}`)] : []),
      ].join('\n'),
      check(raw) {
        const text = realText(raw.recap, 'recap', 480)
        if (!isWrittenIn(lang, text)) throw new Error(`it was not in ${language}`)
        if (countSentences(text) > 3) throw new Error('it was longer than three sentences')
        return text
      },
    })
    step.input = cut(read[read.length - 1])
    trace.push(step)

    const { answers, step: check } = await decide(
      { lines_read: read, readers_thoughts: thoughts, recap },
      {
        stays_inside: {
          type: 'noul',
          instructions: 'Does every sentence of recap stay within lines_read and readers_thoughts?',
          criteria: {
            true: 'Everything the recap tells is said in lines_read or readers_thoughts, in other words perhaps.',
            false: 'The recap tells an event, a person, a reason or a fact that is in neither, or hints at what comes next.',
          },
        },
      },
      'Checked that the recap gives nothing away past your line',
    )
    check.input = cut(recap)
    trace.push(check)
    if ((answers.stays_inside.noul ?? 0) >= STAYS_INSIDE) return recap
    check.rejected = `"${cut(recap, 200)}" went past what you have read, so we threw it away.`
  }
  return null
}

function countSentences(text: string): number {
  return text.replace(/\b(Mr|Mrs|Ms|Dr|St)\./g, '$1').split(/[.?!।]+["”’']?(?:\s|$)/).filter((s) => s.trim()).length
}

export default serve({
  async POST(request) {
    const body = await readJson(request)
    const { book, section } = findSection(body.book, body.section)
    const lang = readLang(body.lang)
    const thoughts = (Array.isArray(body.thoughts) ? body.thoughts : [])
      .filter((t): t is string => typeof t === 'string' && t.trim() !== '')
      .slice(-MOST_THOUGHTS)
      .map((t) => cut(t, 300))

    const trace: TraceStep[] = []
    const read = await linesRead(book, section, body.lineId, lang, trace)
    if (read.length === 0) return json({ recap: await atTheStart(section, lang, trace), trace } satisfies RecapReply)

    const recap = await writeRecap(book, read, thoughts, lang, trace)
    // When both tries fail the check, the reader's own last line is the honest recap.
    return json({ recap: recap ?? `“${read[read.length - 1]}”`, trace } satisfies RecapReply)
  },
})

async function atTheStart(section: Section, lang: LangCode, trace: TraceStep[]): Promise<string> {
  const start = `This is where "${section.title}" begins. You have not missed anything.`
  if (lang === 'en-IN') return start
  const { texts, step } = await translateLines([start], 'en-IN', lang, `Carried this into ${englishName(lang)}`)
  trace.push(step)
  return texts[0]
}
