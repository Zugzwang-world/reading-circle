// The source texts use typewriter quotes. On the page they become printed ones, as a book would set them.
// This only changes how a line looks; the line itself stays as it is in the book file.
export function typeset(text: string): string {
  return text
    .replace(/--/g, '\u2014')
    .replace(/(^|[\s(\[\u2014])"/g, '$1\u201c')
    .replace(/"/g, '\u201d')
    .replace(/(^|[\s(\[\u2014\u201c])'/g, '$1\u2018')
    .replace(/'/g, '\u2019')
}
