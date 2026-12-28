// What may stand in a note. The server cleans a note the same way before it signs it, so nothing here touches the page.

export const MOST_WORDS = 400 // letters in a note: as much as the voice reads aloud in one go
export const MOST_NAME = 24

// Control characters, and the marks that make text run backwards, have no place in a note.
// The joiners (U+200C, U+200D) stay, because Indian scripts are written with them.
const unwanted = /[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g
const cut = (text: string, most: number) => [...text].slice(0, most).join('')
/** The words without what has no place in a note, however long they are. */
export const plainWords = (text: string) => text.replace(/\r\n?/g, '\n').replace(unwanted, '').replace(/\n{3,}/g, '\n\n').trim()
export const cleanWords = (text: string) => cut(plainWords(text), MOST_WORDS).trim()
export const cleanName = (text: string) => cut(text.replace(/\s+/g, ' ').replace(unwanted, '').trim(), MOST_NAME).trim()
