// The server holds from the start the words the browser fetches later, so each function reads a section as it always has.
// Only server code imports this file: the browser fetches these words one book at a time (src/books/long/load.ts).
import { getBook } from '../src/books/index.js'
import { fill, type BookText } from '../src/books/long/fill.js'
import alice from '../src/books/long/alice-text.js'
import idgah from '../src/books/long/idgah-text.js'
import poosKiRaat from '../src/books/long/poos-ki-raat-text.js'
import prideAndPrejudice from '../src/books/long/pride-and-prejudice-text.js'
import redHeadedLeague from '../src/books/long/the-red-headed-league-text.js'
import rikkiTikkiTavi from '../src/books/long/rikki-tikki-tavi-text.js'
import scandalInBohemia from '../src/books/long/scandal-in-bohemia-text.js'
import timeMachine from '../src/books/long/time-machine-text.js'

const words: Record<string, BookText> = {
  alice,
  'time-machine': timeMachine,
  'pride-and-prejudice': prideAndPrejudice,
  idgah,
  'scandal-in-bohemia': scandalInBohemia,
  'the-red-headed-league': redHeadedLeague,
  'rikki-tikki-tavi': rikkiTikkiTavi,
  'poos-ki-raat': poosKiRaat,
}
for (const [bookId, text] of Object.entries(words)) fill(getBook(bookId)!, text)
