// A drawing that has got up. Its own strokes, bent and swung on springs: nothing is added to what the child drew.
// Distances are shares of the cloth's width, the same as the strokes, and heights are measured up from the ground.
import { INSIDE, paint, paintStamp } from './paint'
import { around, findLimbs, type Limb, type Point, type Rig } from './rig'
import type { Piece } from './stitches'

export type Floor = { left: number; right: number; ground: number; tilt: number } // tilt: -1 left side low, 1 right side low
type Room = { wide: number; high: number } // the most space it may take up
const PULL = 2.6 // gravity
const LIFT = 2 // seconds for the strokes to come off the cloth and gather
const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v))
const between = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => { const u = clamp(t, 0, 1); return u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2 }

export class Creature {
  readonly rig: Rig
  readonly scale: number
  readonly size: Room
  x = 0.5
  up = 0
  target: number | null = null
  roams = true // goes for walks of its own accord
  hurry = 1 // how many times its usual pace
  held: Point | null = null // where a finger is holding it: x, and y as height above the ground
  onLand: (force: number) => void = () => {}
  private vx = 0
  private vup = 0
  private facing = 1
  private face = 1
  private squash = 0
  private vsquash = 0
  private lean = 0
  private step = 0 // how far through a stride
  private time = Math.random() * 5
  private pause = 1.1
  private hopIn = 0
  private blinkIn = 0.9
  private shut = 0
  private twirl = 0
  private pokes: number[] = []
  private untouched = 0
  private angles: number[]
  private speeds: number[]
  private apart: { x: number; up: number; vx: number; vup: number; raise: number; far: number }[]
  private foot: Point
  private tall: number
  private reach: { left: number; right: number }
  private stride: number

  constructor(pieces: Piece[], room: Room, private rise = LIFT) {
    const rig = (this.rig = findLimbs(pieces)), { box, limbs } = rig
    const all = around(limbs.map((l) => l.box)), w = Math.max(0.01, all.r - all.l), h = Math.max(0.01, all.b - all.t)
    this.scale = Math.min(room.high / h, room.wide / w, Math.max(1, 0.32 / Math.max(w, h)), 2)
    this.size = { wide: (box.r - box.l) * this.scale, high: (box.b - box.t) * this.scale }
    this.foot = { x: (box.l + box.r) / 2, y: box.b }
    this.tall = Math.max(0.01, box.b - box.t)
    this.reach = { left: (this.foot.x - all.l) * this.scale, right: (all.r - this.foot.x) * this.scale }
    this.angles = limbs.map(() => 0)
    this.speeds = limbs.map(() => 0)
    const legs = limbs.filter((l) => l.role === 'leg')
    this.stride = Math.max(0.03, (legs.reduce((sum, l) => sum + l.long, 0) / (legs.length || 1)) * this.scale * 0.8)
    const groups = Math.max(...limbs.map((l) => l.group)) + 1
    this.apart = Array.from({ length: groups }, (_, g) => {
      const own = around(limbs.filter((l) => l.group === g).map((l) => l.box))
      return { x: this.x, up: 0, vx: 0, vup: 0, raise: Math.max(0, own.b - box.b), far: Math.hypot((own.l + own.r) / 2 - this.foot.x, (own.t + own.b - box.t - box.b) / 2) }
    })
    if (this.rising) this.up = 0.1
  }
  get rising() { return this.rise < LIFT }
  putAt(x: number) { this.x = x; for (const a of this.apart) a.x = x }

  // ---- what a finger can do to it
  poke(side: number) {
    const now = this.wake()
    this.pokes = [...this.pokes.filter((t) => now - t < 1700), now]
    this.vup = 0.62 + Math.random() * 0.12
    this.vx = -side * 0.22
    this.vsquash -= 3
    this.shut = 1; this.blinkIn = 0.35
    this.speeds.forEach((_, i) => { this.speeds[i] += (Math.random() - 0.5) * 16 })
    if (this.pokes.length >= 3) { this.twirl = 1; this.pokes = []; this.vup = 0.95 } // tickled: it goes right round
  }
  turnRound() { this.facing *= -1; this.face = this.facing } // the still version's answer to a poke
  press() { this.wake(); this.vsquash -= 2.2 }
  hold(at: Point) { this.wake(); this.held = at }
  drop() { this.held = null; this.pause = 1.2 }
  call(x: number) { this.wake(); this.target = x }
  private wake() { this.untouched = 0; return performance.now() }

