// The little words that hold a Hindi sentence together. There are few of them and their jobs do not change,
// so they are written down here once instead of being asked of a model, which is least sure of exactly these.
// So are the family's names for each other: the models kept turning अब्बाजान, a father, into a grandfather.
// उनकी, "their", is there because it kept coming back as "her". (It can also be one person, spoken of with respect.)
// Words with several jobs (पर is "on", "but" and "wings"; से is "from", "with" and "by") are left out on purpose.
import type { LangCode } from '../../engine/types.js'

const hindi: Record<string, string> = {
  ने: '(who did it)', को: '(to whom, or when)', का: "of, 's", की: "of, 's", के: "of, 's", में: 'in',
  ही: '(just, only)', भी: 'also, even', तो: '(as for, then)', कि: 'that', या: 'or', न: 'not', नहीं: 'not', क्या: 'what, or (asks)',
  है: 'is, has', हैं: 'are, have', हूँ: 'am', था: 'was, had', थी: 'was, had', थे: 'were, had', थीं: 'were, had',
  उनका: 'their', उनकी: 'their', उनके: 'their', इनका: 'their', इनकी: 'their', इनके: 'their', उन्हें: 'them', इन्हें: 'them',
  अब्बा: 'father', अब्बाजान: 'father, dear father', अम्मा: 'mother', अम्माँ: 'mother', अम्मी: 'mother', अम्मीजान: 'mother, dear mother',
  बाप: 'father', माँ: 'mother', मां: 'mother', दादी: "grandmother, father's mother",
}
const GO = /^(जाय|जाए|जाये|जाएँ|जाता|जाती|जाते|जाएगा|जाएगी|जाएंगे|जाएँगे|जायेगा|जायेगी|जायेंगे|जायगा|जायगी|गया|गयी|गई|गये|गए|गईं)$/
const BE = /^(है|हैं|हूँ|हो|था|थी|थे|थीं)$/

export function smallWord(words: string[], i: number, lang: LangCode): string | undefined {
  if (lang !== 'hi-IN') return undefined
  const word = words[i].normalize('NFC')
  if (word === 'के' && words[i - 1] === 'कर') return '(having done it)' // बंद कर के: having shut it
  if (word === 'कर' && /^(जा|आ|खा|ला|ले|दे|हो|चुन|सुन|देख|कह)$/.test(words[i - 1] ?? '')) return '(having done it)' // खा कर: having eaten
  // हो जाय is one verb, "comes to be". Taken one by one its words read "become go".
  if (words[i - 1] === 'हो' && GO.test(word)) return '(comes to be)'
  if (word === 'बला' && words[i + 1] === 'से') return '(for all … care)' // इनकी बला से: for all they care
  if (word === 'से' && words[i - 1] === 'बला') return '(part of that saying)'
  if (/^(रहा|रही|रहे)$/.test(word) && BE.test(words[i + 1] ?? '')) return '(going on)'
  return hindi[word]
}
