// A small stage for each section, sewn from flat patches and running stitch, in pale dyes so the drawing stays the brightest thing on it.
// Drawn in hundredths of the cloth's width. A prop stands with its foot at 0,0 and grows upwards.
import { paint } from './paint'

type Shape = { d: string; dye: string; fill?: number; line?: number; stitched?: boolean }
export type Prop = { x: number; y?: number; bends: number; shapes: Shape[] } // bends: 0 is wood and brick, 1 is a flower stalk
export const GROUND = 0.99 // how far down the cloth the ground is

const patch = (d: string, dye: string, fill = 0.22): Shape => ({ d, dye, fill, line: 0.55, stitched: true })
const rod = (d: string, dye: string, line = 1.1): Shape => ({ d, dye, line })
const seam = (d: string, dye: string, line = 0.6): Shape => ({ d, dye, line, stitched: true })

const leaf = (x: number, y: number) => `M${x} ${y}c-4 -3 -3.4 -7 0 -5.4c3.4 -1.6 4 2.4 0 5.4l.6 3.4`
const pipal = (x: number, tall = 1): Prop => ({
  x, bends: 0.16, shapes: [
    patch(`M-4 0C-2 ${-14 * tall} -4 ${-22 * tall} -3 ${-34 * tall}H4C3 ${-22 * tall} 3 ${-12 * tall} 6 0Z`, 'walnut', 0.34),
    patch(`M0 ${-30 * tall}C-20 ${-24 * tall} -27 ${-42 * tall} -17 ${-50 * tall}C-19 ${-66 * tall} 3 ${-73 * tall} 10 ${-61 * tall}C26 ${-63 * tall} 29 ${-43 * tall} 19 ${-37 * tall}C16 ${-28 * tall} 8 ${-27 * tall} 0 ${-30 * tall}Z`, 'leaf', 0.26),
    { d: [[-13, -40], [-6, -52], [3, -41], [9, -52], [16, -44], [-2, -62]].map(([a, b]) => leaf(a, b * tall)).join(''), dye: 'leaf', fill: 0.32, line: 0.5 },
  ],
})
const cage = (x: number, open: boolean): Prop => ({
  x, bends: 0.02, shapes: [
    patch('M-16 0V-32Q0 -45 16 -32V0Z', 'indigo-500', 0.1),
    rod(`M-16 0V-32M-10 0V-35M-4 0V-37${open ? '' : 'M2 0V-38M8 0V-36'}M16 0V-32M-17 0H17M-16 -32Q0 -45 16 -32`, 'walnut'),
    ...(open ? [patch('M16 0L28 5V-24L16 -32Z', 'walnut', 0.12), rod('M16 0L28 5V-24L16 -32M20 1.6V-29M24 3.4V-26.6', 'walnut', 0.9)]
      : [rod('M1 -20h8M5 -23v6', 'madder', 1.4)]),
  ],
})
const sun = (x: number, y: number): Prop => ({ x, y, bends: 0, shapes: [patch('M0 -7a7 7 0 1 0 .1 0Z', 'turmeric', 0.5), seam('M0 -11a11 11 0 1 0 .1 0Z', 'turmeric')] })
const hills = (dye = 'leaf'): Prop => ({ x: 50, bends: 0, shapes: [patch('M-50 0C-40 -16 -26 -17 -14 -7C-4 -20 16 -22 26 -9C34 -16 44 -14 50 -10V0Z', dye, 0.13)] })
const grass = (x: number): Prop => ({ x, bends: 0.8, shapes: [rod('M-4 0Q-5 -5 -8 -8M-1.5 0Q-2 -7 -3 -11M1 0Q2 -6 4 -10M3.5 0Q5 -4 8 -7', 'leaf', 0.8)] })
const wheel = (x: number): Prop => ({
  x, bends: 0, shapes: [
    patch('M-15 0V-6H15V0Z', 'walnut', 0.26), rod('M0 -6V-20M-13 -6L0 -20L13 -6', 'walnut', 1),
    seam('M0 -34a14 14 0 1 0 .1 0Z', 'indigo-500', 1), rod('M0 -33V-7M-13 -20H13M-9 -29L9 -11M9 -29L-9 -11', 'indigo-500', 0.6),
  ],
})
// The jackal asks to hear it again, and the Brahman spins as long a yarn as he can.
const yarn: Prop = { x: 14, y: -56, bends: 0.1, shapes: [seam('M0 4C8 -8 18 -6 17 2C16 9 7 7 10 0C14 -10 30 -9 30 0C30 8 21 8 23 1C27 -10 44 -10 45 0C46 9 36 9 38 1C42 -8 58 -9 70 -3', 'turmeric-deep', 0.8)] }
const wall = (tall: number): Prop => ({
  x: 50, bends: 0, shapes: [patch(`M-50 0V${-tall}H50V0Z`, 'madder', 0.12), seam(`M-50 ${-tall / 2}H50M-34 0V${-tall / 2}M-10 0V${-tall / 2}M14 0V${-tall / 2}M38 0V${-tall / 2}M-22 ${-tall / 2}V${-tall}M2 ${-tall / 2}V${-tall}M26 ${-tall / 2}V${-tall}`, 'madder', 0.45), rod(`M-50 ${-tall}H50`, 'madder', 1.3)],
})
const tiffin = (x: number): Prop => ({
  x, bends: 0.03, shapes: [
    patch('M-12 0V-10H12V0Z', 'indigo-500', 0.26), patch('M-12 -10.8V-20H12V-10.8Z', 'indigo-500', 0.18), rod('M-14 0V-23M14 0V-23M-12 0H12M-12 -10.4H12', 'indigo-500', 0.9),
    patch('M-11 -24L10 -34L13 -28L-9 -19Z', 'indigo-500', 0.3), // the lid, left open
    seam('M-5 -25q-3 -4 0 -7t0 -7M2 -30q-3 -4 0 -7t0 -7', 'walnut', 0.6),
  ],
})
const flower = (x: number, tall: number, dye: string): Prop => ({
  x, bends: 1, shapes: [
    rod(`M0 0Q2 ${-tall / 2} 0 ${-tall}`, 'leaf', 1), patch(`M.8 ${-tall * 0.4}q8 -7 11 0q-6 4 -11 0Z`, 'leaf', 0.34),
    ...[0, 72, 144, 216, 288].map((turn) => { const a = (turn * Math.PI) / 180, px = Math.cos(a) * 4.6, py = -tall + Math.sin(a) * 4.6; return patch(`M${px} ${py - 3.7}a3.7 3.7 0 1 0 .1 0Z`, dye, 0.4) }),
    patch(`M0 ${-tall - 2.2}a2.2 2.2 0 1 0 .1 0Z`, 'turmeric', 0.8),
  ],
})
const butterfly = (x: number, y: number): Prop => ({ x, y, bends: 0.6, shapes: [patch('M0 0C-9 -11 -14 -3 -8 0C-13 4 -6 9 0 1C6 9 13 4 8 0C14 -3 9 -11 0 0Z', 'turmeric', 0.6), rod('M0 -3V4M0 -3L-2 -7M0 -3L2 -7', 'ink', 0.6)] })
const ants = (y: number): Prop => ({ x: 24, y, bends: 0, shapes: [{ d: [0, 9, 18, 27, 36].map((a) => `M${a} 0h.1M${a + 2.2} -.3h.1M${a + 4.2} 0h.1`).join(''), dye: 'ink', line: 1.7 }] })
const gate = (x: number): Prop => ({
  x, bends: 0, shapes: [
    patch('M-23 0V-44H-17V0ZM17 0V-44H23V0Z', 'madder', 0.24), rod('M-17 -3H17M-17 -30H17M-11 -1V-34M-5.5 -1V-36M0 -1V-37M5.5 -1V-36M11 -1V-34', 'indigo-500', 1), seam('M-17 -36Q0 -46 17 -36', 'indigo-500', 0.9),
  ],
})
const hibiscus = (x: number): Prop => ({
  x, bends: 0.4, shapes: [patch('M-13 0C-21 -10 -13 -21 -6 -20C-3 -29 9 -27 10 -19C19 -18 20 -6 13 0Z', 'leaf', 0.3), { d: [[-8, -11], [2, -18], [9, -9]].map(([a, b]) => `M${a} ${b - 3}a3 3 0 1 0 .1 0Z`).join(''), dye: 'madder', fill: 0.6, line: 0.4, stitched: true }],
})

