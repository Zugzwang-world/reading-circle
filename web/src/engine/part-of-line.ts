// Which part of a long line answers the question. Some of these books have sentences that fill a whole screen, and to be
// told "it is in this line" is then no help. The line is cut at its commas and dashes, and the run of pieces that shares the
// most telling words with the answer is the part. Where nothing stands out, nothing is marked: a wrong mark is worse than none.
const LONG = 110 // letters: a shorter line is read at a glance
const MOST = 0.6 // of the line: more than this is no part any more
const small = new Set(('a an the and or but if of to in on at by for with from as is was were are be been had has have do did not no so that this these those it its he she they his her their him them you i my me we us who whom which what when where why how there then than very just would could should will into out up down over after before about all some any one only also because said '
  + 'का के की को से में पर ने है हैं था थी थे और या कि जो वह वे यह ये इस उस उन इन एक ही भी तो न नहीं कर के लिए क्या क्यों कैसे अपने अपनी अपना हो गया गयी गई रहा रही रहे किया लिया दिया').split(' '))

const stem = (w: string) => (/^[a-z]/.test(w) ? w.replace(/(?:'s|ing|ed|es|s|ly)$/, '').slice(0, 7) : w.slice(0, 5))
/** The words of a sentence that say what it is about, cut to their stems. */
export const telling = (text: string) => [...text.toLowerCase().normalize('NFC').matchAll(/[\p{L}\p{M}]+(?:'[\p{L}]+)?/gu)].map((m) => m[0]).filter((w) => !small.has(w)).map(stem).filter((w) => w.length > 1)

export function partThatAnswers(line: string, answer: string): { from: number; to: number } | null {
  if (line.length < LONG) return null
  const wanted = new Set(telling(answer))
  if (!wanted.size) return null
  // The pieces, each with the mark that ends it. A run is some of them side by side.
  const pieces = [...line.matchAll(/[^,;:.!?।—()"“”]+[,;:.!?।—()"“”-]*\s*/g)].map((m) => ({ from: m.index, to: m.index + m[0].length, words: new Set(telling(m[0])) }))
  let best: { from: number; to: number; hits: number; score: number } | null = null
  for (let a = 0; a < pieces.length; a++) {
    const found = new Set<string>()
    for (let b = a; b < pieces.length; b++) {
      for (const w of pieces[b].words) if (wanted.has(w)) found.add(w)
      const { from } = pieces[a], { to } = pieces[b]
      if (to - from > line.length * MOST) break
      const score = found.size - (to - from) / 160 // a longer run has to earn its length
      if (found.size && (!best || score > best.score + 1e-9)) best = { from, to, hits: found.size, score }
    }
  }
  if (!best || (best.hits < 2 && wanted.size > 1) || best.hits / wanted.size < 0.34) return null
  const text = line.slice(best.from, best.to)
  // A joining word left over at the end, or the comma before the next piece, belongs to what follows.
  const end = text.trimEnd().replace(/\s+(?:and|but|or|और|पर|या)$/i, '').replace(/[,;:(“"—-]+$/, '').length
  return { from: best.from + (text.length - text.trimStart().length), to: best.from + end }
}
