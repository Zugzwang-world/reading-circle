// Turns the plain text (or a saved web page) of a public domain book into one file for the shelf, without anyone retyping a word.
//
//   node scripts/import-book.ts recipe.json source.txt src/books/my-book.ts
//
// The recipe holds everything that is ours (title, blurb, questions) and, for each section, the first and
// last words of the piece to cut:
//   { "exportName": "myBook", "comment": ["where the text is from and why it is free to use"],
//     "book": { ...every Book field except sections },
//     "sections": [{ "title": "", "from": "first words", "to": "last words", "verse": false, "moment": {} }] }
// Inside a moment, "line": "some words" is swapped for the id of the line that holds them, and the phrases of
// a verse are given ids and tied to their lines: together they must be those lines exactly.
// Before writing, the result is compared with the source, spaces aside. One wrong letter stops the import.
import { readFileSync, writeFileSync } from 'node:fs'
import type { Book, Paragraph, Section, SectionMoment } from '../src/engine/types.js'

export type VerseRecipe = { ref: string; original: string[]; phrases: string[]; ask: string }
type SectionRecipe = { title: string; from: string; to: string; verse?: boolean; moment?: { verse?: VerseRecipe } }
type Recipe = { exportName: string; comment: string[]; book: Omit<Book, 'sections'>; sections: SectionRecipe[] }

const ABBREVIATIONS = /(?:^|[\s"“(])(?:Mr|Mrs|Ms|Dr|St|Prof|Capt|Col|Rev|Messrs|No|vs|etc|viz|[A-Z])\.$/
const SPEAKING = /^\S+ (?:said|cried|asked|answered|replied|remarked|shouted|whispered|returned)\b/

// Raw text of one section, found by its first and last words. Line breaks inside the markers do not matter.
function cut(source: string, from: string, to: string, after: number): { text: string; end: number } {
  const find = (words: string, start: number) => {
    const pattern = words.trim().split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+')
    const found = new RegExp(pattern, 'g')
    found.lastIndex = start
    const match = found.exec(source)
    if (!match) throw new Error(`Not in the source after character ${start}: "${words}"`)
    return { start: match.index, end: match.index + match[0].length }
  }
  const first = find(from, after)
  const last = find(to, first.start)
  return { text: source.slice(first.start, last.end), end: last.end }
}

// A saved web page, down to its words: each closed block is a paragraph.
const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', mdash: '—', ndash: '–', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”' }
const textOfPage = (page: string) => page
  .replace(/<!--[\s\S]*?-->|<(style|script)[\s\S]*?<\/\1>/gi, '')
  .replace(/\s+/g, ' ')
  .replace(/<br[^>]*>/gi, '\n')
  .replace(/<\/(p|div|h\d|li|blockquote)>/gi, '\n\n')
  .replace(/<[^>]+>/g, '')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&(\w+);/g, (whole, name) => ENTITIES[name] ?? whole)
  .replace(/[\u200b\u2060]/g, '') // invisible page markers

// Things a typed-up book carries that are not the author's words: picture notes, footnote marks like [A] or [12],
// and _marks for italics_.
const withoutMarks = (text: string) => text.replace(/\[(Illustration[^\]]*|[A-Z]|\d+)\]/g, '').replace(/_/g, '')