const stages: Record<string, Prop[]> = {
  'tiger-brahman/s1': [hills(), sun(50, -74), cage(30, true), pipal(78, 0.92), grass(58)],
  'tiger-brahman/s2': [hills('walnut'), yarn, wheel(76), grass(20), grass(48)],
  'tiger-brahman/s3': [hills(), sun(54, -74), pipal(22, 0.8), cage(66, false), grass(42)],
  'samira-lunch/s1': [wall(24), sun(24, -62), tiffin(74), grass(16)],
  'samira-lunch/s2': [wall(18), ants(-21), flower(18, 34, 'lac'), flower(78, 42, 'madder'), flower(88, 26, 'lac'), butterfly(54, -58), grass(34), grass(66)],
  'samira-lunch/s3': [wall(26), pipal(26, 1.05), grass(56), grass(84)],
  'samira-lunch/s4': [wall(16), gate(38), hibiscus(78), grass(14), grass(62)],
}
export const stageOf = (bookId: string, sectionId: string): Prop[] => stages[`${bookId}/${sectionId}`] ?? [hills(), sun(74, -62), grass(20), grass(48), grass(80)]

// Everything on a stage that can sway, and how far it is swaying.
export class Scenery {
  private sway: number[]
  private speed: number[]
  private cut: Path2D[][]
  constructor(readonly props: Prop[]) {
    this.sway = props.map(() => 0); this.speed = props.map(() => 0)
    this.cut = props.map((p) => p.shapes.map((s) => new Path2D(s.d)))
  }
  shake(force: number) { this.speed = this.speed.map((v, i) => v + force * (i % 2 ? 1 : -1)) }
  // Things lean a little as something passes, and with the phone.
  move(dt: number, passing: number, pace: number, tilt: number) {
    this.props.forEach((p, i) => {
      const push = Math.max(0, 1 - Math.abs(p.x / 100 - passing) / 0.13) * pace * 16 + tilt * 9
      this.speed[i] += (push - this.sway[i] * 60 - this.speed[i] * 3.4) * dt
      this.sway[i] += this.speed[i] * dt
    })
  }
  // sewn, 0 to 1: how much of the stage is standing. Each prop rises from the ground in its turn.
  draw(c: CanvasRenderingContext2D, w: number, sewn: number) {
    const unit = w / 100
    this.props.forEach((p, i) => {
      const t = Math.min(1, Math.max(0, sewn * 1.7 - (i / this.props.length) * 0.7)), up = 1 - (1 - t) ** 3
      if (!up) return
      c.save()
      c.translate(p.x * unit, GROUND * w + (p.y ?? 0) * unit)
      c.transform(1, 0, -this.sway[i] * p.bends, 1, 0, 0)
      c.scale(unit, unit * (p.y ? 1 : up))
      c.lineCap = 'round'; c.lineJoin = 'round'
      p.shapes.forEach((s, j) => {
        const path = this.cut[i][j]
        c.setLineDash(s.stitched ? [1.7, 1.3] : [])
        if (s.fill) { c.globalAlpha = s.fill * 0.66 * up; c.fillStyle = paint(s.dye); c.fill(path) }
        if (s.line) { c.globalAlpha = 0.42 * up; c.strokeStyle = paint(s.dye); c.lineWidth = s.line; c.stroke(path) }
      })
      c.restore()
    })
    // The ground: a long running stitch, pulled through from the left.
    c.save()
    c.scale(unit, unit)
    c.beginPath(); c.moveTo(8, GROUND * 100); c.lineTo(8 + 84 * Math.min(1, sewn * 1.4), GROUND * 100)
    c.setLineDash([3.4, 2]); c.lineCap = 'round'; c.lineWidth = 1; c.globalAlpha = 0.8; c.strokeStyle = paint('turmeric-deep'); c.stroke()
    c.restore()
    c.globalAlpha = 1
  }
}
