// Draws the moving pieces on one canvas, over the sewn picture. The colours come from the app's own dyes.
import { looks } from '../Arrow'
import { TALL, WIDE, type Point } from '../route'
import { GLOW, along, type Thing, type World } from './engine'
import type { Toy } from './toys'

export type Dyes = Record<'thread' | 'deep' | 'light' | 'cotton' | 'water' | 'carbon' | 'dark', string>
export function readDyes(el: Element): Dyes {
  const css = getComputedStyle(el), dye = (name: string) => css.getPropertyValue(name).trim()
  return { thread: dye('--turmeric'), deep: dye('--turmeric-deep'), light: dye('--turmeric-wash'), cotton: dye('--cotton'), water: dye('--indigo-300'), carbon: dye('--cotton-line'), dark: dye('--indigo-950') }
}

const shapes = new Map<string, Path2D>()
const shape = (name: keyof typeof looks) => {
  if (!shapes.has(name)) shapes.set(name, new Path2D(looks[name]))
  return shapes.get(name)!
}

function piece(c: CanvasRenderingContext2D, dyes: Dyes, thing: Thing, x: number, y: number, angle: number, size = 1) {
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  if (thing === 'light') {
    c.rotate(angle)
    c.scale(1.9, 1)
    c.strokeStyle = dyes.light; c.lineWidth = 2.8; c.lineCap = 'round'
    c.stroke(shape('light'))
  } else if (thing === 'full' || thing === 'empty') {
    c.scale(1.35, 1.35)
    c.fillStyle = thing === 'full' ? dyes.thread : dyes.dark
    c.strokeStyle = thing === 'full' ? dyes.light : dyes.carbon; c.lineWidth = 1.3
    c.fill(shape('energy')); c.stroke(shape('energy'))
  } else {
    if (thing === 'water') c.rotate(angle)
    c.fillStyle = thing === 'water' ? dyes.water : thing === 'carbon' ? dyes.carbon : dyes.cotton
    c.strokeStyle = dyes.dark; c.lineWidth = 1
    c.fill(shape(thing)); c.stroke(shape(thing))
  }
  c.restore()
}

const BEAD = 13 // the room one piece of sugar takes on its thread
const FALL = 0.7 // seconds from the top of the thread to its place

// The sugar thread: it hangs loose, sways when a piece lands on it, and moves along when it is full.
function string(c: CanvasRenderingContext2D, dyes: Dyes, from: Point, to: Point, w: World, landed: number, still: boolean) {
  const long = Math.hypot(to.x - from.x, to.y - from.y), dx = (to.x - from.x) / long, dy = (to.y - from.y) / long
  const since = w.time - w.lastMade
  const sway = still ? 0 : 5 * Math.sin(since * 9) * Math.exp(-since * 1.6)
  const spot = (d: number): Point => {
    const off = sway * Math.sin((Math.PI * d) / long)
    return { x: from.x + dx * d - dy * off, y: from.y + dy * d + dx * off }
  }
  c.strokeStyle = dyes.thread; c.lineWidth = 2.6; c.lineCap = 'round'
  c.beginPath()
  for (let d = -20; d <= long + 6; d += 12) { const p = spot(d); if (d < 0) c.moveTo(p.x, p.y); else c.lineTo(p.x, p.y) }
  c.stroke()
  const most = Math.floor(long / BEAD) - 2, shown = Math.min(landed, most)
  for (let i = 0; i < shown; i++) { const p = spot(long - i * BEAD - 4); piece(c, dyes, 'sugar', p.x, p.y, 0, 1.45) }
  const knot = spot(long + 6)
  c.fillStyle = dyes.thread
  c.beginPath(); c.arc(knot.x, knot.y, 4.6, 0, 7); c.fill()
  return { slot: spot(long - Math.min(shown, most) * BEAD - 4), top: from }
}

// One frame. Sugar that has just reached its thread slides down it, so it is counted only once it is in its place.
export function paint(c: CanvasRenderingContext2D, scale: number, dyes: Dyes, toy: Toy, w: World, still: boolean) {
  c.setTransform(scale, 0, 0, scale, 0, 0)
  c.clearRect(0, 0, WIDE, TALL)

  for (const g of w.glows) {
    const age = Math.min(1, (w.time - g.since) / GLOW)
    c.globalAlpha = still ? 0.5 : 0.8 * (1 - age)
    c.fillStyle = dyes.thread
    c.beginPath(); c.arc(g.at.x, g.at.y, 7 + age * 9, 0, 7); c.fill()
    c.globalAlpha = 1
  }

  if (toy.string) {
    const flying = w.pieces.filter((p) => p.stream.id === 'sugar').length
    const sliding = still ? 0 : Math.max(0, FALL - (w.time - (w.landedAt ?? -9))) / FALL
    const landed = w.made - flying - (sliding > 0 ? 1 : 0)
    const { slot, top } = string(c, dyes, toy.string.from, toy.string.to, w, landed, still)
    if (sliding > 0) {
      const t = (1 - sliding) ** 2
      piece(c, dyes, 'sugar', top.x + (slot.x - top.x) * t, top.y + (slot.y - top.y) * t, 0, 1.45)
    }
  }
  // What has been built into the walls: one more cross stitch up the stem for each piece.
  if (toy.walls) for (let i = 0; i < Math.min(toy.walls.most, w.store.cellulose ?? 0); i++) {
    const { from, to, most } = toy.walls, x = from.x + ((to.x - from.x) * i) / most, y = from.y + ((to.y - from.y) * i) / most
    c.strokeStyle = dyes.cotton; c.lineWidth = 2.2; c.lineCap = 'round'
    c.beginPath(); c.moveTo(x - 6, y - 4); c.lineTo(x + 6, y + 4); c.moveTo(x + 6, y - 4); c.lineTo(x - 6, y + 4); c.stroke()
  }
  for (const [store, places] of Object.entries(toy.tokens ?? {}))
    for (let i = 0; i < (w.store[store] ?? 0); i++) piece(c, dyes, store as Thing, places[i].x, places[i].y, 0)

  for (const p of w.pieces) {
    const at = along(p.way, p.t)
    const wobble = still || p.stream.thing === 'light' ? 0 : 2.2
    const x = at.x + Math.sin(w.time * 3 + p.seed * 40) * wobble, y = at.y + Math.cos(w.time * 2.6 + p.seed * 60) * wobble
    c.globalAlpha = Math.min(1, p.t * 9, (1.02 - p.t) * 9)
    const thing = p.stream.turns && p.t >= p.stream.turns.at ? p.stream.turns.into : p.stream.thing
    piece(c, dyes, thing, x, y, at.angle, p.stream.thing === 'sugar' ? 1.45 : 1.2)
  }
  c.globalAlpha = 1
}
