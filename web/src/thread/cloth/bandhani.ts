// Children's books. Bandhani from Gujarat and Rajasthan: thousands of tiny ties, each leaving a small pale ring in the dye.
import { between, mix, pick, thin, type Loom } from './loom'
import { weave } from './weave'

// Simple things a child would draw, as outlines on a 100 by 100 square.
const figures = [
  'M8 50C24 22 58 20 74 48L94 28C90 44 90 56 94 72L74 52C58 80 24 78 8 50ZM24 44H25M44 34C50 44 50 56 44 66', // fish
  'M50 6L82 42L50 78L18 42ZM50 6V78M18 42H82M50 78C40 86 60 90 50 98', // kite
  'M50 32A18 18 0 1 1 49.9 32ZM50 6V20M50 80V94M6 50H20M80 50H94M19 19L29 29M71 71L81 81M81 19L71 29M29 71L19 81', // sun
  'M8 62H92C86 80 78 88 66 88H34C22 88 14 80 8 62ZM48 56V8M52 12C74 22 80 38 82 54H52M42 20C30 32 24 42 20 54H42', // boat
  'M44 94C46 82 46 74 44 64M56 94C54 82 54 74 56 64M44 64C26 68 12 56 18 42C10 28 26 14 38 20C46 6 64 8 68 20C84 16 92 32 84 44C90 58 74 68 56 64M32 94H68M36 40H37M52 32H53M66 44H67M48 50H49', // tree
  'M14 46C16 26 34 18 54 20C72 22 82 32 82 48V84H70V66H36V84H24V60M82 44C94 44 96 58 90 68C88 74 92 78 96 76M66 28C56 32 56 46 66 48C74 46 76 34 70 28M76 40H77', // elephant
  'M20 50L50 18L80 50V88H20ZM42 88V64H58V88M10 54L50 10L90 54', // house
  'M18 40C26 28 40 30 44 42C50 56 66 58 92 30C94 60 74 80 52 80C32 80 24 64 26 48L12 44ZM44 80V94M56 80V94M30 40H31M58 66C68 64 76 58 82 50', // bird
]