// One line is one sentence. A short speech stays in one piece; a long one is cut between its sentences.
export function sentences(paragraph: string): string[] {
  const lines: string[] = []
  let start = 0
  let inQuote = false
  let speechFrom = 0
  for (let i = 0; i < paragraph.length; i++) {
    const c = paragraph[i]
    if (c === '"') inQuote = !inQuote
    if (c === '“') inQuote = true
    if ((c === '"' || c === '“') && inQuote) speechFrom = i
    if (c === '”') inQuote = false
    if (c !== ' ') continue
    const before = paragraph.slice(start, i)
    const next = paragraph.slice(i + 1)
    if (!/[.!?।]["”'’)]*$/.test(before) || /^[a-z]/.test(next) || ABBREVIATIONS.test(before)) continue
    if (/["”]$/.test(before) && SPEAKING.test(next)) continue
    if (inQuote) {
      const restOfSpeech = next.search(/["”]/)
      if (i - Math.max(start, speechFrom) < 90 || (restOfSpeech >= 0 && restOfSpeech < 40)) continue
    }
    lines.push(before)
    start = i + 1
  }
  lines.push(paragraph.slice(start))
  return lines
}

export function paragraphsOf(raw: string, verse = false): Paragraph[] {
  const blocks = withoutMarks(raw).split(/\n\s*\n/).filter((b) => b.trim())
  return blocks.map((block, p) => {
    const id = `p${p + 1}`
    const tidy = (s: string) => s.replace(/\s+/g, ' ').trim()
    // In verse a printed line is a line; one that is indented further belongs to the line above it.
    const texts = verse ? block.replace(/\n {4,}/g, ' ').split('\n').map(tidy).filter(Boolean) : sentences(tidy(block))
    return { id, lines: texts.map((text, l) => ({ id: `${id}.l${l + 1}`, text })) }
  })
}

const squeeze = (text: string) => text.replace(/\s+/g, '')
const wordsIn = (paragraphs: Paragraph[]) =>
  paragraphs.flatMap((p) => p.lines).reduce((n, l) => n + l.text.split(' ').length, 0)
export const minutesFor = (paragraphs: Paragraph[]) => Math.ceil(wordsIn(paragraphs) / 200)

// "line": "words" becomes "lineId": "p2.l5", so nobody counts lines by hand.
function placeLines(value: unknown, paragraphs: Paragraph[]): unknown {
  if (Array.isArray(value)) return value.map((v) => placeLines(v, paragraphs))
  if (!value || typeof value !== 'object') return value
  return Object.fromEntries(Object.entries(value).map(([key, v]) => {
    if (key !== 'line') return [key, placeLines(v, paragraphs)]
    const holders = paragraphs.flatMap((p) => p.lines).filter((l) => l.text.includes(String(v)))
    if (holders.length !== 1) throw new Error(`${holders.length} lines hold "${v}", expected one`)
    return ['lineId', holders[0].id]
  }))
}

// Gives the phrases of a verse their ids, and finds the lines they were cut from.
export function placeVerse(verse: VerseRecipe, paragraphs: Paragraph[]) {
  const lines = paragraphs.flatMap((p) => p.lines)
  const wanted = squeeze(verse.phrases.join(''))
  for (let from = 0; from < lines.length; from++) {
    for (let to = from + 1; to <= lines.length; to++) {
      const run = lines.slice(from, to)
      if (squeeze(run.map((l) => l.text).join('')) !== wanted) continue
      const phrases = verse.phrases.map((text, i) => ({ id: `f${i + 1}`, text }))
      return { ref: verse.ref, original: verse.original, phrases, lineIds: run.map((l) => l.id), ask: verse.ask }
    }
  }
  throw new Error(`The phrases of ${verse.ref} are not the lines of the text`)
}

const code = (value: unknown): string => {
  if (Array.isArray(value)) return `[${value.map(code).join(', ')}]`
  if (value && typeof value === 'object') return `{ ${Object.entries(value).map(([k, v]) => `${k}: ${code(v)}`).join(', ')} }`
  return JSON.stringify(value)
}

// Writes the book the way a person would lay it out: one line of the book on one line of the file.
export function bookFile(exportName: string, comment: string[], book: Book): string {
  const { sections, ...about } = book
  const out = [...comment.map((c) => `// ${c}`), `import type { Book } from '../engine/types.js'`, '', `export const ${exportName}: Book = {`]
  for (const [key, value] of Object.entries(about)) {
    if (value === undefined) continue
    if (key === 'characters') out.push('  characters: [', ...(value as unknown[]).map((c) => `    ${code(c)},`), '  ],')
    else out.push(`  ${key}: ${code(value)},`)
  }
  out.push('  sections: [')
  for (const s of sections) {
    out.push('    {', `      id: ${code(s.id)}, number: ${s.number}, title: ${code(s.title)}, minutes: ${s.minutes},`)
    if (s.moment) {
      out.push('      moment: {')
      for (const [key, value] of Object.entries(s.moment)) {
        const long = Array.isArray(value) && value.some((v) => typeof v === 'object')
        if (long) out.push(`        ${key}: [`, ...(value as unknown[]).map((v) => `          ${code(v)},`), '        ],')
        else out.push(`        ${key}: ${code(value)},`)
      }
      out.push('      },')
    }
    out.push('      paragraphs: [')
    for (const p of s.paragraphs) {
      out.push(`        { id: ${code(p.id)}, lines: [`, ...p.lines.map((l) => `          ${code(l)},`), '        ] },')
    }
    out.push('      ],', '    },')
  }
  return [...out, '  ],', '}', ''].join('\n')
}

if (import.meta.main) {
  const [recipePath, sourcePath, outPath] = process.argv.slice(2)
  const recipe: Recipe = JSON.parse(readFileSync(recipePath, 'utf8'))
  const raw = readFileSync(sourcePath, 'utf8').replace(/\r/g, '')
  const source = sourcePath.endsWith('.html') ? textOfPage(raw) : raw
  let at = 0
  const sections = recipe.sections.map((s, i): Section => {
    const piece = cut(source, s.from, s.to, at)
    at = piece.end
    const paragraphs = paragraphsOf(piece.text, s.verse)
    const ours = squeeze(paragraphs.flatMap((p) => p.lines).map((l) => l.text).join(''))
    if (ours !== squeeze(withoutMarks(piece.text))) throw new Error(`"${s.title}" does not match the source`)
    console.log(`s${i + 1} ${s.title}: ${wordsIn(paragraphs)} words, ${paragraphs.flatMap((p) => p.lines).length} lines, matches the source`)
    const moment = s.moment && (placeLines(s.moment, paragraphs) as SectionMoment)
    if (moment && s.moment?.verse) moment.verse = placeVerse(s.moment.verse, paragraphs)
    return { id: `s${i + 1}`, number: i + 1, title: s.title, minutes: minutesFor(paragraphs), ...(moment && { moment }), paragraphs }
  })
  writeFileSync(outPath, bookFile(recipe.exportName, recipe.comment, { ...recipe.book, sections }))
}
