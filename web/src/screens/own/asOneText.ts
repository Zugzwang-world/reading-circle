// The rows of a handwritten note, made into one text. People leave out the full stop at the end of a row, and joined with
// a space alone their notes run into one endless sentence. A row can also just be full, so a stop is set only where the
// next one plainly begins anew: with a capital letter, or in Hindi after a row that closes on its verb.
const ENDED = /[.,:;?!।…-]["”’)]?$/
const HINDI_VERB = /(?:^|\s)(?:है|हैं|हूँ|हो|था|थी|थे|थीं|गया|गयी|गई|गए|गये|दिया|दी|दिए|लिया|ली|लिए|किया|की|आया|आई|आयी|आए|रहा|रही|रहे|लगा|लगी|लगे|\S+(?:ेगा|ेगी|ेंगे|ूँगा|ूँगी|ाया|ायी|ाई))$/
const GOES_ON = /^(?:कि|और|या|तो|पर|लेकिन|मगर|क्योंकि|इसलिए|जो|जिस\S*|जब|भी|ही|का|के|को|से|में|ने)(?:\s|$)/

function endsHere(row: string, next: string): boolean {
  if (ENDED.test(row)) return false
  if (/^["“]?\p{Lu}/u.test(next)) return !/^I\b/.test(next) || row.length < next.length * 0.7
  return HINDI_VERB.test(row) && !GOES_ON.test(next)
}

export function asOneText(rows: string[]): string {
  const said = rows.map((r) => r.trim()).filter(Boolean)
  // "Chapter 3" on a row of its own at the top is a heading, so it is set off from what follows.
  const heading = said.length > 1 && said[0].split(' ').length <= 4 && !/[.,:;?!।]$/.test(said[0])
  return said.map((row, i) => {
    if (i === 0 && heading) return `${row}:`
    const next = said[i + 1]
    return next && endsHere(row, next) ? row + (/\p{Script=Devanagari}/u.test(row) ? '।' : '.') : row
  }).join(' ')
}
