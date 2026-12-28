// Ten more cloths, so that no two books on the line wear the same one. Five are painted here; five are the cloths of covers.tsx in other dyes.
import { CH, CW, clothPattern, labelBox, type Cloth } from './covers'
import { seeded } from '../play/motion'

type V3 = [number, number, number]
const hex = (h: string): V3 => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255] }
const INDIGO2 = '#232a63', COTTON = '#f5f3ec', TURMERIC = '#f2b01e', MADDER = '#b8323a', LEAF = '#3f7a4e', LAC = '#d2447a'
const sheet = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }

/** Dips a finished cloth in other dyes: three of its colours are told what to become, and every shade between them follows. */
function dip(cloth: Cloth, from: [string, string, string], to: [string, string, string]) {
  const [a, b, c] = from.map(hex), T = to.map(hex), src = clothPattern(cloth, true)
  const cross = (u: V3, v: V3): V3 => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  const bc = cross(b, c), ca = cross(c, a), ab = cross(a, b), det = a[0] * bc[0] + a[1] * bc[1] + a[2] * bc[2]
  const m = [0, 1, 2].map((k) => [0, 1, 2].map((j) => (T[0][k] * bc[j] + T[1][k] * ca[j] + T[2][k] * ab[j]) / det))
  const out = sheet(CW, CH), g = out.getContext('2d')!, img = src.getContext('2d')!.getImageData(0, 0, CW, CH), d = img.data
  for (let i = 0; i < d.length; i += 4) { const r = d[i], q = d[i + 1], u = d[i + 2]; d[i] = m[0][0] * r + m[0][1] * q + m[0][2] * u; d[i + 1] = m[1][0] * r + m[1][1] * q + m[1][2] * u; d[i + 2] = m[2][0] * r + m[2][1] * q + m[2][2] * u }
  g.putImageData(img, 0, 0); return out
}

/** Lays the over-and-under of a loom on something painted flat. */
function weave(g: CanvasRenderingContext2D, seed: string) {
  const t = sheet(6, 6), q = t.getContext('2d')!, r = seeded(seed)
  for (const [x, y, up] of [[0, 0, 1], [3, 0, 0], [0, 3, 0], [3, 3, 1]] as const) for (let k = 0; k < 3; k++) { q.fillStyle = ['rgba(12,8,24,.22)', 'rgba(255,255,255,.17)', 'rgba(12,8,24,.1)'][k]; if (up) q.fillRect(x + k, y, 1, 3); else q.fillRect(x, y + k, 3, 1) }
  g.fillStyle = g.createPattern(t, 'repeat')!; g.fillRect(0, 0, CW, CH)
  for (let k = 0; k < 520; k++) { g.fillStyle = k % 2 ? `rgba(255,255,255,${r() * 0.09})` : `rgba(12,8,24,${r() * 0.1})`; if (r() < 0.5) g.fillRect(Math.floor(r() * 200) * 3, r() * CH, 3, 60 + r() * 380); else g.fillRect(r() * CW, Math.floor(r() * 280) * 3, 60 + r() * 380, 3) }
}
const paint = (seed: string, draw: (g: CanvasRenderingContext2D, r: () => number) => void) => { const c = sheet(CW, CH), g = c.getContext('2d')!; draw(g, seeded(seed)); weave(g, seed); return c }

