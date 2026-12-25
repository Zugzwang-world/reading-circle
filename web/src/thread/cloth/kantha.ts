// Language stories. Kantha from Bengal: old cloth quilted with rows of running stitch that flow around small figures.
import { between, mix, pick, thin, type Loom } from './loom'
import { weave } from './weave'

// Figures Bengali quilts are full of, on a 100 by 100 square.
const lotus = 'M50 90C28 68 33 38 50 10C67 38 72 68 50 90ZM50 90C24 86 10 64 8 38C30 42 46 62 50 90ZM50 90C76 86 90 64 92 38C70 42 54 62 50 90Z'
const mango = 'M50 96C22 96 12 72 22 50C32 28 52 30 58 14C62 6 74 4 80 12C72 12 70 20 74 30C82 50 86 96 50 96ZM50 80C38 80 34 68 40 58C48 46 60 46 62 60C64 72 60 80 50 80Z'
const fish = 'M4 50C22 22 56 20 74 46L96 26C90 42 90 58 96 74L74 54C56 80 22 78 4 50ZM40 34C48 44 48 56 40 66M54 36C61 45 61 55 54 64'
const flower = 'M50 38C36 22 42 6 50 4C58 6 64 22 50 38ZM62 50C78 36 94 42 96 50C94 58 78 64 62 50ZM50 62C64 78 58 94 50 96C42 94 36 78 50 62ZM38 50C22 64 6 58 4 50C6 42 22 36 38 50ZM50 42A8 8 0 1 1 49.9 42Z'

