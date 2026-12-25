// Children's books. Bandhani: every shape is a row of tiny ties, each leaving a pale ring in the dye.
import { mix, thin } from '../../cloth/loom'
import { alongLines } from '../figures'
import { places, TRIM, type Strip } from '../strip'

export function bandhani(strip: Strip) {
  const { ctx, w, h, dye, rand, ground, shape, spark } = strip
  const deep = mix(ground, dye.indigo950, 0.35)
  for (let i = 0; i < w / 26; i++) { // the dye pools unevenly
    const x = rand() * w, y = rand() * h, size = 18 + rand() * 40, pool = ctx.createRadialGradient(x, y, 0, x, y, size)
    pool.addColorStop(0, thin(i % 2 ? deep : mix(ground, dye.cotton, 0.3), 0.24)); pool.addColorStop(1, thin(ground, 0))
    ctx.fillStyle = pool; ctx.fillRect(x - size, 0, size * 2, h)
  }
  const tie = (x: number, y: number, r: number, colour: string) => {
    ctx.fillStyle = colour
    ctx.beginPath(); ctx.ellipse(x + (rand() - 0.5) * r * 0.5, y + (rand() - 0.5) * r * 0.5, r, r * (0.8 + rand() * 0.2), rand() * 3, 0, 7); ctx.fill()
    ctx.fillStyle = deep; ctx.beginPath(); ctx.arc(x, y, r * 0.32, 0, 7); ctx.fill()
  }
  const at = places(strip, 0.98)
  const { band } = strip, gap = 6.4 - band.close * 1.4
  for (let y = TRIM + 3, row = 0; y < h - TRIM; y += gap * 0.86, row++) {
    for (let x = (w / 2) % gap - gap + (row % 2) * gap * 0.5; x < w + gap; x += gap) {
      if (!at.some((p) => Math.hypot(p.x - x, p.y - y) < p.size * 0.53)) tie(x, y, 1.05, thin(spark, 0.85))
    }
  }
  for (const { x, y, size, name, flip } of at) {
    const r = size / 2, many = Math.round((Math.PI * 2 * r) / 4.4)
    const pool = ctx.createRadialGradient(x, y, 0, x, y, r)
    pool.addColorStop(0, thin(deep, 0.6)); pool.addColorStop(0.85, thin(deep, 0.4)); pool.addColorStop(1, thin(deep, 0))
    ctx.fillStyle = pool; ctx.fillRect(x - r, y - r, size, size)
    for (let k = 0; k < many; k++) { const a = (Math.PI * 2 * k) / many; tie(x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95, 1.5, spark) }
    const scale = (size * 0.68) / 100
    for (const line of alongLines(name, 3.5 / scale)) for (const p of line) tie(x + (flip ? 50 - p.x : p.x - 50) * scale, y + (p.y - 50) * scale, 1.75, shape)
  }
}
