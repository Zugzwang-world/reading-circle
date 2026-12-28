// Notes that travel in a link: one for one person, and a whole circle's, passed from hand to hand.
import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { circlesIn, forgetCircle, joinCircle, keepCircle, linkOf, LONGEST, MOST_NOTES, notesOf, openCircle, pack, startCircle, type OpenedCircle } from '../src/engine/circle'
import { fromAddress, lengthen, shorten, toAddress } from '../src/engine/letters'
import { numberedLines } from '../src/engine/lines'
import { getSection } from '../src/books'
import { change, getTogether, hasPassed, linkTo, markOpened, pack as packOne, receive, send, unpack, type Note } from '../src/engine/together'
import { inOurWords, isSound, sampleRoute } from '../src/screens/together/sample'

Object.assign(location, { origin: 'http://localhost', pathname: '/' })
const today = Math.floor(Date.now() / 86_400_000)
const lines = numberedLines(getSection('home-coming', 's1')!.section)
const note = (more: Partial<Note> = {}): Note => ({ bookId: 'home-coming', sectionId: 's1', lineId: lines[2].id, from: 'Amma', lang: 'hi-IN', to: null, words: 'यहाँ रुकना।', day: today, dye: 'madder', ...more })
const draft = (more: Partial<Note> = {}) => { const { day: _, ...rest } = note(more); return rest }
const wipe = () => change({ name: '', arrived: [], sent: [], circles: [] })
const open = (link: string): OpenedCircle => {
  const [book, packed] = link.split('#/circle/')[1].split('/')
  const opened = openCircle(book, packed)
  assert.ok(!('problem' in opened), 'the link opens')
  return opened
}
const circle = (id: string) => getTogether().circles.find((c) => c.id === id)!
beforeEach(wipe)

test('letters come back exactly as they went, in every script', () => {
  for (const words of ['plain "quoted" \\ words\nin two lines', 'माखन एक शब्द नहीं बोलता', 'সবাই হাসছে', 'ਪੰਜਾਬੀ', 'ગુજરાતી', 'ଓଡ଼ିଆ', 'தமிழ்', 'తెలుగు', 'ಕನ್ನಡ', 'മലയാളം', 'क\u200dष é — “so” ‘it’ … goes', '🙂 and 文字', 'हिन्दी and বাংলা side by side'])
    assert.equal(JSON.parse(lengthen(fromAddress(toAddress(shorten(JSON.stringify([words])))))) [0], words)
})
test('a Hindi letter takes one byte, not three', () => {
  const words = 'क'.repeat(400)
  assert.equal(shorten(words).length, 401)
  assert.equal(new TextEncoder().encode(words).length, 1200)
})

test('a link made before there were circles still opens, as the same note', () => {
  // Written the way version 1 writes them. Links like this are in people's chats.
  const old = 'WzEsImhvbWUtY29taW5nIiwiczEiLCJwMS5sMyIsIkFtbWEiLCJoaS1JTiIsImVuLUlOIiwi4KSv4KS54KS-4KSBIOCksOClgeCkleCkqOCkvuClpCIsMjA4MTQsMF0'
  const opened = unpack(old)
  assert.ok('note' in opened)
  assert.deepEqual(opened.note, note({ lineId: 'p1.l3', to: 'en-IN', day: 20814 }))
  assert.equal(packOne(opened.note), old)
})

test('notes gather as the link goes round, and nobody has one twice', () => {
  const home = startCircle('Home', 'home-coming')
  send(draft(), home.id)
  const first = linkOf(getTogether(), circle(home.id), 'home-coming').link
  wipe() // the second reader's device
  assert.equal(keepCircle('home-coming', open(first)).length, 1)
  assert.equal(keepCircle('home-coming', open(first)).length, 0, 'the same link twice brings nothing')
  send(draft({ from: 'Ravi', lang: 'en-IN', words: 'I stopped here.' }), home.id)
  const second = linkOf(getTogether(), circle(home.id), 'home-coming').link
  wipe() // and back at the first reader's, who still has their own
  joinCircle(home, 'home-coming')
  send(draft(), home.id)
  assert.equal(keepCircle('home-coming', open(second)).length, 1, 'their own note does not come back as someone else’s')
  assert.deepEqual(notesOf(getTogether(), home.id, 'home-coming').map((n) => [n.from, n.mine]).sort(), [['Amma', true], ['Ravi', false]])
  assert.equal(circlesIn(getTogether(), 'home-coming')[0].name, 'Home')
})

test('a note left for one person never goes into a circle’s link', () => {
  const home = startCircle('Home', 'home-coming')
  receive(note({ words: 'केवल तुम्हारे लिए' }), 'private')
  send(draft({ words: 'Only for you' }))
  send(draft({ words: 'For all of us' }), home.id)
  const { link, going } = linkOf(getTogether(), home, 'home-coming')
  assert.deepEqual(going.map((n) => n.words), ['For all of us'])
  assert.deepEqual(open(link).notes.map((n) => n.note.words), ['For all of us'])
})
test('one circle’s notes do not go into another’s, nor one book’s into another’s', () => {
  const home = startCircle('Home', 'home-coming'), office = startCircle('Office', 'home-coming')
  joinCircle(home, 'leaf')
  send(draft({ words: 'home' }), home.id); send(draft({ words: 'office' }), office.id)
  assert.deepEqual(linkOf(getTogether(), home, 'home-coming').going.map((n) => n.words), ['home'])
  assert.equal(linkOf(getTogether(), circle(home.id), 'leaf').going.length, 0)
})

