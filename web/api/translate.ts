// GET /api/translate?book&section&lang
// A whole section in the reader's language, line by line. Every line keeps its id, so the thread, the proof lines
// and the reader's place stay where they are when the language changes.
import type { TranslateReply } from '../src/engine/api-types.js'
import { findSection, readLang, serve } from '../lib/request.js'
import { translateSection } from '../lib/pages.js'
import { CACHE_FOR_A_DAY, json } from '../lib/sarvam.js'

export default serve({
  async GET(_request, url) {
    const { book, section } = findSection(url.searchParams.get('book'), url.searchParams.get('section'))
    const lang = readLang(url.searchParams.get('lang'))
    const reply: TranslateReply = await translateSection(book, section, lang)
    return json(reply, 200, CACHE_FOR_A_DAY)
  },
})
