// The thread. A damped string on a soft bed: every point is pulled to where the screen wants it, and also to its
// neighbours, so a pull at one end runs down the whole length. No library, no DOM: it only needs a canvas context.
export type Pt = { x: number; y: number }
export type Knot = { at: number; id: string; size?: number; color?: string }
export type Shape = {
  /** Where the thread goes, in screen pixels. A smooth line is drawn through these points. */
  pts: Pt[]
  /** 0 = pulled tight, 1 = hanging loose between its points. */
  slack?: number
  /** How much of it is drawn, 0 to 1, from the start. Springs when it changes. */
  reveal?: number
  /** Knots, each at a share (0 to 1) of the length. New ones pull themselves tight. */
  knots?: Knot[]
  /** Sideways movement along the length, in pixels: a voice, a hum. s is 0 to 1, t is seconds. */
  hum?: (s: number, t: number) => number
  /** Keep sharp corners instead of a smooth line (stitched diagrams). */
  straight?: boolean
  width?: number
  color?: string
  /** 'free' = ends in a loose tail. 'needle' = a needle leads the end. */
  end?: 'free' | 'needle' | 'none'
}

type RGB = [number, number, number]

export class Rope {
  px: Float32Array; py: Float32Array; vx: Float32Array; vy: Float32Array; tx: Float32Array; ty: Float32Array
  born = false; reveal = 0; rv = 0; quiet = 0; alpha = 1
  knots = new Map<string, { at: number; s: number; v: number; size: number; color?: string; gone: boolean }>()
  shape: Shape | null = null

  /** n: how many points the thread is made of. More for a long page, fewer for a small tag. */
  constructor(public n = 132) { const f = () => new Float32Array(n); this.px = f(); this.py = f(); this.vx = f(); this.vy = f(); this.tx = f(); this.ty = f() }

  aim(shape: Shape) {
    this.shape = shape
    const line = shape.straight ? shape.pts : smooth(droop(shape.pts, shape.slack ?? 0))
    resample(line, this.tx, this.ty)
    if (!this.born) { this.px.set(this.tx); this.py.set(this.ty); this.born = true; this.reveal = shape.reveal === undefined ? 0 : Math.min(shape.reveal, 0.02) }
    const seen = new Set<string>()
    for (const k of shape.knots ?? []) {
      seen.add(k.id)
      const had = this.knots.get(k.id)
      if (had) { had.at = k.at; had.gone = false; had.size = k.size ?? 1; had.color = k.color }
      else { this.knots.set(k.id, { at: k.at, s: 0, v: 0, size: k.size ?? 1, color: k.color, gone: false }); if (this.reveal > 0.05) this.pluck(k.at, 9) }
    }
    for (const [id, k] of this.knots) if (!seen.has(id)) k.gone = true
  }

  /** Push the thread sideways at one place; the push runs both ways and dies out. */
  pluck(at: number, px: number, spread = 5) {
    const c = Math.round(at * (this.n - 1))
    for (let i = Math.max(1, c - spread * 3); i < Math.min(this.n - 1, c + spread * 3); i++) {
      const g = Math.exp(-((i - c) ** 2) / (2 * spread * spread))
      const nx = -(this.ty[i + 1] - this.ty[i - 1]), ny = this.tx[i + 1] - this.tx[i - 1], m = Math.hypot(nx, ny) || 1
      this.vx[i] += (nx / m) * px * g * 34; this.vy[i] += (ny / m) * px * g * 34
    }
    this.quiet = 0
  }

  /** Pull along the thread toward its end, like someone tugging the far side. Direction in pixels. */
  tug(dx: number, dy: number) {
    for (let i = 0; i < this.n; i++) { const s = (i / (this.n - 1)) ** 2; this.vx[i] += dx * s * 16; this.vy[i] += dy * s * 16 }
    this.quiet = 0
  }

