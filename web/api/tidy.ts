// POST /api/tidy?book&lang, with the recording as the body
// Writes down what someone said for a note, as they meant it, with Sarvam's Dictate.
// The audio lives only inside this one call: it is never stored or logged, and neither is the text.
import { getBook } from '../src/books/index.js'
import { onlyWith } from '../lib/parts.js'
import { readRecording } from '../lib/recording.js'
import { serve } from '../lib/request.js'
import { json } from '../lib/sarvam.js'
import { tidy } from '../lib/tidy.js'

export default serve({
  async POST(request, url) {
    onlyWith('voice')
    const recording = await readRecording(request)
    // The book's names go along so they come back spelt right. A reader's own book has none.
    return json(await tidy(recording, getBook(url.searchParams.get('book') ?? '')?.names ?? []))
  },
})