export function bandhani(loom: Loom) {
  const { ctx, w, h, s, choose, rand, dye } = loom
  const ground = mix(dye.lac, dye.lacDeep, between(choose, 0.05, 0.4)), deep = mix(dye.lacDeep, dye.indigo950, 0.12)
  const pale = mix(dye.cotton, dye.lac, 0.06), yellow = mix(dye.turmericLight, dye.turmeric, 0.3)

  ctx.fillStyle = ground
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 14; i++) {
    const x = rand() * w, y = rand() * h, size = between(rand, 30, 90) * s
    const pool = ctx.createRadialGradient(x, y, 0, x, y, size)
    pool.addColorStop(0, thin(i % 2 ? dye.lacDeep : mix(dye.lac, dye.cotton, 0.3), 0.22)); pool.addColorStop(1, thin(dye.lacDeep, 0))
    ctx.fillStyle = pool; ctx.fillRect(0, 0, w, h)
  }

  // One tie: the thread kept the dye out in a ring, and the very tip of the cloth still took it.
  const tie = (x: number, y: number, r: number, colour: string) => {
    const a = rand() * 3, squash = between(rand, 0.8, 1)
    ctx.fillStyle = colour
    ctx.beginPath(); ctx.ellipse(x + (rand() - 0.5) * r * 0.5, y + (rand() - 0.5) * r * 0.5, r, r * squash, a, 0, 7); ctx.fill()
    if (r > 0.9) { ctx.fillStyle = deep; ctx.beginPath(); ctx.arc(x, y, r * between(rand, 0.24, 0.4), 0, 7); ctx.fill() }
  }

  const frame = Math.min(w, h) * between(choose, 0.09, 0.13)
  ctx.fillStyle = deep
  ctx.fillRect(0, 0, w, frame); ctx.fillRect(0, h - frame, w, frame); ctx.fillRect(0, 0, frame, h); ctx.fillRect(w - frame, 0, frame, h)
  const small = Math.max(0.7, 1.35 * s)
  const along = (length: number, put: (t: number, i: number) => void, gap: number) => {
    const n = Math.max(2, Math.round(length / gap))
    for (let i = 0; i <= n; i++) put((length * i) / n, i)
  }
  for (const [inset, colour, gap] of [[0.5, yellow, 7.5], [1.08, pale, 5]] as const) {
    const e = frame * inset, size = inset < 1 ? small * 1.5 : small
    along(w - e * 2, (t) => { tie(e + t, e, size, colour); tie(e + t, h - e, size, colour) }, gap * s)
    along(h - e * 2, (t) => { tie(e, e + t, size, colour); tie(w - e, e + t, size, colour) }, gap * s)
  }

  // One figure in a ring of dots; a wide cloth gets a row of them.
  const iw = w - frame * 2.4, ih = h - frame * 2.4
  const cols = Math.max(1, Math.round(iw / ih)), rows = Math.max(1, Math.round(ih / iw))
  const cw = iw / cols, ch = ih / rows, r = Math.min(cw, ch) * 0.49
  const first = Math.floor(choose() * figures.length)
  const middles: [number, number][] = []
  const pen = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const cx = frame * 1.2 + (i + 0.5) * cw, cy = frame * 1.2 + (j + 0.5) * ch
    middles.push([cx, cy])
    for (const [ring, colour] of [[1, pale], [0.9, yellow]] as const) along(Math.PI * 2 * r * ring, (t) => { const a = t / (r * ring); tie(cx + Math.cos(a) * r * ring, cy + Math.sin(a) * r * ring, small * (ring < 1 ? 0.9 : 1.15), colour) }, 5.2 * s)
    const pool = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 0.86)
    pool.addColorStop(0, thin(deep, 0.75)); pool.addColorStop(0.9, thin(deep, 0.5)); pool.addColorStop(1, thin(deep, 0))
    ctx.fillStyle = pool; ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
    pen.setAttribute('d', figures[(first + j * cols + i) % figures.length])
    const size = (r * 1.36) / 100, long = pen.getTotalLength(), line: [number, number][] = []
    along(long * size, (t) => { const p = pen.getPointAtLength(t / size); line.push([cx + (p.x - 50) * size, cy + (p.y - 50) * size]) }, Math.max(2.6, 4.5 * s))
    const grid = 6.4 * s
    for (let y = -r * 0.8, k = 0; y < r * 0.8; y += grid * 0.86, k++) for (let x = -r * 0.8 + (k % 2) * grid * 0.5; x < r * 0.8; x += grid) {
      if (Math.hypot(x, y) > r * 0.8 || line.some(([px, py]) => Math.hypot(px - cx - x, py - cy - y) < 5.6 * s)) continue
      tie(cx + x, cy + y, small * 0.62, thin(yellow, 0.8))
    }
    for (const [x, y] of line) tie(x, y, small * 1.5, pale)
  }
  // Small clusters of ties fill what is left.
  const gap = between(choose, 12, 16) * s, kind = pick(choose, [3, 4, 5])
  const over = Math.max(1, Math.round((h - frame * 3.4) / (gap * 0.82))), across = Math.max(1, Math.round((w - frame * 3.4) / gap))
  for (let j = 0; j <= over; j++) for (let i = 0; i <= across - (j % 2); i++) {
    const x = frame * 1.7 + ((i + (j % 2) * 0.5) * (w - frame * 3.4)) / across, y = frame * 1.7 + (j * (h - frame * 3.4)) / over
    if (middles.some(([cx, cy]) => Math.hypot(x - cx, y - cy) < r * 1.1)) continue
    for (let k = 0; k < kind; k++) { const a = (Math.PI * 2 * k) / kind; tie(x + Math.cos(a) * gap * 0.17, y + Math.sin(a) * gap * 0.17, small * 0.85, k % 2 ? yellow : pale) }
  }
  weave(loom, { thread: 0.9, depth: 0.11, slubs: 0.15 })
}
