// Turns a book prepared as a folder of JSON (text.json, book.json and sometimes views.json) into a shelf file.
//
//   node scripts/import-json-book.ts folder extra.json src/books/my-book.ts
//
// extra.json holds what the folder does not: the export name, the comment at the top, any Book fields to set
// (hook, names, characters), and for each section its moment. A verse is written as phrases and checked
// against the text. "leansOn" ties a reading to the phrases it rests on: { "view-id": ["f1", "f3"] }.
// Anything the folder marks as not confirmed stays out.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Book, Paragraph, Section, SectionMoment, View } from '../src/engine/types.js'
import { bookFile, minutesFor, placeVerse, type VerseRecipe } from './import-book.ts'

type TheirLine = { id: string; text: string }
type TheirText = { chapters: { id: string; paragraphs: { id: string; lines: TheirLine[] }[] }[] }
type TheirBook = {
  id: string; title: string; author: string; translator: string | null; year: number; one_line: string
  rights: { status: string; credit_line: string; confirmed: boolean }
  source: { name: string; url: string }
  sections: { id: string; title: string; from: string; to: string }[]
}
type TheirView = {
  id: string; section: string; who: string; year: number; work: string; form: 'quote' | 'summary'
  text: string; source_url: string; confirmed: boolean
}
type Extra = {
  exportName: string
  comment: string[]
  book: Partial<Book> & Pick<Book, 'kind' | 'language' | 'hook' | 'names'>
  sections: Record<string, { moment?: Omit<SectionMoment, 'verse'> & { verse?: VerseRecipe }; leansOn?: Record<string, string[]> }>
}

const read = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8'))
const [folder, extraPath, outPath] = process.argv.slice(2)
const text = read<TheirText>(join(folder, 'text.json'))
const about = read<TheirBook>(join(folder, 'book.json'))
const viewsPath = join(folder, 'views.json')
const theirViews = existsSync(viewsPath) ? read<TheirView[]>(viewsPath) : []
const extra = read<Extra>(extraPath)
if (!about.rights.confirmed) throw new Error(`The rights to ${about.title} are not confirmed`)

// "c1.p2.l5" is unique in their whole book; inside one of our sections "p2.l5" is enough.
const withoutChapter = (id: string) => id.replace(/^c\d+\./, '')

function paragraphsBetween(from: string, to: string): Paragraph[] {
  const paragraphs: Paragraph[] = []
  let inside = false
  for (const p of text.chapters.flatMap((c) => c.paragraphs)) {
    const lines: TheirLine[] = []
    for (const line of p.lines) {
      if (line.id === from) inside = true
      if (inside) lines.push({ id: withoutChapter(line.id), text: line.text })
      if (line.id === to) {
        if (lines.length) paragraphs.push({ id: withoutChapter(p.id), lines })
        if (!paragraphs.length) throw new Error(`${to} comes before ${from}`)
        return paragraphs
      }
    }
    if (lines.length) paragraphs.push({ id: withoutChapter(p.id), lines })
  }
  throw new Error(`No lines from ${from} to ${to}`)
}

const viewsFor = (sectionId: string, leansOn: Record<string, string[]>): View[] => theirViews
  .filter((v) => v.section === sectionId && v.confirmed)
  .sort((a, b) => a.year - b.year)
  .map((v) => ({
    id: v.id, who: v.who, when: String(v.year), sortYear: v.year, text: v.text, form: v.form,
    ...(leansOn[v.id] && { leansOn: leansOn[v.id] }),
    source: { name: v.work, url: v.source_url },
  }))

const sections = about.sections.filter((s) => extra.sections[s.id]).map((s, i): Section => {
  const paragraphs = paragraphsBetween(s.from, s.to)
  const ids = paragraphs.flatMap((p) => p.lines).map((l) => l.id)
  if (new Set(ids).size !== ids.length) throw new Error(`${s.id} crosses a chapter and repeats a line id`)
  const { moment = {}, leansOn = {} } = extra.sections[s.id]
  const { verse, ...rest } = moment
  const views = viewsFor(s.id, leansOn)
  const ours: SectionMoment = { ...(verse && { verse: placeVerse(verse, paragraphs) }), ...(views.length && { views }), ...rest }
  console.log(`s${i + 1} ${s.title}: ${ids.length} lines, ${views.length} views`)
  return { id: `s${i + 1}`, number: i + 1, title: s.title, minutes: minutesFor(paragraphs), ...(Object.keys(ours).length && { moment: ours }), paragraphs }
})

writeFileSync(outPath, bookFile(extra.exportName, extra.comment, {
  id: about.id, title: about.title, author: about.author, ...(about.translator && { translator: about.translator }),
  year: String(about.year), blurb: about.one_line,
  credit: { text: about.rights.credit_line, source: about.source.name, url: about.source.url, licence: about.rights.status },
  ...extra.book, sections,
}))
