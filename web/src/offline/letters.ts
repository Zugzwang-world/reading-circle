// The letters the books are set in. The shelf does not use them, so they would be missing from a first book opened
// without a connection. The letters of another language are kept once a page in that language has been shown.
const LETTERS: [font: string, sample: string][] = [
  ["1em 'Literata Variable'", 'a'],
  ["italic 1em 'Literata Variable'", 'a'],
  ["1em 'Anek Devanagari Variable'", 'aāक'], // the Hindi stories, and the verses in Sanskrit
]
export const fetchLetters = () => Promise.all(LETTERS.map(([font, sample]) => document.fonts.load(font, sample)))