export function kantha(loom: Loom) {
  const { ctx, w, h, s, rand, dye } = loom
  ctx.fillStyle = mix(dye.teal, dye.tealDeep, between(rand, 0.1, 0.5))
  ctx.fillRect(0, 0, w, h)
  const pale = mix(dye.cotton, dye.teal, 0.05)
  const gap = Math.max(2.6, between(rand, 5.2, 6.6) * s)
  const long = gap * between(rand, 0.95, 1.3), space = gap * between(rand, 0.55, 0.75), thick = Math.max(0.8, 1.7 * s)
  ctx.lineCap = 'round'

  // Each stitch pulls the cloth down a little, so it has a shadow under it and a soft rise beside it.
  const stitch = (x: number, y: number, a: number, length: number, colour: string) => {
    const lean = a + (rand() - 0.5) * 0.12, dx = (Math.cos(lean) * length) / 2, dy = (Math.sin(lean) * length) / 2
    const oy = y + (rand() - 0.5) * 0.5 * s
    ctx.lineWidth = thick * 1.25; ctx.strokeStyle = thin(dye.indigo950, 0.3)
    ctx.beginPath(); ctx.moveTo(x - dx, oy - dy + thick * 0.55); ctx.lineTo(x + dx, oy + dy + thick * 0.55); ctx.stroke()
    ctx.lineWidth = thick * between(rand, 0.82, 1.08); ctx.strokeStyle = colour
    ctx.beginPath(); ctx.moveTo(x - dx, oy - dy); ctx.lineTo(x + dx, oy + dy); ctx.stroke()
  }
  const round = (cx: number, cy: number, r: number, colour: string) => {
    const n = Math.max(5, Math.round((Math.PI * 2 * r) / (long + space))), start = rand() * 6
    for (let i = 0; i < n; i++) {
      const a = start + (Math.PI * 2 * i) / n
      stitch(cx + Math.cos(a) * r, cy + Math.sin(a) * r, a + Math.PI / 2, long, colour)
    }
  }

  const accents = [dye.turmeric, mix(dye.madder, dye.cotton, 0.12), dye.turmericLight, mix(dye.lac, dye.cotton, 0.2)]
  const one = pick(rand, accents), two = pick(rand, accents.filter((c) => c !== one))
  const figures = pick(rand, [[lotus, flower], [mango, flower], [fish, lotus], [lotus, lotus], [mango, fish]])
  const pen = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  const hem = Math.max(gap * 1.3, 9 * s)

  // Flowers first; the rows then stop where a flower's rings begin.
  const many = Math.max(1, Math.round((w * h) / (between(rand, 15000, 24000) * s * s)))
  const flowers: { x: number; y: number; r: number }[] = []
  for (let i = 0; i < many * 14 && flowers.length < many; i++) {
    const r = Math.min(w, h) * between(rand, 0.2, 0.29)
    const f = { x: between(rand, hem + r * 0.75, w - hem - r * 0.75), y: between(rand, hem + r * 0.8, h - hem - r * 0.8), r: Math.min(r, 52 * s) }
    if (flowers.every((o) => Math.hypot(o.x - f.x, o.y - f.y) > o.r + f.r + gap * 2)) flowers.push(f)
  }
  flowers.forEach(({ x, y, r }, i) => {
    round(x, y, r, pale)
    round(x, y, r - gap, one)
    pen.setAttribute('d', figures[i % figures.length])
    const size = ((r - gap * 1.6) * 1.5) / 100, turn = (rand() - 0.5) * 0.5, step = long * 0.72 + space * 0.6
    const line = pen.getTotalLength() * size, n = Math.max(8, Math.round(line / step))
    const place = (t: number) => {
      const p = pen.getPointAtLength((Math.min(line, Math.max(0, t))) / size), px = (p.x - 50) * size, py = (p.y - 50) * size
      return [x + px * Math.cos(turn) - py * Math.sin(turn), y + px * Math.sin(turn) + py * Math.cos(turn)]
    }
    for (let k = 0; k < n; k++) {
      const t = ((k + 0.5) * line) / n, [ax, ay] = place(t - 1), [bx, by] = place(t + 1)
      if (Math.hypot(bx - ax, by - ay) > 4) continue // a jump from one part of the figure to the next
      stitch((ax + bx) / 2, (ay + by) / 2, Math.atan2(by - ay, bx - ax), long * 0.72, k % 5 === 4 ? two : pale)
    }
  })

  // The rows, rising and falling together like water.
  const swell = between(rand, 5, 13) * s, reach = between(rand, 90, 170) * s, lean = between(rand, -0.12, 0.12)
  const every = pick(rand, [5, 6, 7, 9])
  const wave = (x: number, y: number) => Math.sin(x / reach * 6.28 + y / (reach * 0.9)) * swell + x * lean
  for (let row = 0, y0 = -swell - w * 0.13; y0 < h + swell + w * 0.13; row++, y0 += gap) {
    const colour = row % every === 0 ? one : row % every === 1 ? two : row % (every * 2) === every ? dye.indigo300 : pale
    let x = -((row % 2) * (long + space)) / 2 - rand() * space
    while (x < w + long) {
      const y = y0 + wave(x, y0), slope = Math.atan2(wave(x + 1, y0) - wave(x, y0), 1), length = long * between(rand, 0.82, 1.14)
      const inside = x > hem && x < w - hem && y > hem && y < h - hem
      if (inside && !flowers.some((f) => Math.hypot(f.x - x, f.y - y) < f.r + gap * 0.95)) stitch(x, y, slope, length, colour)
      x += (length + space) * Math.cos(slope)
    }
  }
  // The hem: a folded edge held by slanted stitches.
  ctx.strokeStyle = thin(dye.indigo950, 0.28); ctx.lineWidth = Math.max(0.7, s)
  ctx.strokeRect(hem * 0.72, hem * 0.72, w - hem * 1.44, h - hem * 1.44)
  for (let x = hem * 0.5; x < w; x += gap * 1.15) { stitch(x, hem * 0.42, 1.05, hem * 0.5, one); stitch(x, h - hem * 0.42, 1.05, hem * 0.5, one) }
  for (let y = hem * 1.1; y < h - hem * 0.6; y += gap * 1.15) { stitch(hem * 0.42, y, 0.5, hem * 0.5, one); stitch(w - hem * 0.42, y, 0.5, hem * 0.5, one) }
  weave(loom, { thread: 1.1, depth: 0.13, slubs: 0.4 })
}