  move(dt: number, floor: Floor) {
    this.time += dt
    const left = Math.min(floor.left + this.reach.left, 0.5 * (floor.left + floor.right)), right = Math.max(floor.right - this.reach.right, 0.5 * (floor.left + floor.right))
    const wasX = this.vx, wasUp = this.vup
    if (this.rising) { this.rise += dt; this.up = 0.1 } else this.travel(dt, floor.tilt, left, right)

    const cap = (v: number) => clamp(v / dt, -15, 15)
    const ax = cap(this.vx - wasX), aup = cap(this.vup - wasUp)
    // The body gives a little on landing and stretches a little in the air.
    this.vsquash += ((clamp(this.vup * 0.16, -0.1, 0.16) - this.squash) * 230 - this.vsquash * 13) * dt
    this.squash = clamp(this.squash + this.vsquash * dt, -0.42, 0.34)
    const leanTo = this.held ? clamp(-this.vx * 0.5, -0.7, 0.7) : clamp(this.vx * 0.7, -0.22, 0.22) - floor.tilt * 0.16
    this.lean += (leanTo * Math.sign(this.face || 1) - this.lean) * Math.min(1, dt * 9)
    if (Math.abs(this.vx) > 0.03 && !this.held) this.facing = Math.sign(this.vx)
    this.face += (this.facing - this.face) * Math.min(1, dt * 11)
    this.twirl = Math.max(0, this.twirl - dt * 1.25)
    this.swing(dt, ax, aup)
    this.blink(dt)
    for (const a of this.apart) { // whatever was drawn apart from it comes along a moment later
      const pull = 70 / (1 + a.far * 3)
      a.vx += ((this.x - a.x) * pull - a.vx * 9) * dt; a.x += a.vx * dt
      a.vup += ((this.up - a.up) * pull - a.vup * 9) * dt; a.up = Math.max(0, a.up + a.vup * dt)
    }
  }

  private travel(dt: number, tilt: number, left: number, right: number) {
    const { gait } = this.rig
    this.untouched += dt
    if (this.held) {
      this.vx += ((this.held.x - this.x) * 190 - this.vx * 17) * dt
      this.vup += ((this.held.y - this.up) * 190 - this.vup * 17) * dt
    } else {
      const down = this.up <= 0, slides = Math.abs(tilt) > 0.12
      if (slides) { this.target = null; this.untouched = 0; this.pause = 1 }
      if (this.roams && this.target === null && down && this.untouched < 45 && (this.pause -= dt) < 0) {
        this.target = this.x > (left + right) / 2 ? between(left, this.x, Math.random() * 0.45) : between(right, this.x, Math.random() * 0.45)
        this.pause = 1.8 + Math.random() * 2.6
      }
      const want = this.target === null ? 0 : clamp(this.target, left, right) - this.x
      if (Math.abs(want) < 0.012) this.target = null
      const going = this.target !== null, pace = Math.sign(want) * clamp(Math.abs(want) * 3, 0.05, 0.17 * this.hurry)
      const hovers = gait === 'flutter' && going
      if (hovers) this.vup += ((0.13 + Math.sin(this.time * 5) * 0.02 - this.up) * 34 - this.vup * 7) * dt
      else if (!down || this.vup > 0) this.vup -= (gait === 'flutter' && this.up < 0.2 ? PULL * 0.35 : PULL) * dt
      if (gait === 'hop' && going && down && (this.hopIn -= dt) < 0) {
        this.vup = 0.5; this.hopIn = 0.2
        this.vx = clamp(want / 0.38, -0.36 * this.hurry, 0.36 * this.hurry)
      } else if (gait === 'hop' && down) this.vx *= 1 - Math.min(1, dt * 16)
      else if (going && gait !== 'hop') this.vx += (pace - this.vx) * Math.min(1, dt * 7)
      else if (down) this.vx *= 1 - Math.min(1, dt * (slides ? 0.8 : 7))
      if (slides) this.vx += tilt * 1.5 * dt
    }
    this.x += this.vx * dt
    if (this.x < left || this.x > right) { this.x = clamp(this.x, left, right); this.vx *= -0.35; if (!this.held) this.target = null }
    this.up += this.vup * dt
    if (this.up <= 0) {
      const force = -this.vup
      this.up = 0
      if (force > 0.12) { this.vsquash -= Math.min(5.5, force * 4.6); this.onLand(force) }
      this.vup = force > 0.8 ? force * 0.3 : 0
    }
    this.step += Math.min(15, (Math.abs(this.vx) / this.stride) * Math.PI) * dt
  }

