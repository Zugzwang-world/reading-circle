// The shelf itself: every line can be found, every question can be proved, every text says where it comes from.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { books } from '../src/books'
import { numberedLines } from '../src/engine/lines'
import '../lib/long-books'

const sections = books.flatMap((book) => book.sections.map((section) => ({ book, section, where: `${book.id} ${section.id}`, lines: numberedLines(section) })))

test('every section has lines, and no line id is used twice in it', () => {
  for (const { where, lines } of sections) {
    assert.ok(lines.length > 0, where)
    assert.equal(new Set(lines.map((l) => l.id)).size, lines.length, where)
    for (const l of lines) assert.ok(l.text.trim(), `${where} ${l.id}`)
  }
})

// Scripture is never given one. The three whole novels have them for their first eight sections only.
const WHOLE_NOVELS = ['alice', 'time-machine', 'pride-and-prejudice']
test('a question written ahead of time has an answer, and a line of that section to prove it', () => {
  for (const { book, section, where, lines } of sections) {
    if (book.kind === 'scripture' || (WHOLE_NOVELS.includes(book.id) && section.number > 8)) continue
    assert.ok(section.ask?.question.trim() && section.ask.expected.trim(), where)
    assert.ok(lines.some((l) => l.id === section.ask!.proofLineId), where)
  }
})

test('every text says where it comes from and under which licence', () => {
  for (const { id, credit } of books) assert.ok(credit.text && credit.source && credit.licence && credit.url, id)
})

test('a verse is its phrases, joined, word for word', () => {
  const words = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu)!.join(' ')
  for (const { section, where, lines } of sections) {
    const verse = section.moment?.verse
    if (!verse) continue
    const page = lines.filter((l) => verse.lineIds.includes(l.id)).map((l) => l.text).join(' ')
    assert.ok(words(page).includes(words(verse.phrases.map((p) => p.text).join(' '))), where)
  }
})

test('every reading of a verse has a name, a date and a source with an address', () => {
  for (const { section, where } of sections) for (const v of section.moment?.views ?? []) assert.ok(v.who && v.when && v.source.name && /^https:/.test(v.source.url), `${where} ${v.id}`)
})
