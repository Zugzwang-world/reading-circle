// Textbooks. Ikat, as in Pochampally: the yarn is tied and dyed before weaving, so every edge feathers and steps.
import { between, mix, pick, thin, type Loom } from './loom'
import { weave } from './weave'

type Shape = (u: number, v: number) => number // u and v run from -1 to 1; the answer is a ring number, 0 at the heart
const shapes: Shape[] = [
  (u, v) => Math.abs(u) + Math.abs(v), // diamonds
  (u, v) => Math.abs(Math.abs(v) - Math.abs(u) * 0.8) * 1.7 + Math.abs(u) * 0.25, // crossed arrows
  (u, v) => Math.max(Math.abs(u) * 0.95, Math.abs(v)) * 0.75 + Math.abs(Math.abs(u) - Math.abs(v)) * 0.45, // stepped squares
]

export function ikat(loom: Loom) {
  const { ctx, w, h, s, choose, rand, dye } = loom
  const thread = Math.max(1, 1.25 * s)
  const pale = mix(dye.cotton, dye.leaf, 0.08)
  const heart = pick(choose, [dye.turmeric, dye.turmeric, dye.lac, dye.indigo700] as const)
  const order = pick(choose, [
    [heart, dye.leafDeep, pale, dye.leaf, dye.leafDeep], [pale, heart, dye.leafDeep, pale, dye.leaf], [dye.leafDeep, pale, heart, dye.leafDeep, dye.leaf],
  ])
  const shape = pick(choose, shapes)
  const columns = Math.max(1, Math.round(w / (between(choose, 56, 92) * s)))
  const column = w / columns
  const stripe = column * between(choose, 0.1, 0.2) // the plain stripe between two columns of pattern
  const tall = column * between(choose, 1.0, 1.45)
  const steps = pick(choose, [7, 9, 11])

  ctx.fillStyle = dye.leaf
  ctx.fillRect(0, 0, w, h)
  let bundle = 0, tied = 0, was = -1
  for (let x = 0; x < w; x += thread) {
    const n = Math.floor(x / column), across = x - n * column
    // Threads are tied in small bundles, so a few neighbours shift together.
    const now = Math.floor(x / (thread * 4))
    if (now !== was) { was = now; bundle = (rand() - 0.5) * 7 * s; tied = rand() * 0.12 }
    const shift = bundle + (rand() - 0.5) * 5 * s + (n % 2) * tall * 0.5
    if (across < stripe) {
      const t = across / stripe
      ctx.fillStyle = t < 0.18 || t > 0.82 ? dye.leafDeep : t > 0.4 && t < 0.6 ? heart : mix(pale, dye.leaf, tied)
      ctx.fillRect(x, 0, thread + 0.3, h)
      continue
    }
    const u = Math.round((((across - stripe) / (column - stripe)) * 2 - 1) * steps) / steps
    const ringAt = (y: number) => {
      const v = Math.round(((((y + shift + tall * 9) % tall) / tall) * 2 - 1) * steps) / steps
      return Math.min(order.length - 1, Math.floor(shape(u, v) * 3.6))
    }
    let from = -2, ring = ringAt(from)
    for (let y = 0; y <= h + thread; y += thread) {
      const next = y > h ? -1 : ringAt(y)
      if (next === ring) continue
      ctx.fillStyle = mix(order[ring], dye.leafDeep, tied)
      ctx.fillRect(x, from, thread + 0.3, y - from)
      // The dye creeps along the thread past the tie.
      const creep = between(rand, 1, 7) * s
      ctx.fillStyle = thin(order[ring], 0.55); ctx.fillRect(x, y, thread, creep)
      from = y; ring = next
      if (next >= 0) {
        // Painted after the next run would cover it, so the creep starts the run a little late.
        from = y + creep * 0.45
      }
    }
  }
  // A plain woven heading at the top and bottom.
  const head = Math.max(4, between(choose, 9, 15) * s)
  for (const y of [0, h - head]) {
    ctx.fillStyle = dye.leafDeep; ctx.fillRect(0, y, w, head)
    ctx.fillStyle = heart; ctx.fillRect(0, y + head * 0.4, w, head * 0.2)
    ctx.fillStyle = pale; ctx.fillRect(0, y ? y : head * 0.92, w, Math.max(0.6, head * 0.08))
  }
  weave(loom, { thread: 1.1, depth: 0.17, slubs: 0.4 })
}