  /** Moves on by dt seconds. Returns true while anything is still moving. */
  step(dt: number, still: boolean) {
    const want = this.shape?.reveal ?? 1
    if (still) { this.px.set(this.tx); this.py.set(this.ty); this.reveal = want; for (const [id, k] of this.knots) if (k.gone) this.knots.delete(id); else k.s = 1; return false }
    const { px, py, vx, vy, tx, ty } = this
    const h = 1 / 480, T = 26000, c = 9
    let energy = 0
    for (let left = Math.min(dt, 0.034); left > 0; left -= h) {
      for (let i = 0; i < this.n; i++) {
        const k = 118 - 62 * (i / (this.n - 1))            // the start leads, the tail follows
        const a = i ? i - 1 : 0, b = i < this.n - 1 ? i + 1 : i
        const ux = px[i] - tx[i], uy = py[i] - ty[i]
        const lx = px[a] - tx[a] + px[b] - tx[b] - 2 * ux, ly = py[a] - ty[a] + py[b] - ty[b] - 2 * uy
        vx[i] += (T * lx * 0.25 - k * ux - c * vx[i]) * h
        vy[i] += (T * ly * 0.25 - k * uy - c * vy[i]) * h
      }
      for (let i = 0; i < this.n; i++) { px[i] += vx[i] * h; py[i] += vy[i] * h }
    }
    for (let i = 0; i < this.n; i += 3) energy += Math.abs(px[i] - tx[i]) + Math.abs(py[i] - ty[i]) + (Math.abs(vx[i]) + Math.abs(vy[i])) * 0.05
    this.rv += (70 * (want - this.reveal) - 15 * this.rv) * dt; this.reveal = Math.max(0, this.reveal + this.rv * dt)
    let busy = Math.abs(want - this.reveal) > 0.001
    for (const [id, k] of this.knots) {
      const goal = k.gone ? 0 : this.reveal >= k.at - 0.01 ? 1 : 0
      k.v += (380 * (goal - k.s) - 19 * k.v) * dt; k.s += k.v * dt
      if (Math.abs(goal - k.s) > 0.004 || Math.abs(k.v) > 0.02) busy = true
      if (k.gone && k.s < 0.02) this.knots.delete(id)
    }
    this.quiet = energy > 14 || busy || this.shape?.hum ? 0 : this.quiet + 1
    return this.quiet < 12
  }

  /** Where a share of the length is right now, for hanging something on the thread. */
  at(s: number): Pt { const f = Math.max(0, Math.min(1, s)) * (this.n - 1), i = Math.min(this.n - 2, Math.floor(f)), r = f - i; return { x: this.px[i] + (this.px[i + 1] - this.px[i]) * r, y: this.py[i] + (this.py[i + 1] - this.py[i]) * r } }

