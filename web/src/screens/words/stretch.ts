// The stretch of a long line round the word, cut between words, so the word is never far down the screen.
export function stretchRound(text: string, from: number, to: number, most = 120) {
  let start = 0
  let end = text.length
  if (text.length > most) {
    const spare = Math.max(0, most - (to - from))
    start = Math.max(0, Math.min(from - Math.floor(spare / 2), text.length - most))
    end = Math.min(text.length, Math.max(to, start + most))
    if (start > 0) start = Math.min(from, text.indexOf(' ', start) + 1 || from)
    if (end < text.length) end = Math.max(to, text.lastIndexOf(' ', end))
  }
  return { before: (start > 0 ? '…' : '') + text.slice(start, from), word: text.slice(from, to), after: text.slice(to, end) + (end < text.length ? '…' : '') }
}
