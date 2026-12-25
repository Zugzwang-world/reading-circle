// The shelf. Each book is one file; add it here to put it on the shelf.
import type { Book, Section } from '../engine/types.js'
import { alice } from './alice.js'
import { prideAndPrejudice } from './pride-and-prejudice.js'
import { timeMachine } from './time-machine.js'
import { homeComing } from './home-coming.js'
import { asAManThinketh } from './as-a-man-thinketh.js'
import { cabuliwallah } from './cabuliwallah.js'
import { candle } from './candle.js'
import { gita } from './gita.js'
import { gitanjali } from './gitanjali.js'
import { homeAndTheWorld } from './home-and-the-world.js'
import { idgah } from './idgah.js'
import { poosKiRaat } from './poos-ki-raat.js'
import { kabir } from './kabir.js'
import { leaf } from './leaf.js'
import { meditations } from './meditations.js'
import { moneyGetting } from './money-getting.js'
import { samiraLunch } from './samira-lunch.js'
import { samiraLunchHindi } from './samira-lunch-hindi.js'
import { scandalInBohemia } from './scandal-in-bohemia.js'
import { redHeadedLeague } from './the-red-headed-league.js'
import { sultanasDream } from './sultanas-dream.js'
import { tigerBrahman } from './tiger-brahman.js'
import { rikkiTikkiTavi } from './rikki-tikki-tavi.js'

export const books: Book[] = [
  gita,
  homeComing,
  leaf,
  candle,
  samiraLunch,
  samiraLunchHindi,
  asAManThinketh,
  homeAndTheWorld,
  cabuliwallah,
  tigerBrahman,
  rikkiTikkiTavi,
  scandalInBohemia,
  redHeadedLeague,
  sultanasDream,
  idgah,
  poosKiRaat,
  moneyGetting,
  kabir,
  gitanjali,
  meditations,
  alice,
  timeMachine,
  prideAndPrejudice,
]

export const getBook = (id: string): Book | undefined => books.find((b) => b.id === id)
export const getSection = (bookId: string, sectionId: string): { book: Book; section: Section } | undefined => {
  const book = getBook(bookId)
  const section = book?.sections.find((s) => s.id === sectionId)
  return book && section ? { book, section } : undefined
}
export const nextSection = (book: Book, sectionId: string): Section | undefined => {
  const at = book.sections.findIndex((s) => s.id === sectionId)
  return at < 0 ? undefined : book.sections[at + 1]
}