  draw(g: CanvasRenderingContext2D, t: number, color: RGB) {
    if (!this.shape || this.reveal < 0.004) return
    const w = this.shape.width ?? 3.4, end = Math.min(1, this.reveal) * (this.n - 1), hum = this.shape.hum
    const xs: number[] = [], ys: number[] = []
    for (let i = 0; i < this.n && i <= end + 0.999; i++) {
      let x = this.px[i], y = this.py[i]
      if (i > end) { const r = 1 - (i - end); x = this.px[i - 1] + (x - this.px[i - 1]) * r; y = this.py[i - 1] + (y - this.py[i - 1]) * r }
      if (hum) {
        const a = Math.max(0, i - 1), b = Math.min(this.n - 1, i + 1), nx = -(this.ty[b] - this.ty[a]), ny = this.tx[b] - this.tx[a], m = Math.hypot(nx, ny) || 1, d = hum(i / (this.n - 1), t)
        x += (nx / m) * d; y += (ny / m) * d
      }
      xs.push(x); ys.push(y)
    }
    if (xs.length < 2) return
    const [r, gr, b] = color, line = `rgb(${r},${gr},${b})`, dark = `rgb(${r * 0.62 | 0},${gr * 0.56 | 0},${b * 0.5 | 0})`, lite = `rgb(${Math.min(255, r + 40)},${Math.min(255, gr + 52)},${Math.min(255, b + 88)})`
    const trace = (ox = 0, oy = 0) => { g.beginPath(); g.moveTo(xs[0] + ox, ys[0] + oy); for (let i = 1; i < xs.length - 1; i++) g.quadraticCurveTo(xs[i] + ox, ys[i] + oy, (xs[i] + xs[i + 1]) / 2 + ox, (ys[i] + ys[i + 1]) / 2 + oy); g.lineTo(xs[xs.length - 1] + ox, ys[ys.length - 1] + oy) }
    g.globalAlpha = this.alpha; g.lineCap = 'round'; g.lineJoin = 'round'
    g.strokeStyle = 'rgba(10,10,24,.2)'; g.lineWidth = w; trace(1.2, 2.6); g.stroke()
    g.strokeStyle = dark; g.lineWidth = w + 0.9; trace(); g.stroke()
    g.strokeStyle = line; g.lineWidth = w; trace(); g.stroke()
    // The twist: short slanted fibres, so it reads as spun thread and not as a drawn line.
    g.strokeStyle = lite; g.lineWidth = Math.max(0.9, w * 0.3); g.beginPath()
    let acc = 0
    for (let i = 1; i < xs.length; i++) {
      const dx = xs[i] - xs[i - 1], dy = ys[i] - ys[i - 1], L = Math.hypot(dx, dy); if (L < 0.01) continue
      const ux = dx / L, uy = dy / L
      for (let d = 5.2 - acc; d <= L; d += 5.2) { const cx = xs[i - 1] + ux * d, cy = ys[i - 1] + uy * d, q = w * 0.36; g.moveTo(cx - ux * q * 1.3 - uy * q, cy - uy * q * 1.3 + ux * q); g.lineTo(cx + ux * q * 1.3 + uy * q, cy + uy * q * 1.3 - ux * q) }
      acc = (acc + L) % 5.2
    }
    g.stroke()
    for (const k of this.knots.values()) this.knot(g, k, w, line, dark, lite)
    const n = xs.length - 1
    if (this.shape.end === 'needle' && n > 3) {
      const an = Math.atan2(ys[n] - ys[n - 3], xs[n] - xs[n - 3])
      g.save(); g.translate(xs[n], ys[n]); g.rotate(an); g.fillStyle = '#c3c7dc'; g.strokeStyle = 'rgba(20,24,58,.62)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-3, -2.6); g.quadraticCurveTo(12, -3, 34, 0); g.quadraticCurveTo(12, 3, -3, 2.6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(20,24,58,.55)'; g.fillRect(1, -0.8, 7, 1.6); g.restore()
    } else if (this.shape.end === 'free' && n > 3) {
      const an = Math.atan2(ys[n] - ys[n - 2], xs[n] - xs[n - 2]); g.strokeStyle = line; g.lineWidth = w * 0.42; g.beginPath()
      for (const f of [-0.42, -0.12, 0.2, 0.5]) { g.moveTo(xs[n], ys[n]); g.quadraticCurveTo(xs[n] + Math.cos(an + f * 0.4) * w * 1.8, ys[n] + Math.sin(an + f * 0.4) * w * 1.8, xs[n] + Math.cos(an + f) * w * 3.6, ys[n] + Math.sin(an + f) * w * 3.6) }
      g.stroke()
    }
    g.globalAlpha = 1
  }

  private knot(g: CanvasRenderingContext2D, k: { at: number; s: number; size: number; color?: string }, w: number, line: string, dark: string, lite: string) {
    if (k.s < 0.02) return
    const p = this.at(k.at), q = this.at(Math.min(1, k.at + 0.012)), o = this.at(Math.max(0, k.at - 0.012)), an = Math.atan2(q.y - o.y, q.x - o.x)
    const R = w * 1.75 * k.size, open = 1 + Math.max(0, 1 - k.s) * 2.6                    // starts as a wide loop, pulls tight
    g.save(); g.translate(p.x, p.y); g.rotate(an); g.globalAlpha = Math.min(1, k.s * 1.6) * this.alpha
    const c = k.color ?? line
    const lobe = (cx: number, rot: number, col: string, lw: number) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.ellipse(cx, 0, R * 0.72 * open, R * 1.08 * open, rot, 0, 7); g.stroke() }
    g.fillStyle = k.color ? shade(k.color, 0.6) : dark; g.beginPath(); g.ellipse(0, 0, R * 1.25 * k.s, R * 1.05 * k.s, 0, 0, 7); g.fill()
    for (const [cx, rot] of [[-R * 0.42, 0.5], [R * 0.42, 0.5]] as const) { lobe(cx, rot, k.color ? shade(k.color, 0.6) : dark, w * 1.25 * k.size); lobe(cx, rot, c, w * 0.86 * k.size) }
    g.strokeStyle = k.color ? shade(k.color, 1.35) : lite; g.lineWidth = w * 0.26; g.beginPath(); g.ellipse(-R * 0.42, 0, R * 0.72 * open, R * 1.08 * open, 0.5, 3.5, 5); g.ellipse(R * 0.42, 0, R * 0.72 * open, R * 1.08 * open, 0.5, 3.5, 5); g.stroke()
    g.restore()
  }
}

