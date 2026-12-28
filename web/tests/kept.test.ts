// The replies kept with the app: each still fits the book as it is now, and it stands in only when Sarvam cannot answer.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { getSection } from '../src/books'
import type { GlossReply } from '../src/engine/api-types'
import { keptFor, markOf, nameOf, orKept, wordsOf, type KeptFile } from '../src/engine/kept-with-app'
import { languages } from '../src/engine/languages'
import { splitWords } from '../src/moments/language/splitWords'
import '../lib/long-books'

const folder = resolve(import.meta.dirname, '../src/kept')
const files = readdirSync(folder).filter((file) => file.endsWith('.json')).map((file) => {
  const [book, lang] = file.split('.')
  return { file, book, lang, kept: JSON.parse(readFileSync(resolve(folder, file), 'utf8')) as KeptFile }
})
const all = files.flatMap(({ file, book, kept }) => Object.entries(kept).map(([name, one]) => ({ where: `${file} ${name}`, name, one, section: getSection(book, name.split('/')[1])?.section })))

test('every kept reply was made from the words that are in the book now', () => {
  assert.ok(all.length > 0)
  for (const { where, name, one, section } of all) assert.equal(one.of, section && markOf(wordsOf(section, name)), where)
})
test('every kept reply has its day and the steps Sarvam did, and none was written by us', () => {
  for (const { where, one } of all) {
    assert.match(one.made, /^2026-12-(2[5-9]|3\d)$/, where)
    assert.ok(one.reply.trace.length > 0 && one.reply.trace.every((step) => step.product !== 'This app'), where)
  }
})
test('a line that was opened has every word of the line, in its order', () => {
  for (const { where, name, one, section } of all.filter((k) => k.name.startsWith('gloss/')))
    assert.deepEqual((one.reply as GlossReply).words.map((w) => w.word), splitWords(wordsOf(section!, name)).map((w) => w.text), where)
})
test('no reply about scripture is kept: what a verse says is never looked up ahead of a reader', () => {
  for (const { book, file } of files) assert.notEqual(getSection(book, 's1')?.book.kind, 'scripture', file)
})

const [{ name }] = all.filter((k) => k.where.startsWith('idgah.en-IN'))
const gone = async () => { throw new Error('Sarvam cannot answer right now') }
const fresh = async () => ({ trace: [], words: [], meaning: '', literal: 'made just now' })

test('Sarvam is asked first, and its own reply is the one that is shown', async () => {
  assert.equal((await orKept('idgah', 'en-IN', name, fresh)).literal, 'made just now')
})
test('when it cannot answer, the kept reply is given, with its day and no claim about time', async () => {
  const reply = await orKept<GlossReply>('idgah', 'en-IN', name, gone)
  assert.ok(reply.words.length > 0)
  for (const step of reply.trace) assert.deepEqual([step.made, step.ms, step.cached], ['2026-12-25', 0, true])
})
test('where nothing is kept, the reader is told that Sarvam cannot answer', async () => {
  await assert.rejects(orKept('idgah', 'en-IN', nameOf.gloss('s1', 'p99.l1'), gone), /cannot answer/)
  await assert.rejects(orKept('idgah', 'ta-IN', name, gone), /cannot answer/)
  await assert.rejects(orKept('alice', 'en-IN', name, gone), /cannot answer/)
  assert.deepEqual(await keptFor('alice', 'en-IN'), [])
})

test('the line in eleven languages is the one in the book, and each language has its words and its recording', () => {
  const { book, section, line, says } = JSON.parse(readFileSync(resolve(folder, 'voices/line.json'), 'utf8'))
  assert.equal(getSection(book, section)!.section.paragraphs.flatMap((p) => p.lines).find((l) => l.id === line)?.text, says['en-IN'].text)
  assert.deepEqual(Object.keys(says).sort(), languages.map((l) => l.code).sort())
  for (const { code } of languages) assert.ok(says[code].text && says[code].heard && existsSync(resolve(folder, `voices/${code}.mp3`)), code)
})
