// Asks Sarvam ahead for replies that are the same for every reader, and keeps them with the app in src/kept, each with
// today's date. They stand in when Sarvam cannot answer or there is no connection.
// Start the app with `npm run dev`. Then say the book, the reader's language and what to keep:
//   node scripts/keep.ts home-coming hi-IN page/s1 question/s1
//   node scripts/keep.ts idgah en-IN gloss/s4/p1.l3 --list      (--list only says about what it would cost)
// Read what it prints before you build the app: a reply that is wrong is taken out by deleting its line in the file.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import type { GlossReply, QuestionReply, Traced, TranslateReply } from '../src/engine/api-types.ts'
import type { KeptFile } from '../src/engine/kept-with-app.ts'
import type { Section } from '../src/engine/types.ts'

const API = process.env.APP ?? 'http://localhost:5173'
const MOST = 20 // rupees. More than this in one go is left to be asked for in smaller pieces.
// About what each costs, from the app's own count: a page by its letters, the others by the piece.
const PAGE_PER_THOUSAND_LETTERS = 3, PIECE = 0.1

const [bookId, lang, ...rest] = process.argv.slice(2)
const names = rest.filter((word) => !word.startsWith('--'))
if (!names.length) throw new Error('Say the book, the language and what to keep, such as: home-coming hi-IN page/s1')

// The app's own modules, read the way the app reads them.
Object.assign(globalThis, { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} }, location: { hash: '', search: '', href: API }, addEventListener: () => {} })
const root = resolve(import.meta.dirname, '..')
const vite = await createServer({ root, configFile: false, appType: 'custom', logLevel: 'error', cacheDir: 'node_modules/.vite-keep', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, ws: false, watch: null } })
await vite.ssrLoadModule('/lib/long-books.ts')
const { getSection } = await vite.ssrLoadModule('/src/books/index.ts')
const { markOf, wordsOf } = await vite.ssrLoadModule('/src/engine/kept-with-app.ts')

const wanted = names.map((name) => {
  const [kind, sectionId, lineId] = name.split('/')
  const section: Section | undefined = getSection(bookId, sectionId)?.section
  const words = section ? wordsOf(section, name) : ''
  if (!words || !['page', 'question', 'gloss'].includes(kind)) throw new Error(`There is no ${name} in ${bookId}`)
  return { name, kind, sectionId, lineId, words, rupees: kind === 'page' ? (words.length / 1000) * PAGE_PER_THOUSAND_LETTERS : PIECE }
})
await vite.close()

const about = wanted.reduce((sum, w) => sum + w.rupees, 0)
for (const w of wanted) console.log(`${w.name}: ${w.words.length} letters, about ₹${w.rupees.toFixed(2)}`)
console.log(`Together about ₹${about.toFixed(2)}`)
if (rest.includes('--list')) process.exit(0)
if (about > MOST) throw new Error(`That is more than ₹${MOST} in one go`)

const where = resolve(root, `src/kept/${bookId}.${lang}.json`)
const kept: KeptFile = existsSync(where) ? JSON.parse(readFileSync(where, 'utf8')) : {}
const today = new Date().toLocaleDateString('en-CA') // 2026-12-28

for (const { name, kind, sectionId, lineId, words } of wanted) {
  const place = `book=${bookId}&section=${sectionId}&lang=${lang}`
  const asked = await (kind === 'gloss'
    ? fetch(`${API}/api/gloss`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ book: bookId, section: sectionId, lineId, lang }) })
    : fetch(`${API}/api/${kind === 'page' ? 'translate' : 'question'}?${place}`))
  const reply: Traced = await asked.json()
  // A question that had to be the one written ahead of time is not Sarvam's, and is not kept as if it were.
  if (!asked.ok || reply.trace.some((step) => step.product === 'This app')) { console.log(`\n${name}: nothing to keep, Sarvam did not answer (${asked.status})`); continue }
  kept[name] = { made: today, of: markOf(words), reply }
  console.log(`\n${name}\n${toRead(kind, reply, words)}`)
}
mkdirSync(resolve(root, 'src/kept'), { recursive: true })
// One reply on each line, so that one can be read, compared or deleted by itself.
if (Object.keys(kept).length) writeFileSync(where, `{\n${Object.entries(kept).map(([name, one]) => `${JSON.stringify(name)}: ${JSON.stringify(one)}`).join(',\n')}\n}\n`)
console.log(`\n${Object.keys(kept).length} kept in ${where}`)
process.exit(0)

function toRead(kind: string, reply: Traced, words: string): string {
  if (kind === 'gloss') { const g = reply as GlossReply; return `${words}\n${g.words.map((w) => `${w.word} = ${w.means || '?'}`).join(' | ')}\n${g.literal}\n${g.meaning}` }
  if (kind === 'question') { const q = reply as QuestionReply; return `${q.question}\n${q.expected}\nproof: ${q.lineIds.join(', ')}` }
  const { lines, unsure = [] } = reply as TranslateReply
  const texts = words.split('\n')
  return Object.entries(lines).map(([id, text], i) => `${texts[i]}\n  ${text}${unsure.includes(id) ? '   (Prism still doubts this one)' : ''}`).join('\n')
}
