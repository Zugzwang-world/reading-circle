// Scripture. Paithani silk: shapes built thread by thread in gold, so every curve is a little staircase.
import { mix, thin } from '../../cloth/loom'
import { onThreads } from '../figures'
import { between2, places, type Strip } from '../strip'

const THREADS = 23
export function paithani(strip: Strip) {
  const { ctx, w, h, dye, rand, shape, spark, ground } = strip
  // Silk shot with a second colour shimmers in soft upright stripes.
  for (let x = 0; x < w; x += 3) { ctx.fillStyle = thin(rand() < 0.5 ? dye.turmericLight : mix(ground, dye.indigo950, 0.4), 0.03 + rand() * 0.13); ctx.fillRect(x, 0, 3, h) }
  const at = places(strip)
  for (const { x, y, size, name, flip } of at) {
    const grid = onThreads(name, THREADS), cell = size / THREADS
    grid.forEach((row, j) => row.forEach((on, i) => {
      if (!on) return
      ctx.fillStyle = mix(on === 2 ? spark : shape, dye.cotton, rand() * 0.18)
      ctx.fillRect(x - size / 2 + (flip ? THREADS - 1 - i : i) * cell, y - size / 2 + j * cell, cell * 1.04, cell * 1.04)
    }))
  }
  for (const { x, y, size } of between2(at)) {
    const cell = Math.min(2.1, size / 6)
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
      const far = Math.abs(i) + Math.abs(j)
      if (far > 3 || far === 2) continue
      ctx.fillStyle = far === 3 ? spark : shape
      ctx.fillRect(x + (i - 0.5) * cell, y + (j - 0.5) * cell, cell, cell)
    }
  }
}