  // Every stroke is a small pendulum. Walking and flapping set where it wants to be; being thrown about does the rest.
  private swing(dt: number, ax: number, aup: number) {
    const flies = this.rig.gait === 'flutter', busy = clamp(Math.abs(this.vx) / 0.12, 0, 1), aloft = this.up > 0.015
    this.rig.limbs.forEach((l, i) => {
      if (l.parent < 0 || l.role === 'on' || l.role === 'eye') return
      const mirror = l.split ? 1 : Math.sign(l.way.x) || 1
      let aim = Math.sin(this.time * 1.4 + i) * 0.045
      if (l.role === 'leg') aim = this.held ? Math.sin(this.time * 10 + l.beat) * 0.4 : aloft ? 0.28 * (l.split ? -1 : Math.sign(l.way.x) || Math.cos(l.beat)) * -1 : Math.sin(this.step + l.beat) * 0.55 * busy
      if (l.role === 'side') aim += flies ? Math.sin(this.time * (aloft ? 17 : 2.2)) * (aloft ? 0.6 : 0.07) * mirror : Math.sin(this.step + (l.way.x < 0 ? 0 : Math.PI)) * 0.32 * busy
      const push = 11 * (l.way.x * aup + l.way.y * ax * Math.sign(this.face || 1)) * (l.split ? 0.4 : 1)
      const stiff = flies && l.role === 'side' ? 420 : 95
      this.speeds[i] += ((aim - this.angles[i]) * stiff + push - this.speeds[i] * (stiff > 200 ? 22 : 7)) * dt
      this.angles[i] = clamp(this.angles[i] + this.speeds[i] * dt, -1.15, 1.15)
    })
  }

  private blink(dt: number) {
    const asleep = this.roams && this.untouched > 48
    this.blinkIn -= dt
    if (this.blinkIn < -0.14) this.blinkIn = Math.random() < 0.2 ? 0.16 : 1.8 + Math.random() * 3
    this.shut += ((asleep || this.blinkIn < 0 ? 1 : 0) - this.shut) * Math.min(1, dt * (asleep ? 2 : 34))
  }

  // Where a point of the drawing is right now, on the stage.
  private at(i: number, x: number, y: number, ground: number): Point {
    const { limbs, main } = this.rig
    for (let k = i; k >= 0; k = limbs[k].parent) {
      const l = limbs[k]
      if (l.role === 'eye') { y = l.pivot.y + (y - l.pivot.y) * (1 - this.shut * 0.9); continue }
      const angle = this.angles[k]
      if (!angle) continue
      const dx = x - l.pivot.x, dy = y - l.pivot.y
      // It bends more towards the tip, as thread does.
      const bent = angle * (0.62 + 0.5 * Math.min(1.2, Math.hypot(dx, dy) / l.long)) * (l.split ? clamp(dx / (l.long * 0.25), -1, 1) : 1)
      const cos = Math.cos(bent), sin = Math.sin(bent)
      x = l.pivot.x + dx * cos - dy * sin
      y = l.pivot.y + dx * sin + dy * cos
    }
    const group = limbs[i].group, own = this.apart[group]
    const flip = this.face * (this.twirl > 0 ? Math.cos(this.twirl * Math.PI * 4) : 1)
    let across = x - this.foot.x, above = this.foot.y - y
    if (group !== main) {
      const bob = Math.sin(this.time * 2 + group * 1.7) * 0.007
      return { x: own.x + across * this.scale * flip, y: ground - own.up - (above + own.raise) * this.scale - bob }
    }
    const share = above / this.tall, breath = Math.sin(this.time * 2.1) * 0.018
    if (this.rig.gait === 'hop') across += Math.sin(share * 5 - this.time * 4) * this.tall * (0.012 + Math.min(0.03, Math.abs(this.vx) * 0.1)) // no limbs to swing, so the thread itself ripples
    above *= 1 + this.squash + breath
    across = across * (1 - this.squash * 0.7 - breath * 0.5) + this.lean * above * (0.4 + 0.6 * share)
    const bounce = this.rig.gait === 'walk' && this.up <= 0 ? Math.abs(Math.sin(this.step)) * 0.012 * clamp(Math.abs(this.vx) / 0.1, 0, 1) : 0
    return { x: this.x + across * this.scale * flip, y: ground - this.up - bounce - above * this.scale }
  }

