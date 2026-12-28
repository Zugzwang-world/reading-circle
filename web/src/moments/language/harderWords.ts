// The story is in the reader's own language. Then "house: house" under every word helps nobody, so only the words whose
// meaning came back as another word are listed: mostly the old and rare ones.
import type { GlossReply } from '../../engine/api-types'
import type { LangCode } from '../../engine/types'
import { asSounded } from './asSounded'
import { smallWord } from './smallWords'

const letters = (text: string) => asSounded(text).replace(/[^\p{L}\p{M}]/gu, '')

// जाना and जा, नूडल्स and नूडल: another form of a word begins the same way.
function sameWord(a: string, b: string): boolean {
  const [one, other] = [letters(a), letters(b)]
  let same = 0
  while (same < one.length && one[same] === other[same]) same++
  return same >= Math.min(2, one.length, other.length)
}

/** The places in the line of the words worth explaining to someone who grew up with its language. */
export function harderWords(words: GlossReply['words'], lang: LangCode): number[] {
  const all = words.map((w) => w.word)
  return words.flatMap(({ word, means }, i) => {
    if (!means || means.includes('(') || smallWord(all, i, lang)) return [] // the little words that hold the line together
    return means.split(/[\s,;/]+/).some((m) => m && sameWord(word, m)) ? [] : [i]
  })
}

/** Whether a line put in other words came out as nearly the same line. Then it is not worth showing. */
export function saysTheSame(a: string, b: string): boolean {
  const words = (text: string) => text.split(/[\s-]+/).map(letters).filter(Boolean)
  const one = words(a), other = words(b)
  return one.filter((w) => other.some((o) => sameWord(w, o))).length >= Math.max(one.length, other.length) * 0.8
}