export function rgb(css: string): RGB {
  const m = css.match(/[\d.]+/g)
  if (css[0] === '#') { const n = parseInt(css.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255] }
  return m ? [+m[0], +m[1], +m[2]] : [242, 176, 30]
}
const shade = (css: string, f: number) => { const [r, g, b] = rgb(css); return `rgb(${Math.min(255, r * f) | 0},${Math.min(255, g * f) | 0},${Math.min(255, b * f) | 0})` }

/** Lets the thread hang between its points. */
function droop(pts: Pt[], slack: number): Pt[] {
  if (slack <= 0 || pts.length < 2) return pts
  const out: Pt[] = [pts[0]]
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(2, Math.min(8, Math.round(d / 60)))
    for (let j = 1; j < n; j++) { const s = j / n, sag = 4 * s * (1 - s); out.push({ x: a.x + (b.x - a.x) * s + Math.sin(s * 9 + i * 2) * slack * Math.min(26, d * 0.12), y: a.y + (b.y - a.y) * s + sag * slack * Math.min(130, d * 0.42) }) }
    out.push(b)
  }
  return out
}

/** A smooth line through the points (Catmull-Rom). */
function smooth(p: Pt[]): Pt[] {
  if (p.length < 3) return p
  const out: Pt[] = []
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]
    const n = Math.max(3, Math.min(26, Math.round(Math.hypot(c.x - b.x, c.y - b.y) / 9)))
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t
      out.push({ x: 0.5 * (2 * b.x + (c.x - a.x) * t + (2 * a.x - 5 * b.x + 4 * c.x - d.x) * t2 + (3 * b.x - a.x - 3 * c.x + d.x) * t3), y: 0.5 * (2 * b.y + (c.y - a.y) * t + (2 * a.y - 5 * b.y + 4 * c.y - d.y) * t2 + (3 * b.y - a.y - 3 * c.y + d.y) * t3) })
    }
  }
  out.push(p[p.length - 1])
  return out
}

function resample(p: Pt[], ox: Float32Array, oy: Float32Array) {
  const N = ox.length
  if (!p.length) return
  const len = [0]
  for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y))
  const L = len[len.length - 1] || 1
  for (let i = 0, j = 1; i < N; i++) {
    const d = (i / (N - 1)) * L
    while (j < p.length - 1 && len[j] < d) j++
    const a = p[j - 1] ?? p[0], b = p[j] ?? p[0], s = (d - (len[j - 1] ?? 0)) / ((len[j] ?? 1) - (len[j - 1] ?? 0) || 1)
    ox[i] = a.x + (b.x - a.x) * Math.min(1, Math.max(0, s)); oy[i] = a.y + (b.y - a.y) * Math.min(1, Math.max(0, s))
  }
}

// ---------- shapes that scenes share ----------

/** One turn around a box, coming in from (and leaving to) the left at x. */
export function loopRound(r: { left: number; right: number; top: number; bottom: number }, x: number, pad = 9): Pt[] {
  const l = r.left - pad, R = r.right + pad, t = r.top - pad * 0.6, b = r.bottom + pad * 0.6, m = (t + b) / 2, h = b - t, c = Math.min(26, h * 0.42)
  return [{ x, y: m + h * 0.2 }, { x: l - 2, y: m + 3 }, { x: l + c, y: t + 1 }, { x: (l + R) / 2, y: t - 2 }, { x: R - c, y: t + 1 }, { x: R, y: m }, { x: R - c, y: b - 1 }, { x: (l + R) / 2, y: b + 2 }, { x: l + c, y: b }, { x: l - 4, y: m + 7 }, { x, y: m + h * 0.2 + 16 }]
}

/** A loose pile of thread, about w wide, for a reader who drifted off. */
export function pile(x: number, y: number, w: number): Pt[] {
  const out: Pt[] = []
  for (let i = 0; i <= 26; i++) { const a = i * 0.98, r = (0.32 + 0.2 * Math.sin(i * 1.7)) * w; out.push({ x: x + Math.cos(a) * r + Math.sin(i * 2.3) * w * 0.08, y: y + Math.sin(a) * r * 0.3 + Math.cos(i * 1.3) * w * 0.05 }) }
  return out
}

/** Middle of an element, or any point inside it, in screen pixels. */
export function spot(el: Element | null | undefined, fx = 0.5, fy = 0.5): Pt | null { if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left + r.width * fx, y: r.top + r.height * fy } }
