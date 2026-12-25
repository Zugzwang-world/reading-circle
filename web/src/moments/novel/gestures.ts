// How a sentence is acted: its verbs choose the gesture, and its nouns bring a thing on. Plain word lists, English and Hindi.
import type { PoseName } from './staging'

const verbs: [PoseName, RegExp][] = [
  ['leave', /\b(left (?!hand|side|arm|foot|shoe|eye|behind)|leaves|walked (away|off|out)|went (out|away|home|off)|goes (out|away|home)|slipped (out|away)|sets? (out|off)|vanish\w*|disappear\w*|was gone|drove (off|away))\b|चला गया|चली गई|चल दिया|चल दी/i],
  ['run', /\b(ran|runs?|running|rush\w*|raced?|chas\w+|fled|hurr\w+|dart\w*|bolted|sprint\w*|leap\w*|jump\w*)\b|दौड़|भागा|भागी/i],
  ['strike', /\b(hits?|hitting|struck|strikes?|beat|beating|push\w*|shov\w+|kick\w*|thrash\w*|slapp\w+|fists?|smash\w*|threw|throws?)\b|मारा|धक्का/i],
  ['turn', /\b(turn(ed|s|ing)? (away|aside|his (back|face|head)|her (back|face|head)|to the wall)|look(ed|s)? away|would not look|sulk\w*|said nothing|did not answer)\b|मुँह फेर|मुड़/i],
  ['weep', /\b(wept|weep\w*|sob\w*|tears?|crying|cried softly|buried (his|her) face)\b|रोने|रोया|रोई|आँसू|आंसू/i],
  ['greet', /\b(bow(ed|s|ing)?|knel\w+|kneel\w*|touched (his|her|their) feet|hung (his|her) head|lowered (his|her) (head|eyes)|ashamed|sorry|forgive\w*|apolog\w+)\b|झुक|पैर छू|माफ़|माफ/i],
  ['laugh', /\b(laugh\w*|giggl\w*|grin\w*|chuckl\w*|smil\w+|delight\w*)\b|हँस|हंस|मुस्कु/i],
  ['sit', /\b(sat|sits?|sitting|seated)\b|बैठ/i],
  ['point', /\b(point(ed|s|ing)|look(ed|s)? (up|out)|gaz\w+|stared?|there (he|she|it) (was|is))\b|इशारा|देखने लग/i],
  ['listen', /\b(wait\w*|watch\w*|listen\w*|stood|stands|stopped|paused|silent)\b|सुन|रुक/i],
  ['reach', /\b(set (?!off|out)|reach\w*|held out|holds? out|offer\w*|gave|gives?|hand(ed|s) |took|takes?|taking|picked up|stretch\w*|touch\w*|caught|press\w*|opened|open(s|ing)|unfold\w*|placed|lifted)\b|हाथ बढ़ा|थमा|पकड़|उठा/i],
  ['walk', /\b(came|comes?|coming|walk\w*|enter\w*|arriv\w+|step(ped|s|ping)?|return\w*|appear\w*|follow\w*|approach\w*)\b|आया|आई|चलने|पहुँच/i],
  ['speak', /["“”‘]|\b(said|says?|ask\w*|told|tells?|whisper\w*|repl(y|ied)|answer\w*|shout\w*|call\w*|cried)\b|कहा|बोला|बोली|पूछा/i],
]
// The first deed after the person's name is theirs; speaking counts only when they do nothing else.
export function gestureIn(sentence: string, name = ''): PoseName | undefined {
  const theirs = sentence.slice(Math.max(0, sentence.indexOf(name)))
  let first: { pose: PoseName; at: number } | undefined
  for (const [pose, words] of verbs) {
    const at = theirs.search(words)
    if (at >= 0 && pose !== 'speak' && (!first || at < first.at)) first = { pose, at }
  }
  return first?.pose ?? (verbs.at(-1)![1].test(theirs) ? 'speak' : undefined)
}

// What is said aloud is not what is done: "Come here," she said, is a line of speech and nobody has moved.
export const withoutSpeech = (sentence: string) => sentence.replace(/^[^“”]*”/, ' ” ').replace(/[“"][^”"]*(?:[”"]|$)/g, ' ” ')

// Things a puppet can hold, and things that come on along the floor.
export type Held = 'letter' | 'umbrella' | 'photograph' | 'book' | 'box' | 'lantern' | 'kite' | 'flower'
export type Floor = 'log' | 'boat'
const held: [Held, RegExp][] = [
  ['umbrella', /\b(umbrella|parasol)s?\b|छाता|छतरी/i],
  ['photograph', /\b(photograph|photo|portrait|picture)s?\b|तस्वीर|फ़ोटो|फोटो/i],
  ['letter', /\b(letter|note|envelope|notepaper|telegram)s?\b|चिट्ठी|ख़त|पत्र/i],
  ['kite', /\bkites?\b|पतंग/i],
  ['lantern', /\b(lantern|lamp|candle)s?\b|लालटेन|दीया|चिराग़/i],
  ['book', /\b(books?|lesson-book|notebook|diary)\b|किताब/i],
  ['box', /\b(box|parcel|casket|packet|bag|marbles)\b|डिब्बा|संदूक|थैल/i],
  ['flower', /\b(flower|rose|blossom|garland)s?\b|फूल/i],
]
export const heldIn = (sentence: string): Held | undefined => held.find(([, words]) => words.test(sentence))?.[0]
export const floorIn = (sentence: string): Floor | undefined =>
  /\blogs?\b|लट्ठ/i.test(sentence) ? 'log' : /\b(boat|barge|ferry|steamer|oars?)s?\b|नाव/i.test(sentence) ? 'boat' : undefined

export const goesOn = (sentence: string) => /^["“‘'\s]*(he|she|they|his|her)\b|^["“\s]*(वह|उसने|वो|उसकी|उसका)|["”’]\s+(he|she|they)\b/i.test(sentence)
