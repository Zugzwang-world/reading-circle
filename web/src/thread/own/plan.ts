// Turns what the reader said into a plan for weaving. The same words always make the same plan.
//   what they said about   -> the shapes: a word such as "river" or "home" calls its own shape
//   every letter they used -> the dyes and the trim, through a seeded choice
//   how long their words are -> how close the pattern is packed
//   how much they said     -> how tall the band is
import { pick, seeded } from '../cloth/loom'
import type { FigureName } from './figures'
import type { Evening } from './words'

export type Band = {
  evening: Evening
  plain: boolean // they said nothing here: a quiet band of the book's own colour
  seed: string
  tall: number // in the cloth's own units; a whole cloth is a few hundred tall
  close: number // 0 open, 1 closely packed
  shapes: [FigureName, FigureName]
  because: { word: string; shape: FigureName }[] // the words that called a shape, so the reader can be told
  dyes: number // which of the family's dye pots
  trim: number
}

// Words that name something a weaver would draw. Whole words in English; the start of a word in the other scripts.
const calls: [FigureName, RegExp][] = [
  ['boat', /\b(boats?|ships?|sail\w*|ferry|voyage|shore)\b|नाव|नौका|जहाज|নৌকা|படகு|పడవ|ದೋಣಿ|ਕਿਸ਼ਤੀ|હોડી/iu],
  ['fish', /\b(fish\w*|swim\w*)\b|मछली|मासा|মাছ|மீன்|చేప|ಮೀನು|മീൻ|ਮੱਛੀ|માછલી/iu],
  ['wave', /\b(rivers?|water|rain\w*|seas?|oceans?|waves?|flow\w*|tears?|cry|cried|crying|drink)\b|नदी|पानी|बारिश|समुद्र|आँसू|নদী|জল|বৃষ্টি|நீர்|நதி|மழை|నది|నీరు|ನೀರು|ನದಿ|വെള്ളം|ਪਾਣੀ|પાણી|ପାଣି/iu],
  ['lamp', /\b(lamps?|lights?|candles?|fire|flame|glow\w*|hope\w*|truth)\b|दीप|दीया|दिया जल|रोशनी|उम्मीद|প্রদীপ|আলো|விளக்கு|ஒளி|దీపం|ದೀಪ|വിളക്ക്|ਦੀਵਾ|દીવો/iu],
  ['sun', /\b(sun\w*|morning|day|days|bright|warm\w*|summer|energy|holidays?)\b|सूरज|सूर्य|धूप|सुबह|দিন|সূর্য|সকাল|சூரிய|காலை|సూర్య|ಸೂರ್ಯ|സൂര്യ|ਸੂਰਜ|સૂરજ/iu],
  ['leaf', /\b(lea(f|ves)|trees?|plants?|green|forests?|grow\w*|seeds?)\b|पेड़|पत्त|पौध|जंगल|গাছ|পাতা|மரம்|இலை|చెట్టు|ఆకు|ಮರ|ಎಲೆ|മരം|ഇല|ਰੁੱਖ|ઝાડ/iu],
  ['flower', /\b(flowers?|lotus|gardens?|rose|bloom\w*|beaut\w*|gentle|kind\w*)\b|फूल|कमल|बाग|সুন্দর|ফুল|பூ|పువ్వు|ಹೂ|പൂവ്|ਫੁੱਲ|ફૂલ/iu],
  ['house', /\b(homes?|houses?|doors?|village|mothers?|mum|family|room|uncle|aunt)\b|घर|माँ|मां|गाँव|परिवार|বাড়ি|মা |ঘর|வீடு|அம்மா|ఇల్లు|అమ్మ|ಮನೆ|ಅಮ್ಮ|വീട്|അമ്മ|ਘਰ|ઘર/iu],
  ['bird', /\b(birds?|fly|flying|flew|wings?|free\w*|parrots?|sing\w*|songs?|wind|air)\b|चिड़िया|पक्षी|आज़ाद|आजाद|गीत|পাখি|মুক্ত|பறவை|పక్షి|ಹಕ್ಕಿ|പക്ഷി|ਪੰਛੀ|પક્ષી/iu],
  ['star', /\b(stars?|night\w*|sky|dreams?|moon|dark\w*|sleep|god|wonder\w*)\b|तारा|तारे|रात|आसमान|सपना|चाँद|রাত|আকাশ|স্বপ্ন|நட்சத்திர|இரவு|కల|రాత్రి|ರಾತ್ರಿ|രാത്രി|ਰਾਤ|રાત/iu],
  ['mango', /\b(mango\w*|fruits?|results?|reward|food|eat\w*|lunch|sweet\w*|share\w*|lov(e|ed|es|ing)|hungry)\b|आम |फल|खाना|प्यार|मीठ|ভালবাসা|ভালোবাসা|ফল|பழம்|அன்பு|ఫలం|ಪ್ರೀತಿ|ഫലം|ਪਿਆਰ|પ્રેમ/iu],
  ['hill', /\b(mountains?|hills?|climb\w*|roads?|paths?|work\w*|hard|strong|strength|walk\w*|effort|try|tried|money)\b|पहाड़|रास्ता|मेहनत|काम|कर्म|পাহাড়|পথ|কাজ|மலை|வேலை|కొండ|పని|ಬೆಟ್ಟ|ಕೆಲಸ|മല|ਪਹਾੜ|પહાડ/iu],
  ['eye', /\b(eyes?|watch\w*|notic\w*|minds?|attention|afraid|fear\w*)\b|आँख|आंख|नज़र|डर|চোখ|ভয়|கண்|பயம்|కన్ను|భయం|ಕಣ್ಣು|ಭಯ|കണ്ണ്|ഭയം|ਅੱਖ|આંખ/iu], // not "think" or "see": nearly every answer has one
]
const quiet: FigureName[] = ['flower', 'star', 'mango', 'leaf', 'eye'] // the old patterns, for words that name nothing

