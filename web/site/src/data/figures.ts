// The numbers on the closing page. Each one is counted from the app, measured in a run that is part of this site, or taken
// from a page anybody can open. Nothing here is typed in from memory: change a book, a model or a price, and it follows.
import { chapters } from '../guide/chapters'
import recorded from '../guide/recorded.json'
import { books } from './books'
import { MODELS, stateOf, type ModelId } from './models'
import { OPEN } from './open'
import { PEOPLE, type Person } from './people'

/** Sarvam's own price page, pay as you go, before tax. */
export const PRICES = { page: 'https://docs.sarvam.ai/api/getting-started/pricing', on: '29 December 2026', letters: 2 / 1000, minute: 0.49, read: 10 / 1e6, written: 25 / 1e6, prism: 4 / 1e6 }
type Step = { product: string; numbers?: Record<string, number> }
const reply = (id: string) => (recorded as unknown as { id: string; reply: { lines?: Record<string, string> | { text: string }[]; trace: Step[] } }[]).find((r) => r.id === id)!.reply
const tokens = (id: string) => reply(id).trace.filter((s) => s.product === 'Sarvam 105B').reduce((n, s) => n + (s.numbers?.['tokens read'] ?? 0) * PRICES.read + (s.numbers?.['tokens written'] ?? 0) * PRICES.written, 0)
const hindi = Object.values(reply('hindi').lines ?? {}).reduce((n, l) => n + (typeof l === 'string' ? l : l.text).length, 0)

/** One section: "The log", the first of seven in Tagore's "The Home-Coming". Letters of the page as the app has it. */
export const PAGE = { title: 'The log', book: 'The Home-Coming', by: 'Tagore', lines: 26, letters: 2035, story: 13257, sections: 7, seconds: 10 }
// Prism does not say how much it read. The requests hold about 360 and 790 tokens, at four letters to a token.
const ASK = tokens('question') + 360 * PRICES.prism, SAY = (PAGE.seconds / 60) * PRICES.minute, CHECK = 790 * PRICES.prism
export interface Part { id: ModelId; does: string; rupees: number }
export const BY_EYE: Part[] = [{ id: '105b', does: 'writes the question', rupees: ASK }, { id: 'saaras', does: 'writes down what you say', rupees: SAY }, { id: 'prism', does: 'checks it against the line', rupees: CHECK }]
export const byEye = ASK + SAY + CHECK
/** Translating also has every line checked: three requests of about 1,000 tokens, which is one paisa. */
export const inHindi: Part = { id: 'translate', does: 'The same page in Hindi', rupees: PAGE.letters * PRICES.letters + tokens('hindi') + 3000 * PRICES.prism }
export const aloud: Part = { id: 'bulbul', does: 'And every line of it read aloud', rupees: hindi * PRICES.letters }
const share = PAGE.story / PAGE.letters
/** The whole story, seven answers and all. */
export const STORY = { eye: byEye * PAGE.sections, all: byEye * PAGE.sections + (inHindi.rupees + aloud.rupees) * share }
/** Exact to a tenth where the parts are shown, so that they add up; round everywhere else. */
export const exactly = (r: number) => `${(r * 100).toFixed(1)} paise`
export const about = (r: number) => (r < 1 ? `${Math.round(r * 10) * 10} paise` : r < 20 ? `₹${r.toFixed(1)}0` : `₹${Math.round(r)}`)

const sections = books.reduce((n, b) => n + b.sections, 0), hours = Math.round(books.reduce((n, b) => n + b.minutes, 0) / 60)
const models = (Object.keys(MODELS) as ModelId[]).filter((id) => stateOf(id) === 'open').length
export interface Fact { big: string; of?: string; says: string; to?: string; dye: string }
export const FACTS: Fact[] = [
  { big: String(books.length), of: 'books', says: `in ${sections} sections, about ${hours} hours of reading`, dye: '#b8323a' },
  { big: '11', of: 'languages', says: 'for the page, the question and the voice', dye: '#1f6e78' },
  { big: String(models), of: 'Sarvam products', says: 'taking turns in one loop, from your page to your answer', to: '#sarvam', dye: '#3b4a9a' },
  { big: '0', of: 'of 83', says: 'wrong answers called right in our own test, labelled by an AI', to: '#fool', dye: '#a8366a' },
  { big: '15', of: 'books', says: 'open to their last page with no connection, after one visit', dye: '#7c5310' },
  { big: String(chapters.filter((c) => c.id !== 'host' || OPEN.host === 'open').length), of: 'stops', says: 'in this tour, each one yours to try, with replies Sarvam really gave', dye: '#376b45' },
]

export interface Tried { id: string; p: Person; did: string }
const DID: Record<string, string> = { read: 'Read a page', say: 'Said it back', weak: 'Gave a lazy answer', theatre: 'Tried “Your turn”', child: 'Drew something', verse: 'Read a verse' }
/** Those who tried it and said yes to being shown, each of them once, with everything they did. With nobody there, the page says nothing about people. */
export const TRIED: Tried[] = []
for (const [id, p] of Object.entries(PEOPLE)) {
  if (!p || !(p.clip || p.liked)) continue
  const did = DID[id] ?? 'Tried it', met = p.who && TRIED.find((t) => t.p.who === p.who)
  if (met) met.did += `, ${did[0].toLowerCase()}${did.slice(1)}`; else TRIED.push({ id, p, did })
}

export interface Plan { when: string; name: string; says: string }
const waiting = ([['voice', 'In your own voice'], ['host', 'The host']] as const).filter(([k]) => OPEN[k] === 'soon').map(([, name]) => name)
/** What comes next. The first one is built, and leaves this list by itself on the day it is switched on. */
export const PLANS: Plan[] = [
  ...(waiting.length ? [{ when: 'Next', name: waiting.join(' · '), says: 'Built. Its first talks on Sarvam ran on 29 December.' }] : []),
  { when: 'Then', name: 'A circle that keeps up', says: 'Notes reach your friends without a new link.' },
  { when: 'Then', name: 'Native readers', says: 'Someone who grew up with each language checks it.' },
  { when: 'Later', name: 'A voice on any phone', says: 'A book read over a call, no smartphone needed.' },
]