const made: Record<string, () => HTMLCanvasElement> = {
  // Madras checks: stripes one way, the same stripes the other way, and where they cross the colours mix.
  madras: () => paint('chennai', (g) => {
    const set: [string, number][] = [[LEAF, 66], [TURMERIC, 12], [MADDER, 30], [COTTON, 6], [INDIGO2, 24], [COTTON, 6], [MADDER, 30], [TURMERIC, 12], [LEAF, 48], [COTTON, 9], [LAC, 12], [COTTON, 9]]
    const lay = (n: number, put: (c: string, at: number, w: number) => void) => { for (let at = -30, i = 0; at < n; i++) { const [c, w] = set[i % set.length]; put(c, at, w); at += w } }
    lay(CW, (c, x, w) => { g.fillStyle = c; g.fillRect(x, 0, w, CH) }); g.globalAlpha = 0.52; lay(CH, (c, y, w) => { g.fillStyle = c; g.fillRect(0, y, CW, w) }); g.globalAlpha = 1
  }),
  // Bandhani: thousands of pinches of cloth tied off with thread before the dye goes on. Every dot is a knot that was.
  bandhani: () => paint('bhuj', (g, r) => {
    const ground = '#b9571f'; g.fillStyle = ground; g.fillRect(0, 0, CW, CH); g.fillStyle = MADDER; g.fillRect(0, CH - 128, CW, 128); g.fillRect(0, 0, CW, 34)
    const dot = (x: number, y: number, s: number, c = TURMERIC) => { const a = r() * 0.7; g.save(); g.translate(x + (r() - 0.5) * 2, y + (r() - 0.5) * 2); g.rotate(a); g.fillStyle = c; g.beginPath(); g.roundRect(-s, -s, s * 2, s * 2, s * 0.7); g.fill(); g.fillStyle = y > CH - 128 ? MADDER : ground; g.beginPath(); g.arc(0, 0, s * 0.36, 0, 7); g.fill(); g.restore() }
    for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) {
      const x = 100 + i * 200 - (j % 2) * 100, y = 130 + j * 150
      if (y > CH - 150) continue
      for (const [n, q, c] of [[1, 0, COTTON], [6, 17, TURMERIC], [12, 34, COTTON], [20, 54, TURMERIC], [28, 74, TURMERIC]] as const) for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; dot(x + Math.cos(a) * q, y + Math.sin(a) * q, q === 54 ? 6 : 4.6, c) }
    }
    for (let x = 8; x < CW; x += 17) { dot(x, 18, 4.6, COTTON); dot(x, CH - 114, 4.6); dot(x, CH - 14, 4.6); for (let k = 0; k < 4; k++) dot(x, CH - 92 + k * 19 + Math.abs(((x / 17) % 4) - 2) * 6 - 6, 4.4, k % 2 ? COTTON : TURMERIC) }
  }),
  // Leheriya: rolled on the slant, tied and dyed, unrolled, and it comes out as waves.
  leheriya: () => paint('jaipur', (g, r) => {
    g.fillStyle = TURMERIC; g.fillRect(0, 0, CW, CH); g.lineJoin = 'round'
    const row = [MADDER, COTTON, TURMERIC, LAC, COTTON, '#c98612', MADDER, TURMERIC]
    for (let k = -8, i = 0; k < 40; k++, i++) { const y = k * 27; for (let pass = 0; pass < 3; pass++) { g.strokeStyle = row[i % row.length]; g.globalAlpha = [0.3, 0.45, 1][pass]; g.lineWidth = [22, 18, 13.5][pass]; g.beginPath(); for (let x = -20; x <= CW + 20; x += 10) { const u = ((x + 20) % 150) / 150, z = (u < 0.5 ? u : 1 - u) * 124; g.lineTo(x, y + z + Math.sin(x * 0.09 + i) * 1.6 + (r() - 0.5) * 2) } g.stroke() } }
    g.globalAlpha = 1
  }),
  // Lamp cloth: rows of little flames, printed gold on a night ground, each on its own white candle.
  lamp: () => paint('diya', (g, r) => {
    g.fillStyle = '#231a20'; g.fillRect(0, 0, CW, CH)
    const flame = (x: number, y: number, s: number, c: string) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - s * 1.5); g.bezierCurveTo(x + s * 0.3, y - s * 0.7, x + s, y - s * 0.3, x, y + s * 0.55); g.bezierCurveTo(x - s, y - s * 0.3, x - s * 0.3, y - s * 0.7, x, y - s * 1.5); g.fill() }
    for (let j = -1; j < 7; j++) for (let i = -1; i < 6; i++) {
      const x = 60 + i * 120 + (j % 2) * 60 + (r() - 0.5) * 4, y = 90 + j * 132
      flame(x, y, 27, '#d9701c'); flame(x, y + 3, 17, TURMERIC); flame(x, y + 8, 8, COTTON)
      g.fillStyle = COTTON; g.fillRect(x - 6, y + 27, 12, 42); g.fillStyle = MADDER; g.fillRect(x - 11, y + 71, 22, 8)
      for (let k = 0; k < 6; k++) { g.fillStyle = TURMERIC; g.beginPath(); g.arc(x + 60 + Math.cos(k * 1.047) * 9, y + 4 + Math.sin(k * 1.047) * 9, 2.6, 0, 7); g.fill() }
    }
  }),
  // Chapan stripes: the broad, glowing stripes of a coat from Kabul.
  chapan: () => paint('kabul', (g) => {
    const set: [string, number][] = [['#155660', 58], [COTTON, 7], [MADDER, 34], [TURMERIC, 9], ['#4b2b60', 22], [TURMERIC, 9], [MADDER, 34], [COTTON, 7], ['#155660', 58], [LEAF, 26], [INDIGO2, 12], [LEAF, 26]]
    for (let x = -34, i = 0; x < CW; i++) { const [c, w] = set[i % set.length]; g.fillStyle = c; g.fillRect(x, 0, w, CH); x += w }
  }),
  violetjamdani: () => dip('jamdani', [COTTON, MADDER, INDIGO2], ['#4b2b60', '#f0b53a', COTTON]),
  banarasi: () => dip('kanjivaram', [INDIGO2, TURMERIC, MADDER], ['#2f6840', '#f0c050', '#1c4430']),
  neelkhadi: () => dip('khadi', [COTTON, MADDER, INDIGO2], ['#36408c', TURMERIC, COTTON]),
  whitekantha: () => dip('kantha', [MADDER, COTTON, TURMERIC], ['#ece5d6', '#2f3a80', MADDER]),
  redajrakh: () => dip('ajrakh', [INDIGO2, COTTON, LEAF], ['#a62b35', COTTON, '#2b3377']),
}

