// The host: at the end of a book, an AI that has read everyone's notes talks with the reader about them, out loud.
// What the page and the server both have to know about it.

/** The books it can talk about. Only those we have tried it on. */
export const HOST_BOOKS = ['home-coming']
export const hasHost = (book: string) => HOST_BOOKS.includes(book)

// ---- the two minutes ----
// Sarvam counts each started minute, so a talk must never run into the third.
export const TALK_SECONDS = 120
export const WIND_DOWN = 100 // from here it ends at the next pause
export const CUT_OFF = 118 // and here in any case
export const OPENING = 15 // seconds the line may take to open: Sarvam's package has to be fetched first, on any phone's connection
export const UNHEARD = 8 // seconds without a sound from the host, once it is open, before the written talk opens instead

/** The server's own word that it prepared a talk a moment ago. The page sends it back in this header to open one. */
export const PASS_HEADER = 'X-Host-Pass'

/** What the agent in Sarvam's Voice Agents is told before it speaks. The names are the ones it was made with. */
export type HostTell = { book: string; language: string; points: string; names: string }

/** The most notes and thoughts the host reads. The newest go first. */
export const MOST_NOTES_READ = 12
export const MOST_SAID_READ = 8

/** Whose words stand at a line: the reader's, or those of a note, by its place in the list that was sent. */
export type Whose = 'reader' | number

/** For how many days Sarvam keeps the sound of a talk, as set in Voice Agents. 0: not said to us, so the page names no number. */
export const SOUND_KEPT = Number(import.meta.env?.VITE_HOST_SOUND_KEPT) || 0
