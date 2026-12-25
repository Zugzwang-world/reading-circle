// Finds a body and limbs in a drawing, from the shape of its strokes and nothing else.
// It never knows what was drawn: a stroke that hangs below the body is something to walk on, whatever it was meant to be.
import type { Piece } from './stitches'

export type Point = { x: number; y: number }
export type Box = { l: number; t: number; r: number; b: number }
export type Role = 'body' | 'leg' | 'side' | 'top' | 'on' | 'eye'
export type Limb = {
  piece: Piece
  dots: Point[] // points along the stroke
  box: Box
  role: Role
  parent: number // the limb it hangs from, or -1
  group: number // strokes that stand apart from the rest have a group of their own
  pivot: Point // where it is sewn on
  way: Point // the direction from there to its far end, one unit long
  long: number
  split: boolean // sewn on at its middle, so its two halves swing opposite ways
  closed: boolean // its two ends nearly meet around something
  beat: number // where in the step this leg starts
}
export type Rig = { limbs: Limb[]; main: number; box: Box; gait: 'walk' | 'hop' | 'flutter' }

const wide = (b: Box) => b.r - b.l
const high = (b: Box) => b.b - b.t
const middle = (b: Box): Point => ({ x: (b.l + b.r) / 2, y: (b.t + b.b) / 2 })
const holds = (b: Box, p: Point, pad = 0) => p.x > b.l - pad && p.x < b.r + pad && p.y > b.t - pad && p.y < b.b + pad
export const around = (boxes: Box[]): Box => boxes.reduce((a, b) => ({ l: Math.min(a.l, b.l), t: Math.min(a.t, b.t), r: Math.max(a.r, b.r), b: Math.max(a.b, b.b) }))

function dotsOf(piece: Piece): Point[] {
  if (piece.kind === 'line') return piece.stitches.flatMap((s) => [{ x: s.x1, y: s.y1 }, { x: s.x2, y: s.y2 }])
  const reach = piece.size * 0.46
  return Array.from({ length: 12 }, (_, i) => ({ x: piece.x + Math.cos((i * Math.PI) / 6) * reach, y: piece.y + Math.sin((i * Math.PI) / 6) * reach }))
}
const thickness = (piece: Piece) => (piece.kind === 'line' ? piece.stitches[0]?.w ?? 0.01 : 0)
const threadIn = (l: Limb) => l.dots.reduce((sum, p, i) => (i ? sum + Math.hypot(p.x - l.dots[i - 1].x, p.y - l.dots[i - 1].y) : 0), 0)

function closes(piece: Piece, dots: Point[], box: Box) {
  if (piece.kind !== 'line' || dots.length < 12) return false
  const first = dots[0], last = dots[dots.length - 1]
  return Math.hypot(first.x - last.x, first.y - last.y) < 0.28 * Math.hypot(wide(box), high(box)) && Math.min(wide(box), high(box)) > 0.3 * Math.max(wide(box), high(box))
}

// The closest two points of two strokes. Long strokes are thinned out first, so a full cloth stays quick.
function gap(a: Limb, b: Limb) {
  const every = (l: Limb) => Math.max(1, Math.ceil(l.dots.length / 90))
  let best = { far: Infinity, on: a.dots[0] }
  for (let i = 0; i < a.dots.length; i += every(a)) for (let j = 0; j < b.dots.length; j += every(b)) {
    const far = Math.hypot(a.dots[i].x - b.dots[j].x, a.dots[i].y - b.dots[j].y)
    if (far < best.far) best = { far, on: a.dots[i] }
  }
  return best
}

