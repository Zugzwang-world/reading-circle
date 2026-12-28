// What the junction and the signal print. Every claim here is in the public README ("What Sarvam does" and "Some things
// we measured"); the question, the line and the verdict are the app's own words for Tagore's "The Home-Coming".
import { OPEN } from './open'
import { home } from './story'

/** The two new features' own products: they stand on the junction as soon as data/open.ts lets them. */
export type NewId = 'dictate' | 'studio' | 'agents' | 'cowork'
export type ModelId = '105b' | 'prism' | 'bulbul' | 'saaras' | 'translate' | 'mayura' | 'vision' | NewId
export interface Model {
  id: ModelId; name: string
  /** what it does, on the house (wide), and in two words (tall) */ job: string; short: string
  /** the slip */ goes: string; comes: string; here: string; fns: string[]; also?: string
  wall: string; roof: string
}

export const MODELS: Record<ModelId, Model> = {
  '105b': { id: '105b', name: 'Sarvam 105B', job: 'writes the question', short: 'writes', wall: '#8f2a35', roof: '#5f1c28',
    goes: 'The pages you have read', comes: 'A question about them',
    here: 'Writes the question, the recap when you come back, and a reply to the line you keep.',
    fns: ['question', 'recap', 'reflect', 'continue', 'steers', 'gloss', 'word', 'discuss', 'next', 'own'] },
  prism: { id: 'prism', name: 'Sarvam Prism', job: 'checks, then compares', short: 'checks', wall: '#1f6e78', roof: '#12474f',
    goes: 'A question or an answer, and the lines', comes: 'A decision, in about a second',
    here: 'Is the answer in the lines? Does your answer agree with the text? Should a sentence 105B wrote be thrown away?',
    fns: ['mark', 'lean', 'diagram', 'handwriting'], also: 'and a check inside most of the others' },
  bulbul: { id: 'bulbul', name: 'Bulbul v4 Flash', job: 'says it aloud', short: 'speaks', wall: '#a8366a', roof: '#741f47',
    goes: 'A line, a question or a recap', comes: 'Speech, in 11 languages',
    here: 'Reads lines, questions and recaps aloud.', fns: ['speak'] },
  saaras: { id: 'saaras', name: 'Saaras v4', job: 'writes it down', short: 'listens', wall: '#3b4a9a', roof: '#262f68',
    goes: 'Your voice', comes: 'What you said, as text',
    here: 'Writes down what you say, helped by the names in the book.', fns: ['live', 'listen'] },
  translate: { id: 'translate', name: 'Sarvam Translate', job: 'carries the pages into 11 languages, line by line', short: '11 languages', wall: '#376b45', roof: '#22442c',
    goes: 'A section of a book', comes: 'The same lines, in your language',
    here: 'Carries the pages into your language, line by line, so every line keeps its id.', fns: ['translate'] },
  mayura: { id: 'mayura', name: 'Mayura', job: 'carries your own words, in a spoken tone', short: 'your words', wall: '#6b4c2e', roof: '#45301d',
    goes: 'Your words, or a note from someone else', comes: 'Another language, in a spoken tone',
    here: 'Carries your words, the companion’s, and notes from others. Understands Hindi typed in English letters.', fns: ['carry', 'reflect', 'own', 'discuss'] },
  vision: { id: 'vision', name: 'Sarvam Vision', job: 'reads a photo of your own notes', short: 'your notes', wall: '#54386f', roof: '#36224a',
    goes: 'A photo of your handwritten notes', comes: 'The words in it',
    here: 'Reads your own notes, for a book the app does not hold.', fns: ['handwriting'], also: 'Tried only on a handwriting-style font, not on real handwriting.' },
  dictate: { id: 'dictate', name: 'Dictate', job: 'keeps what you meant', short: 'tidies', wall: '#a34a24', roof: '#6d2e13',
    goes: 'A note you say, as untidy as talk is', comes: 'Clean words you can read and change',
    here: 'Drops the ums and the repeats, and spells the book’s names right. You can see what was heard and what was changed.', fns: [] },
  studio: { id: 'studio', name: 'Content Studio', job: 'says it in your own voice', short: 'your voice', wall: '#a34a24', roof: '#6d2e13',
    goes: 'A few seconds of your own voice, with your yes', comes: 'Your note, in a copy of your voice, in your friend’s language',
    here: 'It can say only the note you approved. Adults only, labelled as AI, and you can take your voice back.', fns: [] },
  agents: { id: 'agents', name: 'Voice Agents', job: 'talks the story over', short: 'talks', wall: '#8a6a12', roof: '#5a4408',
    goes: 'Your voice, live', comes: 'A host that asks, listens, and stops when you cut in',
    here: 'Two minutes at the end of a story. It says it is an AI, and it never grades you or says what the book means.', fns: [] },
  cowork: { id: 'cowork', name: 'Cowork', job: 'picks three lines first', short: 'prepares', wall: '#8a6a12', roof: '#5a4408',
    goes: 'The finished story, your words and your friends’ notes', comes: 'Three lines worth talking about, each with a reason',
    here: 'Does the host’s homework before a word is said.', fns: [] },
}
export const NEW: Record<NewId, keyof typeof OPEN> = { dictate: 'voice', studio: 'voice', agents: 'host', cowork: 'host' }
/** 'open' for everything that has run on Sarvam in the live app. */
export const stateOf = (id: ModelId) => (id in NEW ? OPEN[NEW[id as NewId]] : 'open')
const running = (Object.keys(MODELS) as ModelId[]).filter((id) => stateOf(id) === 'open').length
/** The junction's headline counts only what has run. */
export const COUNT = running === 7 ? 'Seven Sarvam models' : running === 9 ? 'Nine Sarvam products' : 'Eleven Sarvam products'
export const WAITING = (Object.keys(NEW) as NewId[]).some((id) => stateOf(id) === 'soon')

/** The one spoken answer that goes round. */
export const ANSWER = {
  question: home.question,
  said: 'भाई समेत लट्ठा लुढ़का दो!',
  line: home.line,
  verdict: home.answers[0].verdict,
}
export const GEMMA = 'The next book is found with EmbeddingGemma, Google’s open model, served by Sarvam.'

/** The real case: Premchand's "Idgah" (Hindi Wikisource, CC BY-SA 4.0), as the app's own file has the line. */
export const IDGAH = {
  before: 'किसी के जूते कड़े हो गये हैं, उनमें तेल डालने के लिए ', word: 'तेली', after: ' के घर भागा जाता है।',
  wrong: 'running to the tailor’s house to get them mended',
  right: 'now he runs to the oilman’s, for oil',
}
