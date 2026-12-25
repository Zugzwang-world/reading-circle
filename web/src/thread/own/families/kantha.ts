// Language stories. Kantha: running stitch, in rows that ripple around each figure like water around a stone.
import { mix, thin } from '../../cloth/loom'
import { alongLines, figures } from '../figures'
import { places, TRIM, type Strip } from '../strip'

export function kantha(strip: Strip) {
  const { ctx, w, h, band, dye, rand, ground, shape, spark } = strip
  const shadow = thin(dye.indigo950, 0.26), row = 4.6 - band.close * 0.9, long = 4.6, space = 2.6
  ctx.lineCap = 'round'
  const stitch = (x0: number, y0: number, x1: number, y1: number, colour: string, thick = 1.35) => {
    ctx.strokeStyle = shadow; ctx.lineWidth = thick * 1.15
    ctx.beginPath(); ctx.moveTo(x0, y0 + 0.8); ctx.lineTo(x1, y1 + 0.8); ctx.stroke()
    ctx.strokeStyle = colour; ctx.lineWidth = thick * (0.88 + rand() * 0.24)
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke()
  }
  const at = places(strip, 0.94)
  const faint = mix(ground, shape, 0.46)
  for (let y0 = TRIM + 1.5, i = 0; y0 < h - TRIM; y0 += row, i++) {
    const wave = (x: number) => y0 + Math.sin((x - w / 2) / 17 + i * 0.35) * 1.7
    for (let x = (w / 2) % (long + space) - (long + space) * (1 + (i % 2) * 0.5); x < w; x += long + space) {
      if (at.some((p) => Math.hypot(p.x - x - long / 2, p.y - y0) < p.size * 0.5)) continue
      stitch(x, wave(x), x + long, wave(x + long), i % 4 === 1 ? spark : faint, 1.1)
    }
  }
  for (const { x, y, size, name, flip } of at) {
    const r = size / 2, scale = (size * 0.74) / 100
    const many = Math.round((Math.PI * 2 * r * 0.95) / 7)
    for (let k = 0; k < many; k++) { const a = (Math.PI * 2 * k) / many, b = a + 0.62 * ((Math.PI * 2) / many); stitch(x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95, x + Math.cos(b) * r * 0.95, y + Math.sin(b) * r * 0.95, spark) }
    // a patch of older cloth, sewn on in the shape itself
    ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -scale : scale, scale); ctx.translate(-50, -50)
    ctx.fillStyle = thin(shape, 0.3); ctx.fill(new Path2D(figures[name].body)); ctx.restore()
    const put = (p: { x: number; y: number }) => [x + (flip ? 50 - p.x : p.x - 50) * scale, y + (p.y - 50) * scale] as const
    for (const line of alongLines(name, 2.4 / scale)) for (let k = 0; k + 1 < line.length; k += 3) {
      const [ax, ay] = put(line[k]), [bx, by] = put(line[Math.min(line.length - 1, k + 2)])
      stitch(ax, ay, bx, by, shape, 1.6)
    }
  }
}
