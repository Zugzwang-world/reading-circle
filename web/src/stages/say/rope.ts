// A thread with some give. It goes exactly where it is told; on top of that, a pluck, a snap or a sudden change of
// place runs along it from node to node and dies away. Because of that it can always be sent somewhere new without a jump.
import type { Point } from './loop-path'

const PULL = 6500, HOME = 170, DRAG = 11 // how strongly a node follows its neighbours, its own place, and how soon it calms down
const TICK = 1 / 480

export function makeRope(count: number) {
  const make = () => new Float32Array(count)
  const tx = make(), ty = make(), ux = make(), uy = make(), vx = make(), vy = make()
  return {
    /** Spreads the nodes from..to evenly along the first part (upTo, 0 to 1) of a line. */
    lay(line: Point[], from: number, to: number, upTo = 1) {
      const far = [0]
      for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y))
      const long = far[far.length - 1] * upTo
      for (let i = from, k = 1; i <= to; i++) {
        const at = (long * (i - from)) / (to - from)
        while (k < far.length - 1 && far[k] < at) k++
        const a = line[k - 1], b = line[k], s = Math.min(1, (at - far[k - 1]) / (far[k] - far[k - 1] || 1))
        tx[i] = a.x + (b.x - a.x) * s; ty[i] = a.y + (b.y - a.y) * s
      }
    },
    /** Gives the thread a new place to be while it stays where it is on screen; it then springs over by itself. */
    carry(change: () => void) {
      const x = tx.slice(), y = ty.slice()
      change()
      for (let i = 0; i < count; i++) { ux[i] += x[i] - tx[i]; uy[i] += y[i] - ty[i] }
    },
    /** Starts from somewhere else than where it is told to be. */
    startAt(place: (i: number) => Point) { for (let i = 0; i < count; i++) { const p = place(i); ux[i] = p.x - tx[i]; uy[i] = p.y - ty[i] } },
    /** Lies still at once, just where it is told to be. */
    rest() { for (const all of [ux, uy, vx, vy]) all.fill(0) },
    pluck(at: number, x: number, y: number, spread = 4) {
      for (let i = Math.max(1, at - spread * 3); i < Math.min(count, at + spread * 3); i++) {
        const g = Math.exp(-((i - at) ** 2) / (2 * spread * spread))
        vx[i] += x * g; vy[i] += y * g
      }
    },
    /** Moves on by dt seconds and says whether anything still moves. */
    step(dt: number) {
      let moving = 0
      for (let left = dt; left > 0; left -= TICK) {
        for (let i = 0; i < count; i++) {
          const a = i ? i - 1 : 0, b = i < count - 1 ? i + 1 : i
          vx[i] += (PULL * (ux[a] + ux[b] - 2 * ux[i]) - HOME * ux[i] - DRAG * vx[i]) * TICK
          vy[i] += (PULL * (uy[a] + uy[b] - 2 * uy[i]) - HOME * uy[i] - DRAG * vy[i]) * TICK
        }
        for (let i = 0; i < count; i++) { ux[i] += vx[i] * TICK; uy[i] += vy[i] * TICK }
      }
      for (let i = 0; i < count; i++) moving = Math.max(moving, Math.abs(ux[i]) + Math.abs(uy[i]) + (Math.abs(vx[i]) + Math.abs(vy[i])) * 0.03)
      return moving > 0.12
    },
    at: (i: number): Point => ({ x: tx[i] + ux[i], y: ty[i] + uy[i] }),
    /** Every place along the thread, close enough together to draw the twist of the yarn. */
    points(gap: number) {
      const out: { x: number; y: number; nx: number; ny: number }[] = []
      for (let i = 0; i < count - 1; i++) {
        const x = tx[i] + ux[i], y = ty[i] + uy[i], dx = tx[i + 1] + ux[i + 1] - x, dy = ty[i + 1] + uy[i + 1] - y
        const run = Math.hypot(dx, dy)
        if (run < 0.01) continue
        const n = Math.max(1, Math.round(run / gap))
        // Rounded between the nodes, so a corner stays a bend and never shows its straight pieces.
        const a = i ? i - 1 : 0, b = i < count - 2 ? i + 2 : i + 1
        const ax = dx - x + tx[a] + ux[a], ay = dy - y + ty[a] + uy[a], bx = dx - (tx[b] + ux[b] - x - dx), by = dy - (ty[b] + uy[b] - y - dy)
        for (let j = 0; j < n; j++) {
          const t = j / n, s = 1 - t, bend = (t * s) / 2
          out.push({ x: x + dx * t + bend * (s * -ax + t * bx), y: y + dy * t + bend * (s * -ay + t * by), nx: -dy / run, ny: dx / run })
        }
      }
      const end = count - 1, last = out[out.length - 1]
      if (last) out.push({ ...last, x: tx[end] + ux[end], y: ty[end] + uy[end] })
      return out
    },
  }
}

/** A smooth line through a few points. */
export function smooth(p: Point[], steps = 8): Point[] {
  const out: Point[] = []
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]
    for (let j = 0; j < steps; j++) {
      const t = j / steps, mix = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
      out.push({ x: mix(a.x, b.x, c.x, d.x), y: mix(a.y, b.y, c.y, d.y) })
    }
  }
  return [...out, p[p.length - 1]]
}
