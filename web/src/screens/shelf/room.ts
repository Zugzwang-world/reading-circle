// The room behind the screens: its dye, and the page on its way from the door to the reading page.
// Both live outside the screens, so they carry straight on while one screen leaves and the next arrives.
import { getBook } from '../../books'
import type { Kind, Stage } from '../../engine/types'
import './rooms.css'

type Colour = [number, number, number]
const dyes: Record<Kind, Colour> = { scripture: [20, 24, 58], novel: [110, 27, 38], textbook: [31, 74, 47], children: [165, 42, 91], language: [35, 42, 99], selfhelp: [26, 28, 44] } // --room in rooms.css
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

const ground = document.createElement('div')
ground.className = 'ground'
ground.setAttribute('aria-hidden', 'true')
document.body.prepend(ground)

// ---- the dye ----
const now: Colour = [...dyes.scripture]
let goal: Colour = dyes.scripture
let speed = 9
let frame = 0
let last = 0

function soak(time: number) {
  const dt = Math.min(Math.max(0, time - last) / 1000, 0.05)
  last = time
  const part = still() ? 1 : 1 - Math.exp(-speed * dt)
  let left = 0
  for (let i = 0; i < 3; i++) { now[i] += (goal[i] - now[i]) * part; left = Math.max(left, Math.abs(goal[i] - now[i])) }
  const done = left < 0.5
  if (done) goal.forEach((v, i) => { now[i] = v })
  const colour = `rgb(${now.map(Math.round).join(' ')})`
  ground.style.backgroundColor = colour
  if (done) document.querySelector('meta[name=theme-color]')?.setAttribute('content', colour) // the phone's own bar takes the dye too
  frame = done ? 0 : requestAnimationFrame(soak)
}
function dyeTo(colour: Colour, quick = 9) {
  goal = colour
  speed = quick
  if (!frame && goal.some((v, i) => v !== now[i])) { last = performance.now(); frame = requestAnimationFrame(soak) }
}
export const dyeRoom = (kind: Kind) => dyeTo(dyes[kind])
// Between two books the room is between their dyes, and it follows the finger.
export function dyeBetween(a: Kind, b: Kind, part: number) {
  const t = Math.min(1, Math.max(0, (part - 0.15) / 0.7)), mix = t * t * (3 - 2 * t)
  dyeTo(a === b ? dyes[a] : (dyes[a].map((v, i) => v + (dyes[b][i] - v) * mix) as Colour), 24)
}

// ---- from the door to the page ----
// The page you see at the door grows into the page you read, and the dye runs along its hem.
let page: HTMLElement[] = []
const clearPage = () => { page.forEach((el) => el.remove()); page = [] }
export function growPage(from: HTMLElement, kind: Kind, stage: Stage = 'read') {
  clearPage()
  if (stage !== 'read' || still() || innerWidth >= 760) return // someone further on is not going to the page
  const [sheet, hem] = (page = ['ground-page', 'ground-hem'].map((name) => { const el = document.createElement('div'); el.className = name; el.dataset.kind = kind; return el }))
  ground.after(sheet, hem)
  const a = from.getBoundingClientRect(), b = sheet.getBoundingClientRect()
  const ease = 'cubic-bezier(.3, .9, .3, 1)'
  sheet.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})` }, { transform: 'none' }], { duration: 480, easing: ease })
  hem.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 420, delay: 140, easing: ease, fill: 'backwards' })
  // It lies under the reading page until that one is all there.
  const began = performance.now()
  const mine = page
  const look = () => {
    if (page !== mine) return // they went somewhere else
    if (document.querySelector('.read-sheet')) setTimeout(() => { if (page === mine) clearPage() }, 500)
    else if (performance.now() - began < 4000) setTimeout(look, 60)
    else clearPage()
  }
  setTimeout(look, 240)
}

// A book opened from a link, or a way out to another screen: the room follows the address.
function follow() {
  const [name, id = ''] = location.hash.replace(/^#\/?/, '').split(/[/?]/)
  const book = name === 'book' || name === 'read' ? getBook(id) : undefined
  if (name !== 'read') clearPage()
  if (book) dyeRoom(book.kind)
  else if (name) dyeRoom('scripture')
}
addEventListener('hashchange', follow)
follow()