const POTS = 6 // every family has six dye pots
const TRIMS = 5
const PLAIN_TALL = 30

export function planOf(evenings: Evening[]): Band[] {
  const bands: Band[] = []
  for (const evening of evenings) {
    const text = evening.words.join(' ').normalize('NFC').replace(/\s+/g, ' ').trim()
    const choose = seeded(text)
    if (!text) {
      bands.push({ evening, plain: true, seed: evening.id, tall: PLAIN_TALL, close: 0, shapes: ['star', 'star'], because: [], dyes: 0, trim: 0 })
      continue
    }
    const called = calls.flatMap(([shape, words]) => { const m = words.exec(text); return m ? [{ shape, word: m[0].trim(), at: m.index }] : [] }).sort((a, b) => a.at - b.at)
    const first = called[0]?.shape ?? pick(choose, quiet)
    const second = called[1]?.shape ?? pick(choose, quiet.filter((q) => q !== first))
    let dyes = Math.floor(choose() * POTS)
    // No pot is used twice until every pot has been used, so each band stands apart from the ones above it.
    const used = bands.filter((b) => !b.plain).map((b) => b.dyes), again = Math.floor(used.length / POTS)
    while (used.filter((u) => u === dyes).length > again) dyes = (dyes + 1) % POTS
    const words = text.split(' ')
    const letters = (text.length - words.length + 1) / words.length
    bands.push({
      evening, plain: false, seed: text, dyes, shapes: [first, second], because: called.slice(0, 2).map(({ word, shape }) => ({ word, shape })), trim: Math.floor(choose() * TRIMS),
      close: Math.min(1, Math.max(0, (letters - 3.6) / 3)),
      tall: Math.round(52 + 62 * (1 - Math.exp(-text.length / 130))),
    })
  }
  return bands
}
export const tallOf = (bands: Band[]) => bands.reduce((sum, b) => sum + b.tall, 0)