/** Sews a cotton label on and binds the cloth over a board, the way the covers in covers.tsx are. */
function bind(cloth: HTMLCanvasElement, label: Cloth) {
  const out = sheet(CW, CH), g = out.getContext('2d')!, b = labelBox(label), k = 4
  g.drawImage(cloth, 0, 0)
  g.save(); g.shadowColor = 'rgba(14,8,26,.5)'; g.shadowBlur = 9; g.shadowOffsetX = 1.5; g.shadowOffsetY = 4.5; g.fillStyle = COTTON; g.fillRect(b.x + k, b.y + k, b.w - k * 2, b.h - k * 2); g.restore()
  g.drawImage(clothPattern(label), b.x + k, b.y + k, b.w - k * 2, b.h - k * 2, b.x + k, b.y + k, b.w - k * 2, b.h - k * 2)
  const band = (x: number, w: number, stops: [number, string][]) => { const s = g.createLinearGradient(x, 0, x + w, 0); stops.forEach(([a, c]) => s.addColorStop(a, c)); g.fillStyle = s; g.fillRect(x, 0, w, CH) }
  band(0, 30, [[0, 'rgba(10,8,24,.34)'], [0.35, 'rgba(10,8,24,.04)'], [0.6, 'rgba(255,255,255,.1)'], [1, 'rgba(255,255,255,.02)']])
  band(30, 24, [[0, 'rgba(10,8,24,.06)'], [0.3, 'rgba(10,8,24,.5)'], [0.5, 'rgba(10,8,24,.42)'], [0.74, 'rgba(255,255,255,.16)'], [1, 'rgba(255,255,255,0)']])
  band(CW - 9, 9, [[0, 'rgba(10,8,24,0)'], [0.5, 'rgba(255,255,255,.12)'], [1, 'rgba(10,8,24,.3)']])
  return out
}

const bare = new Map<string, HTMLCanvasElement>()
/** The cloth alone, without a label. */
export const cloth = (name: string) => { let c = bare.get(name); if (!c) bare.set(name, (c = made[name]?.() ?? clothPattern(name as Cloth, true))); return c }
/** The whole front of a book. */
export const front = (name: string, label: Cloth) => (made[name] ? bind(cloth(name), label) : clothPattern(name as Cloth))

// Painting takes some hundredths of a second a cloth, so they take turns, in the browser's spare moments.
const jobs: (() => void)[] = []; let on = false
const spare = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 500 }) : setTimeout(f, 24))
const next = () => { const j = jobs.shift(); if (!j) { on = false; return } j(); spare(next) }
export const inTurn = (job: () => void) => { jobs.push(job); if (!on) { on = true; spare(next) } }

/** A dyed edge creeping along the weft: every thread drinks the colour a different length. Used as a mask. */
export function wick(w = 200, h = 720) {
  const c = sheet(w, h), g = c.getContext('2d')!, r = seeded('wick'); let slow = 0.5, aim = 0.5
  for (let y = 0; y < h; y += 3) {
    if (y % 48 === 0) aim = 0.2 + r() * 0.62; slow += (aim - slow) * 0.12
    const x = w * Math.min(0.96, Math.max(0, slow + (r() - 0.5) * 0.36)), k = g.createLinearGradient(x - 26, 0, x + 16, 0); k.addColorStop(0, 'rgba(0,0,0,0)'); k.addColorStop(1, '#000'); g.fillStyle = k; g.fillRect(x - 26, y, w - x + 26, 3)
  }
  return c.toDataURL()
}
