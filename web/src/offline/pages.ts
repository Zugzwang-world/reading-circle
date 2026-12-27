// The pages of a book in the reader's own language, kept as they arrive, for when there is no connection or Sarvam
// cannot answer. Only a book's own words are in here, never the reader's.
import type { TranslateReply } from '../engine/api-types'

const PAGES = 'reading-circle:pages'
const open = () => ('caches' in globalThis ? caches.open(PAGES) : Promise.reject(new Error('This browser keeps no pages')))
const nameOf = (book: string, section: string, lang: string) => `/kept/${book}/${section}/${lang}`

/** Asks for the page, and falls back to the one kept here. A kept page tells of no work, because none was done now. */
export async function pageOrKept(book: string, section: string, lang: string, ask: () => Promise<TranslateReply>): Promise<TranslateReply> {
  const name = nameOf(book, section, lang)
  try {
    const page = await ask()
    void open().then((store) => store.put(name, new Response(JSON.stringify({ ...page, trace: [] })))).catch(() => {})
    return page
  } catch (err) {
    const kept = await open().then((store) => store.match(name)).catch(() => undefined)
    if (!kept) throw err
    return kept.json()
  }
}
/** Someone who starts over leaves nothing behind that shows what they read. */
export const forgetPages = () => { if ('caches' in globalThis) void caches.delete(PAGES) }
