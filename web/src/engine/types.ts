// The shapes everything else is built on. A book is sections, a section is paragraphs, a paragraph is lines.
// A line id ("p2.l5") is unique inside its section and never changes once published.
export type Kind = 'scripture' | 'novel' | 'textbook' | 'children' | 'language' | 'selfhelp'

export type LangCode =
  | 'en-IN' | 'hi-IN' | 'bn-IN' | 'ta-IN' | 'te-IN' | 'mr-IN' | 'gu-IN' | 'kn-IN' | 'ml-IN' | 'pa-IN' | 'od-IN'

export type Line = { id: string; text: string }
export type Paragraph = { id: string; lines: Line[]; verse?: true } // verse: each line stands on its own

// One answer, found in one line of the section. Written in the book's own language.
export type Ask = { question: string; expected: string; proofLineId: string }

export type Section = {
  id: string // "s1"
  number: number
  title: string
  minutes: number // honest reading time at about 200 words a minute
  paragraphs: Paragraph[]
  moment?: SectionMoment // what the special moment needs for this section
  ask?: Ask // a question written ahead of time, for when Sarvam cannot give us one
  chapter?: { number: number; title: string } // a whole book shown chapter by chapter; title is '' when the number is all it has
}

export type Credit = {
  text: string // the credit line shown in the app
  source: string // "Project Gutenberg eBook #2518"
  url: string
  licence: string // "Public domain", "CC BY 4.0", "Written for this app"
}

export type Book = {
  id: string
  title: string
  author: string
  translator?: string
  year: string
  kind: Kind
  language: LangCode // the language the text is in
  blurb: string // one or two plain sentences: why pick this up
  hook: string // under 60 characters, the line on the shelf
  credit: Credit
  names: string[] // proper names, so speech recognition spells them right
  teller?: 'man' | 'woman' // who says "I" in it: in many Indian languages the verbs show it
  characters?: Character[]
  sections: Section[]
  part?: true // the app holds only some of this book, so nothing may say that the reader finished it
}

// who: one line, true from their first appearance, giving nothing away.
// called: the ways the text names them, when the name and its last word are not enough.
// speaksIn: sections where they speak though the lines never name them ("said his lady"). They come on stage there first.
export type Character = { id: string; name: string; who: string; called?: string[]; speaksIn?: string[] }

// A reading of the text by a real person. Never invented: a name, a date and a source every time.
export type View = {
  id: string
  who: string // "M. K. Gandhi"
  when: string // "1929"
  sortYear: number
  text: string
  form: 'quote' | 'summary' // quote = their words; summary = ours, and labelled so
  leansOn?: string[] // phrase ids of the verse this reading rests on (our reading of them)
  source: { name: string; url: string }
}

export type SectionMoment = {
  // scripture: one verse, many readers
  verse?: {
    ref: string // "2.47"
    original: string[] // Sanskrit lines, shown in silence
    phrases: { id: string; text: string }[] // the English verse cut into 4 to 9 phrases, in order; joined they are the verse
    lineIds: string[]
    ask: string // the question that opens it, never "what does it mean"
  }
  views?: View[] // sourced readings; also used by novels when a real critic or letter exists
  // textbook: a map of the section's facts, written ahead of time, each arrow checked against its line. Sarvam only chooses what to show.
  map?: {
    boxes: { id: string; label: string; x: number; y: number; icon?: string }[] // x, y in 0..100
    arrows: { id: string; from: string; to: string; verb: string; lineId: string }[]
  }
  // children: what to draw. The drawing stays on the phone.
  draw?: { ask: string }
  // self-help: small things to try before tomorrow
  tries?: { id: string; text: string; lineId: string }[]
  // novel: where the reader may take the story next
  steers?: string[]
}

// ---- the reader ----
export type Stage = 'read' | 'say' | 'see' | 'keep' | 'done'
export type MarkResult = 'right' | 'partly' | 'not_yet' | 'no_answer' | 'unsure'

export type AnswerRecord = {
  question: string
  expected: string
  lineIds: string[]
  answer: string
  result: MarkResult
  by: 'voice' | 'typing'
  at: number
}

export type SectionProgress = {
  stage: Stage
  lineId?: string // the last line reached
  heard?: boolean // the voice read it to them to its end, so it is not said that they read it
  answers: AnswerRecord[]
  startedAt: number
  doneAt?: number
}

// Something the reader said. Each one is a knot on their thread.
export type Thought = {
  id: string
  bookId: string
  sectionId: string
  lineId?: string
  kind: 'answer' | 'view' | 'keep' | 'note' | 'continuation' | 'try'
  text: string
  lang: LangCode
  by: 'voice' | 'typing' | 'together' // together = written with Sarvam, and labelled so
  at: number
}

export type Notice = {
  id: string
  kind: 'pick-up' | 'view-waiting' | 'note-waiting' | 'try-check' | 'words' | 'finished' | 'next-book'
  title: string
  body: string
  to: string // a route
  at: number
  readAt?: number
}
