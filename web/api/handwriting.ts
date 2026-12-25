// POST /api/handwriting?lang, with a photo as the body
// Reads the notes a reader wrote by hand about their book, so they need not type them again.
// Only their own words are wanted: something long, or that reads like the book itself, is thrown away here and never sent back.
// The photo and the words live only inside this one call: they are never stored or logged.
import type { HandwritingReply } from '../src/engine/api-types.js'
import { languages } from '../src/engine/languages.js'
import { isWrittenIn } from '../lib/chat.js'
import { readHandwriting } from '../lib/document.js'
import { decide } from '../lib/prism.js'
import { Problem, readLang, serve } from '../lib/request.js'
import { json } from '../lib/sarvam.js'

const MOST_BYTES = 4_000_000
const FEWEST_LETTERS = 6
const MOST_CHARACTERS = 900 // notes on one slip of paper; a printed page is longer
// Tried on five pictures made with a handwriting-style font, not on real handwriting: two passages from a book scored
// 0.96 and 0.97, notes 0.06, 0.52 and, for a bare retelling, 0.79.
const FROM_A_BOOK = 0.9
const WITH_A_PAGE_NUMBER = 0.6 // a number at the edge makes a book likelier, though a notebook can have one too

export default serve({
  async POST(request, url) {
    const type = (request.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase()
    if (type !== 'image/jpeg' && type !== 'image/png') throw new Problem(400, 'That file is not a photo I can read.')
    const lang = readLang(url.searchParams.get('lang'))
    const photo = await request.arrayBuffer()
    if (photo.byteLength > MOST_BYTES) throw new Problem(413, 'That photo is too large to send.')

    const { lines, pageNumber, step } = await readHandwriting(new Blob([photo], { type }), lang)
    const text = lines.join(' ')
    const nothing = { lines: [], lang, step, trace: [] }
    if ((text.match(/\p{L}/gu)?.length ?? 0) < FEWEST_LETTERS) return json({ ...nothing, found: 'nothing' } satisfies HandwritingReply)
    if (text.length > MOST_CHARACTERS) return json({ ...nothing, found: 'book' } satisfies HandwritingReply)

    // A short printed passage still has a book's voice, and Prism can hear it.
    const { answers, step: check } = await decide(
      { text },
      {
        'from a book': {
          type: 'noul',
          instructions: 'Is this text copied from the pages of a published book, rather than notes a reader wrote for themselves about a book?',
          criteria: {
            true: 'It reads as the book itself: scenes, description, dialogue or teaching in finished, literary sentences, with nobody looking back at it.',
            false: 'It reads as a reader’s notes: a short retelling of what happened in plain words, a heading and points, or what they felt, wondered or want to remember.',
          },
        },
      },
      'Checked that these are your own notes, not the book’s words',
    )
    if ((answers['from a book'].noul ?? 1) >= (pageNumber ? WITH_A_PAGE_NUMBER : FROM_A_BOOK)) {
      delete check.input
      check.rejected = 'It reads like the book itself, so the words were thrown away.'
      return json({ ...nothing, trace: [step, check], found: 'book' } satisfies HandwritingReply)
    }
    // If the writing turns out to be in another script than the one picked, believe the writing.
    const written = isWrittenIn(lang, text) ? lang : (languages.find((l) => isWrittenIn(l.code, text))?.code ?? lang)
    return json({ found: 'notes', lines, lang: written, step, trace: [step, check] } satisfies HandwritingReply)
  },
})