test('what does not fit in a link is said, and the reader’s own note goes first', () => {
  const home = startCircle('Home', 'home-coming')
  const long = (n: number) => `${n} ` + 'यह लंबी पर्ची है। '.repeat(40)
  keepCircle('home-coming', { circle: home, by: { name: '', dye: 'teal' }, lost: 0, notes: Array.from({ length: 20 }, (_, i) => { const o = unpack(packOne(note({ words: long(i), day: today - 1 }))); assert.ok('note' in o); return o }) })
  send(draft({ from: 'Ravi', words: long(99), day: today - 9 } as Partial<Note>), home.id)
  const { link, going, staying } = linkOf(getTogether(), circle(home.id), 'home-coming')
  assert.ok(link.length < LONGEST + 60, `${link.length} letters`)
  assert.ok(going.length >= 9, `${going.length} long notes go`)
  assert.equal(going.length + staying.length, 21)
  assert.ok(going.some((n) => n.mine))
  assert.equal(open(link).notes.length, going.length)
})
test('a full circle of short notes keeps to the most a link may hold', () => {
  const home = startCircle('Home', 'home-coming')
  for (let i = 0; i < MOST_NOTES + 6; i++) send(draft({ words: `note ${i}` }), home.id)
  assert.equal(linkOf(getTogether(), home, 'home-coming').going.length, MOST_NOTES)
})

test('one bad note is left out and counted, the others stay', () => {
  const good = note(), gone = note({ lineId: 'p99.l1' }), odd = { ...note(), lang: 'xx-IN' as never }, empty = note({ words: ' ' })
  const opened = openCircle('home-coming', pack({ id: 'abcdef', name: 'Home', books: [] }, { name: '', dye: 'teal' }, [good, gone, odd, empty]))
  assert.ok(!('problem' in opened))
  assert.equal(opened.notes.length, 1)
  assert.equal(opened.lost, 3)
})
test('a link that is not sound is refused, whatever is in it', () => {
  const as = (list: unknown) => toAddress(shorten(JSON.stringify(list)))
  for (const packed of ['', 'x', '****', as([1, 'abcdef', 'Home', '', 0, []]), as([2, '../..', 'Home', '', 0, []]), as([2, 'abcdef', 7, '', 0, []]), as([2, 'abcdef', 'Home', '', 0, 'notes']), as({}), as(null), 'A'.repeat(LONGEST * 2)])
    assert.deepEqual(openCircle('home-coming', packed), { problem: 'broken' })
  assert.deepEqual(openCircle('no-such-book', as([2, 'abcdef', 'Home', '', 0, []])), { problem: 'no-book' })
  const cut = pack({ id: 'abcdef', name: 'Home', books: [] }, { name: '', dye: 'teal' }, [note()]).slice(0, -9)
  assert.deepEqual(openCircle('home-coming', cut), { problem: 'broken' }, 'a link cut short in a message')
})
test('a link full of notes cannot push out a note meant for this reader alone', () => {
  receive(note({ words: 'केवल तुम्हारे लिए' }), 'private')
  for (let k = 0; k < 14; k++) {
    const notes = Array.from({ length: MOST_NOTES }, (_, i) => note({ words: `${k} ${i}` }))
    keepCircle('home-coming', open(`#/circle/home-coming/${pack({ id: 'abcdef', name: 'x', books: [] }, { name: '', dye: 'teal' }, notes)}`))
  }
  assert.ok(getTogether().arrived.some((n) => n.id === 'private'))
  assert.equal(getTogether().arrived.length, 241)
})

test('a note is ready once its line has been read, and not before', () => {
  const at = (lineId: string) => ({ s1: { stage: 'read' as const, answers: [], startedAt: 1, lineId } })
  assert.equal(hasPassed(note(), undefined), false)
  assert.equal(hasPassed(note(), at(lines[1].id)), false)
  assert.equal(hasPassed(note(), at(lines[2].id)), true)
  assert.equal(hasPassed(note({ sectionId: 's2', lineId: 'p1.l1' }), at(lines.at(-1)!.id)), false)
})
test('whoever left a note at a line has read it, so an answer there is ready', () => {
  assert.equal(hasPassed(note(), undefined), false)
  send(draft())
  assert.equal(hasPassed(note(), undefined), true)
  assert.equal(hasPassed(note({ lineId: lines[1].id }), undefined), true)
  assert.equal(hasPassed(note({ lineId: lines[3].id }), undefined), false)
})

test('a circle taken off the device takes its notes along, and no others', () => {
  const home = startCircle('Home', 'home-coming')
  const mine = send(draft(), home.id), other = send(draft({ words: 'Only for you' }))
  markOpened(mine.id)
  forgetCircle(home.id, 'home-coming')
  assert.deepEqual(getTogether().sent.map((n) => n.id), [other.id])
  assert.equal(getTogether().circles.length, 0)
  assert.ok(linkTo(other).includes('#/note/'))
})

test('the sample is only what we wrote: a link that adds a note to it is not sound', () => {
  const sample = open(`#${sampleRoute()}`)
  assert.equal(sample.notes.length, 5)
  assert.ok(isSound(sample))
  for (const { note: n, id } of sample.notes) for (const lang of ['en-IN', 'hi-IN'] as const) assert.ok(n.lang === lang || inOurWords(id, lang), `${n.lang} into ${lang}`)
  const added = open(`#/circle/home-coming/${pack({ id: 'sample', name: '', books: [] }, { name: '', dye: 'teal' }, [...sample.notes.map((n) => n.note), note()])}`)
  assert.equal(isSound(added), false)
  const own = open(`#/circle/home-coming/${pack({ id: 'abcdef', name: 'Home', books: [] }, { name: '', dye: 'teal' }, [note()])}`)
  assert.ok(isSound(own))
})
