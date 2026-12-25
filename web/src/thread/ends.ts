// Finds the thread that a screen is showing, and where it runs, in screen pixels.
// A screen marks its thread with data-thread: on an svg, a group or a path, or on a plain element that is a straight thread.
// data-thread="bead" is the short thread the companion sits on. It counts only when a screen has no longer one.
// data-thread-behind="selector" names what the thread hangs behind, so that it comes out from there and goes back in.
import { spread, type Spot } from './rope'
import { walk } from './yarn'

export type Ends = { el: Element; line: Spot[]; width: number }

const known = new Map<string, Spot[]>() // a long thread takes a moment to follow, and most of them hold still

function follow(d: string): Spot[] {
  let points = known.get(d)
  if (!points) {
    points = walk(d, 5).points
    if (known.size > 12) known.clear()
    known.set(d, points)
  }
  return points
}

// A thread that is still being pulled in shows only its first part. While one is carried over to it, a little more of it
// counts: up to the `length` the carried one has, times `share`, which shrinks to nothing.
type More = { length: number; share: number }

// The part of a drawn path that shows, from its start to wherever it has been pulled so far.
function pathOnScreen(path: SVGPathElement, more?: More): Spot[] {
  const d = path.getAttribute('d')
  const box = path.getScreenCTM()
  if (!d || !box || !path.getClientRects().length) return []
  let points = follow(d)
  let drawn = parseFloat(path.getAttribute('stroke-dasharray') ?? '')
  if (path.getAttribute('visibility') === 'hidden') drawn = 0
  if (more) drawn += Math.max(0, more.length - drawn) * more.share
  if (drawn >= 0 && !path.hasAttribute('pathLength')) {
    let used = 0, i = 1
    while (i < points.length && used < drawn) { used += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y); i++ }
    points = points.slice(0, i)
  }
  return points.map((p) => ({ x: box.a * p.x + box.c * p.y + box.e, y: box.b * p.x + box.d * p.y + box.f }))
}

// Only what is on the screen, and a little past its edges: a long page has thousands of pixels of thread.
function near(line: Spot[]): Spot[] {
  const inside = (p: Spot) => p.x > -40 && p.x < innerWidth + 40 && p.y > -40 && p.y < innerHeight + 40
  let first = 0, last = line.length - 1
  while (first <= last && !inside(line[first])) first++
  while (last > first && !inside(line[last])) last--
  return line.slice(first, last + 1)
}

export const lengthOf = (line: Spot[]) => line.reduce((sum, p, i) => (i ? sum + Math.hypot(p.x - line[i - 1].x, p.y - line[i - 1].y) : 0), 0)

export function measure(el: Element, more?: More): Ends | null {
  let line: Spot[], width = 3
  if (el instanceof SVGElement) {
    // A shadow is the same path moved a little, so the thread itself is the first path that is not moved.
    const paths = el instanceof SVGPathElement ? [el] : [...el.querySelectorAll<SVGPathElement>('path:not([transform])')]
    if (!paths.length) return null
    const [first, second] = paths
    line = el.getAttribute('data-thread') === 'bead' ? [...pathOnScreen(first).reverse(), ...pathOnScreen(second)] : pathOnScreen(first, more)
    const scale = getComputedStyle(first).vectorEffect === 'non-scaling-stroke' ? 1 : first.getScreenCTM()?.a ?? 1
    width = (parseFloat(getComputedStyle(first).strokeWidth) || 3) * scale
  } else {
    const r = el.getBoundingClientRect()
    const x = r.left + r.width / 2, y = r.top + r.height / 2
    line = r.height > r.width
      ? Array.from({ length: 20 }, (_, i) => ({ x, y: r.top + (r.height * i) / 19 }))
      : Array.from({ length: 20 }, (_, i) => ({ x: r.left + (r.width * i) / 19, y }))
    width = Math.min(r.width, r.height)
  }
  line = near(line)
  return lengthOf(line) > 16 ? { el, line, width } : null
}

// How solid an element looks, once everything around it has had its say.
export function solid(el: Element, within: Element): number {
  let opacity = 1
  for (let e: Element | null = el; e; e = e === within ? null : e.parentElement) opacity *= Number(getComputedStyle(e).opacity)
  return opacity
}

// The longest thread on a screen. The companion's own short one is the last choice.
export function threadOf(screen: Element, more?: More): Ends | null {
  const found = [...screen.querySelectorAll('[data-thread]')].map((el) => measure(el, more)).filter((e) => e !== null)
  const long = found.filter((e) => e.el.getAttribute('data-thread') !== 'bead')
  const choice = long.length ? long : found
  return choice.length ? choice.reduce((a, b) => (lengthOf(b.line) > lengthOf(a.line) ? b : a)) : null
}

export function hiddenBehind(el: Element): DOMRect | null {
  const name = el.getAttribute('data-thread-behind')
  return (name && document.querySelector(name)?.getBoundingClientRect()) || null
}

export type Round = { x: number; y: number; r: number }

// The companions on a screen that can be seen by now. A thread runs through a bead, so it is not drawn across its face.
export function beadsOn(screen: Element): Round[] {
  return [...screen.querySelectorAll('.bead-body')]
    .filter((el) => !el.closest('[data-thread-held]') && solid(el, screen) > 0.4)
    .map(roundOf).map((b) => ({ ...b, r: b.r - 2 }))
}

function roundOf(el: Element): Round {
  const box = el.getBoundingClientRect()
  return { x: box.left + box.width / 2, y: box.top + box.height / 2, r: box.height / 2 }
}

export type Rider = Round & { el: Element; share: number } // a bead on a thread, and how far along it sits

// The companion that sits on this thread, if there is one.
export function riderOn(line: Spot[], screen: Element): Rider | null {
  const places = spread(line)
  let best: Rider | null = null, closest = Infinity
  for (const el of screen.querySelectorAll('.bead')) {
    const body = el.querySelector('.bead-body')
    if (!body?.getClientRects().length) continue
    const b = roundOf(body)
    places.forEach((p, i) => {
      const gap = Math.hypot(p.x - b.x, p.y - b.y)
      if (gap < closest) { closest = gap; best = { ...b, el, share: i / (places.length - 1) } }
    })
  }
  return closest < 24 ? best : null
}