export function findLimbs(pieces: Piece[]): Rig {
  const limbs: Limb[] = pieces.map((piece) => {
    const dots = dotsOf(piece), half = thickness(piece) / 2
    const box = around(dots.map((p) => ({ l: p.x - half, t: p.y - half, r: p.x + half, b: p.y + half })))
    return { piece, dots, box, role: 'body', parent: -1, group: -1, pivot: middle(box), way: { x: 0, y: -1 }, long: 0.01, split: false, closed: closes(piece, dots, box), beat: 0 }
  })
  const size = (l: Limb) => wide(l.box) * high(l.box)

  // Strokes drawn inside another stroke belong to it: spots, stripes, a face.
  const holder = limbs.map((l, i) => {
    let best = -1
    limbs.forEach((o, j) => {
      if (i === j || size(o) * 0.7 < size(l) || !holds(o.box, middle(l.box)) || (best >= 0 && size(o) > size(limbs[best]))) return
      if (l.dots.filter((p) => holds(o.box, p, 0.01)).length > l.dots.length * 0.8) best = j
    })
    return best
  })
  const outer = (i: number) => { while (holder[i] >= 0) i = holder[i]; return i }

  // Which strokes touch. Small hands leave gaps, so close enough counts.
  const all = around(limbs.map((l) => l.box))
  const near = 0.016 + 0.035 * Math.hypot(wide(all), high(all))
  const touching: Set<number>[] = limbs.map(() => new Set())
  limbs.forEach((a, i) => limbs.forEach((b, j) => {
    const one = outer(i), two = outer(j)
    if (j <= i || one === two || touching[one].has(two)) return
    if (a.box.l > b.box.r + near || b.box.l > a.box.r + near || a.box.t > b.box.b + near || b.box.t > a.box.b + near) return
    if (gap(a, b).far < near + (thickness(a.piece) + thickness(b.piece)) / 2) { touching[one].add(two); touching[two].add(one) }
  }))

  // Gather what touches into groups. In each, the body is the big stroke that most of the others are sewn to.
  const groups: number[][] = []
  limbs.forEach((l, i) => {
    if (l.group >= 0 || holder[i] >= 0) return
    const group = [i]
    l.group = groups.length
    for (const at of group) for (const next of touching[at]) if (limbs[next].group < 0) { limbs[next].group = groups.length; group.push(next) }
    groups.push(group)
  })
  limbs.forEach((l, i) => { if (holder[i] >= 0) { l.group = limbs[outer(i)].group; l.parent = holder[i]; l.role = 'on'; l.pivot = middle(l.box) } })
  const thread = groups.map((group) => group.reduce((sum, i) => sum + threadIn(limbs[i]), 0))
  const main = thread.indexOf(Math.max(...thread))

  groups.forEach((group) => {
    const heft = (i: number) => (wide(limbs[i].box) + high(limbs[i].box)) * (1 + 0.45 * touching[i].size)
    const body = group.reduce((a, b) => (heft(b) > heft(a) ? b : a))
    const whole = around(group.map((i) => limbs[i].box))
    const queue = [body], seen = new Set(queue)
    for (const at of queue) for (const next of touching[at]) {
      if (seen.has(next)) continue
      seen.add(next); queue.push(next)
      hang(limbs[next], limbs[at], at, whole)
    }
  })

  const mine = limbs.filter((l) => l.group === main)
  const legs = mine.filter((l) => l.role === 'leg').sort((a, b) => a.pivot.x - b.pivot.x)
  legs.forEach((l, i) => { l.beat = i * Math.PI })
  const box = around(mine.map((l) => l.box))
  const sides = mine.filter((l) => l.role === 'side' && (l.long > wide(box) * 0.24))
  const both = sides.some((l) => l.split) || (sides.some((l) => l.way.x < -0.3) && sides.some((l) => l.way.x > 0.3))
  findEyes(limbs, main)
  return { limbs, main, box, gait: legs.length ? 'walk' : both ? 'flutter' : 'hop' }
}

function hang(l: Limb, from: Limb, parent: number, whole: Box) {
  l.parent = parent
  l.pivot = gap(l, from).on
  const far = (a: Point, b: Point) => (Math.hypot(b.x - l.pivot.x, b.y - l.pivot.y) > Math.hypot(a.x - l.pivot.x, a.y - l.pivot.y) ? b : a)
  const tip = l.dots.reduce(far)
  l.long = Math.max(0.01, Math.hypot(tip.x - l.pivot.x, tip.y - l.pivot.y))
  l.way = { x: (tip.x - l.pivot.x) / l.long, y: (tip.y - l.pivot.y) / l.long }
  const left = l.pivot.x - l.box.l, right = l.box.r - l.pivot.x
  l.split = Math.min(left, right) > 0.3 * Math.max(left, right) && Math.min(left, right) > 0.02
  const down = l.box.b - l.pivot.y
  const reaches = l.box.b > whole.b - 0.18 * high(whole) && down > 0.45 * high(l.box) && down > 0.3 * l.long
  l.role = reaches ? 'leg' : Math.abs(l.way.x) > Math.abs(l.way.y) * 0.7 || l.way.y > 0 ? 'side' : 'top'
}

// Something like an eye: a small round mark high up inside a bigger shape. Two at the same height are better than one.
function findEyes(limbs: Limb[], main: number) {
  const marks = limbs.filter((l) => {
    if (l.role !== 'on' || l.group !== main) return false
    const home = limbs[l.parent]
    if (home.role === 'on') return false
    const w = wide(l.box), h = high(l.box), most = Math.max(w, h)
    return most < 0.3 * Math.max(wide(home.box), high(home.box)) && most < 3 * Math.min(w, h) && middle(l.box).y < home.box.t + 0.64 * high(home.box)
  }).sort((a, b) => a.pivot.y - b.pivot.y)
  if (!marks.length) return
  let pair: Limb[] = []
  for (const a of marks) for (const b of marks) {
    if (pair.length || a === b || a.parent !== b.parent) continue
    const home = limbs[a.parent].box
    if (Math.abs(a.pivot.y - b.pivot.y) < 0.16 * high(home) && Math.abs(a.pivot.x - b.pivot.x) > 0.1 * wide(home)) pair = [a, b]
  }
  for (const eye of pair.length ? pair : marks.slice(0, 1)) eye.role = 'eye'
}
