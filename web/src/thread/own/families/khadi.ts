// Self-help. Khadi: hand-spun and plain-woven. Shapes are laid in with a second, thicker thread, row by row.
import { mix, thin } from '../../cloth/loom'
import { onThreads } from '../figures'
import { between2, places, TRIM, type Strip } from '../strip'

const ROWS = 19
export function khadi(strip: Strip) {
  const { ctx, w, h, band, dye, rand, ground, shape, spark } = strip
  // Every thread was spun by hand, so no two are the same colour or thickness.
  for (let x = 0; x < w; x += 1.9) { ctx.fillStyle = thin(rand() < 0.5 ? dye.cottonDeep : dye.walnutDeep, rand() * 0.18); ctx.fillRect(x, 0, 1.2 + rand(), h) }
  for (let y = 0; y < h; y += 1.9) { ctx.fillStyle = thin(rand() < 0.5 ? dye.cottonDeep : dye.walnutDeep, rand() * 0.24); ctx.fillRect(0, y, w, 1.2 + rand()) }
  const deep = mix(ground, dye.indigo950, 0.3), at = places(strip, 0.8)
  // Upright stripes between the shapes, closer together when their words are longer.
  for (const { x, size } of between2(at)) {
    const many = band.close > 0.5 ? 3 : 2
    for (let i = 0; i < many; i++) {
      const at = x + (i - (many - 1) / 2) * Math.max(4, size * 0.3)
      ctx.fillStyle = deep; ctx.fillRect(at - 1.5, TRIM, 3, h - TRIM * 2)
      ctx.fillStyle = spark; for (let y = TRIM; y < h - TRIM; y += 4.4) ctx.fillRect(at - 0.9, y, 1.8, 2.5)
    }
  }
  for (const { x, y, size, name, flip } of at) {
    const grid = onThreads(name, ROWS), cell = size / ROWS
    grid.forEach((row, j) => {
      for (let i = 0; i < ROWS; i++) {
        if (!row[i]) continue
        let end = i + 1
        while (end < ROWS && row[end] === row[i]) end++
        const left = flip ? ROWS - end : i, colour = mix(row[i] === 2 ? spark : shape, dye.walnutDeep, rand() * 0.16)
        const top = y - size / 2 + j * cell, loose = (rand() - 0.5) * 0.9
        ctx.fillStyle = thin(dye.indigo950, 0.3); ctx.fillRect(x - size / 2 + left * cell + loose, top + cell * 0.72, (end - i) * cell, cell * 0.3)
        ctx.fillStyle = colour; ctx.fillRect(x - size / 2 + left * cell + loose, top, (end - i) * cell, cell * 0.8)
        i = end - 1
      }
    })
  }
}
