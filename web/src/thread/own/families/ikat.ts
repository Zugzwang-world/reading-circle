// Textbooks. Ikat: the yarn is tied and dyed before it is woven, so every upright edge feathers.
import { mix, thin } from '../../cloth/loom'
import { onThreads } from '../figures'
import { between2, places, TRIM, type Strip } from '../strip'

const THREADS = 25
export function ikat(strip: Strip) {
  const { ctx, w, h, dye, rand, ground, shape, spark } = strip
  const deep = mix(ground, dye.indigo950, 0.3)
  const run = (x: number, y0: number, y1: number, wide: number, colour: string) => {
    ctx.fillStyle = colour; ctx.fillRect(x, y0, wide, y1 - y0)
    const creep = 1 + rand() * 3.4 // the dye creeps along the thread past the tie
    ctx.fillStyle = thin(colour, 0.5); ctx.fillRect(x, y0 - creep, wide, creep); ctx.fillRect(x, y1, wide, creep * 0.8)
  }
  for (let x = 0; x < w; x += 2.4) { ctx.fillStyle = thin(rand() < 0.5 ? dye.cotton : dye.leafDeep, rand() * 0.14); ctx.fillRect(x, 0, 2.4, h) }
  const at = places(strip, 0.9)
  // Stepped lozenges stand between the shapes, as on a Pochampally sari.
  for (const { x, size: gap } of between2(at)) {
    const half = Math.max(5, gap * 0.5 + 5), cy = h / 2, reach = h / 2 - TRIM
    for (let c = -half; c < half; c += 1.6) {
      const slip = (rand() - 0.5) * 2.6, tall = reach * (1 - Math.floor((Math.abs(c) / half) * 5) / 5)
      run(x + c, cy - tall + slip, cy + tall + slip, 1.7, deep)
      if (tall > reach * 0.5) run(x + c, cy - tall * 0.52 + slip, cy + tall * 0.52 + slip, 1.7, spark)
      if (tall > reach * 0.75) run(x + c, cy - tall * 0.2 + slip, cy + tall * 0.2 + slip, 1.7, deep)
    }
  }
  for (const { x, y, size, name, flip } of at) {
    const grid = onThreads(name, THREADS), cell = size / THREADS
    for (let i = 0; i < THREADS; i++) {
      const slip = (rand() - 0.5) * 2.4, left = x - size / 2 + (flip ? THREADS - 1 - i : i) * cell
      for (let j = 0; j < THREADS; j++) {
        const on = grid[j][i]
        if (!on) continue
        let end = j + 1
        while (end < THREADS && grid[end][i] === on) end++
        run(left, y - size / 2 + j * cell + slip, y - size / 2 + end * cell + slip, cell * 1.06, mix(on === 2 ? spark : shape, deep, rand() * 0.12))
        j = end - 1
      }
    }
  }
}