  // The same point, while the stroke is still on its way up from where it was sewn. order, 0 to 1, is its turn to leave.
  private now(i: number, x: number, y: number, ground: number, order: number): Point {
    const there = this.at(i, x, y, ground)
    if (!this.rising) return there
    const t = clamp((this.rise - order * 0.9) / 1.05, 0, 1), u = ease(t), loose = Math.sin(t * Math.PI)
    return {
      x: between(0.5 + (x - 0.5) * INSIDE, there.x, u) + Math.sin(order * 34 + this.rise * 7) * 0.022 * loose,
      y: between(0.625 + (y - 0.625) * INSIDE, there.y, u) - loose * 0.07 + Math.cos(order * 27 + this.rise * 6) * 0.014 * loose,
    }
  }

  draw(c: CanvasRenderingContext2D, w: number, floor: Floor) {
    const { limbs } = this.rig, ground = floor.ground
    const settled = this.rising ? ease(this.rise / LIFT) : 1
    this.drawShadow(c, w, ground, settled)
    this.drawInsides(c, w, ground, settled)
    c.lineCap = 'round'
    limbs.forEach((l, i) => {
      const { piece } = l, turn = i / limbs.length
      if (piece.kind === 'stamp') return this.drawStamp(c, w, l, i, ground, turn)
      const count = piece.stitches.length, grown = between(INSIDE, this.scale, settled)
      const thick = (piece.stitches[0]?.w ?? 0.01) * grown * w * (l.role === 'eye' ? 1 - this.shut * 0.62 : 1)
      const threads = new Path2D()
      piece.stitches.forEach((s, j) => {
        const order = turn * 0.65 + (j / count) * 0.35
        const a = this.now(i, s.x1, s.y1, ground, order), b = this.now(i, s.x2, s.y2, ground, order)
        threads.moveTo(a.x * w, a.y * w); threads.lineTo(b.x * w, b.y * w)
      })
      const layer = (colour: string, alpha: number, share: number, dx: number, dy: number) => {
        const off = Math.min(thick, w * 0.03)
        c.save(); c.translate(dx * off, dy * off)
        c.strokeStyle = colour; c.globalAlpha = alpha; c.lineWidth = Math.max(0.6, thick * share); c.stroke(threads); c.restore()
      }
      layer(paint('ink'), 0.18, 1, 0.1, 0.24)
      layer(paint(piece.dye), 1, 1, 0, 0)
      layer(paint('cotton'), 0.34, 0.2, -0.1, -0.2)
    })
  }

  private drawStamp(c: CanvasRenderingContext2D, w: number, l: Limb, i: number, ground: number, order: number) {
    if (l.piece.kind !== 'stamp') return
    const { x, y, size, turn } = l.piece, cos = Math.cos(turn) * size, sin = Math.sin(turn) * size
    const o = this.now(i, x, y, ground, order), r = this.now(i, x + cos, y + sin, ground, order), d = this.now(i, x - sin, y + cos, ground, order)
    c.save()
    c.transform(((r.x - o.x) * w) / 100, ((r.y - o.y) * w) / 100, ((d.x - o.x) * w) / 100, ((d.y - o.y) * w) / 100, o.x * w, o.y * w)
    c.translate(-50, -50)
    paintStamp(c, l.piece)
    c.restore()
  }

  // A stroke that closes on itself takes the cotton inside it along, so the stage does not show through.
  private drawInsides(c: CanvasRenderingContext2D, w: number, ground: number, shown: number) {
    c.fillStyle = paint('cotton')
    this.rig.limbs.forEach((l, i) => {
      if (!l.closed) return
      c.globalAlpha = shown ** 3
      c.beginPath()
      l.dots.forEach((p, j) => { const q = this.now(i, p.x, p.y, ground, i / this.rig.limbs.length); if (j) c.lineTo(q.x * w, q.y * w); else c.moveTo(q.x * w, q.y * w) })
      c.fill()
    })
    c.globalAlpha = 1
  }

  // Three short threads on the ground, closer together the higher it is.
  private drawShadow(c: CanvasRenderingContext2D, w: number, ground: number, shown: number) {
    const near = clamp(1 - this.up * 3, 0.25, 1), half = Math.max(0.04, this.size.wide * 0.42) * near
    c.strokeStyle = paint('ink'); c.lineCap = 'round'; c.lineWidth = w * 0.007
    c.globalAlpha = 0.2 * near * shown
    c.beginPath()
    for (const [row, share] of [[0.006, 0.8], [0.017, 1], [0.028, 0.6]]) { c.moveTo((this.x - half * share) * w, (ground + row) * w); c.lineTo((this.x + half * share) * w, (ground + row) * w) }
    c.stroke()
    c.globalAlpha = 1
  }
}
