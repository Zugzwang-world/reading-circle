// Cuts a passage into sentences, for staging one beat at a time and for reading aloud in short pieces.
// Handles the danda (।) as well as . ? and the closing quotes that follow them.
// The stop in "Dr. Watson", "St. James" or "H. G. Wells" ends nothing. A lone "I" does: "So did I."
const NOT_AN_END = /(?<!\p{L})(?:Dr|Mr|Mrs|Ms|Miss|St|[A-HJ-Z])\.\s*$/u
export function sentences(text: string): string[] {
  const whole: string[] = []
  for (const part of text.match(/[^.!?।॥]+(?:[.!?।॥]+["'”’)]*|$)\s*/g) ?? [text]) {
    if (whole.length && NOT_AN_END.test(whole.at(-1)!)) whole[whole.length - 1] += part
    else whole.push(part)
  }
  return whole.filter((s) => s.trim())
}

// Speech takes at most 400 characters at a time, so join sentences up to that and never cut a word.
export function speechPieces(text: string, most = 400): string[] {
  const pieces: string[] = []
  let piece = ''
  for (const part of sentences(text).flatMap((s) => (s.length > most ? s.split(/(?<=\s)/) : [s]))) {
    if (piece && (piece + part).trim().length > most) { pieces.push(piece.trim()); piece = '' }
    piece += part
  }
  if (piece.trim()) pieces.push(piece.trim())
  return pieces
}
