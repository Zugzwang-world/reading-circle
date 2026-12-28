// The threads themselves: a light over-and-under grain on every cloth, thick places in the yarn, and a soft fall of light.
import { between, seeded, thin, type Loom } from './loom'

const THREADS = 96
const tiles = new Map<string, HTMLCanvasElement>() // one tile per thickness, shared by every cloth
function grain(size: number, depth: number): HTMLCanvasElement {
  const made = tiles.get(`${size}|${depth}`)
  if (made) return made
  const rand = seeded('grain')
  const tile = document.createElement('canvas')
  const side = THREADS * size
  tile.width = tile.height = side
  const ctx = tile.getContext('2d', { willReadFrequently: true })!
  const image = ctx.createImageData(side, side)
  const tones = () => Array.from({ length: THREADS }, () => (rand() - 0.5) * 0.9)
  const down = tones(), across = tones()
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const i = Math.floor(x / size), j = Math.floor(y / size)
      const warpOnTop = (i + j) % 2 === 0
      // Each crossing is rounded: brighter in the middle of the thread on top, dark in the gaps.
      const u = ((warpOnTop ? x : y) % size) / size, edge = size > 1 ? Math.abs(u + 0.5 / size - 0.5) * 2 : 0
      const light = (warpOnTop ? 0.35 + down[i] : -0.35 + across[j]) - edge * 0.7
      const at = (y * side + x) * 4
      const v = light > 0 ? 255 : 0
      image.data[at] = image.data[at + 1] = image.data[at + 2] = v
      image.data[at + 3] = Math.min(255, Math.abs(light) * (size > 1 ? depth : depth * 0.6) * 255)
    }
  }
  ctx.putImageData(image, 0, 0)
  tiles.set(`${size}|${depth}`, tile)
  return tile
}

// thread: thickness in CSS pixels. slubs: how uneven the yarn is, 0 to 1.
export function weave(loom: Loom, { thread = 1, depth = 0.14, slubs = 0.4 } = {}) {
  const { ctx, w, h, rand, dye } = loom
  const ratio = ctx.getTransform().a
  ctx.save()
  const size = Math.max(1, Math.round(thread * ratio))
  const pattern = ctx.createPattern(grain(size, depth), 'repeat')!
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.fillStyle = pattern
  ctx.fillRect(0, 0, w * ratio, h * ratio)
  ctx.restore()

  // Slubs: thick and thin places where the spinner's hand changed.
  const count = Math.round((w * h) / 900 * slubs)
  for (let i = 0; i < count; i++) {
    const across = rand() < 0.7
    const length = between(rand, 10, 60), x = rand() * w, y = rand() * h
    ctx.fillStyle = rand() < 0.5 ? thin(dye.cotton, between(rand, 0.04, 0.16)) : thin(dye.indigo950, between(rand, 0.04, 0.13))
    if (across) ctx.fillRect(x - length / 2, y, length, thread * between(rand, 0.7, 1.4))
    else ctx.fillRect(x, y - length / 2, thread * between(rand, 0.7, 1.2), length)
  }
  // Light falls from the top left, and the cloth rolls away a little at its edges.
  const fall = ctx.createLinearGradient(0, 0, w * 0.7, h)
  fall.addColorStop(0, thin(dye.cotton, 0.13))
  fall.addColorStop(0.45, thin(dye.cotton, 0))
  fall.addColorStop(1, thin(dye.indigo950, 0.2))
  ctx.fillStyle = fall
  ctx.fillRect(0, 0, w, h)
}
