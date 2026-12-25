// The loom before the cloth: bare upright threads, and the last few rows still loose at the edge of the weaving.
import { mix, thin, type Loom } from './loom'
import type { Kind } from '../../engine/types'

export function warp({ ctx, w, h, s, rand, dye }: Loom, kind: Kind) {
  const own = { scripture: dye.turmeric, novel: dye.madder, textbook: dye.leaf, children: dye.lac, language: dye.teal, selfhelp: dye.walnut }[kind]
  const gap = Math.max(2.4, 3.6 * s)
  ctx.lineWidth = Math.max(0.8, 1.25 * s)
  for (let x = gap / 2, i = 0; x < w; x += gap, i++) {
    const sway = (rand() - 0.5) * gap * 0.55
    ctx.strokeStyle = thin(mix(own, dye.cottonDeep, i % 6 === 0 ? 0.8 : 0.4 + rand() * 0.25), i % 6 === 0 ? 0.95 : 0.85)
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + sway, h * 0.5, x + sway * 0.4, h); ctx.stroke()
  }
}

// at: how far down the weaving has come. shuttle: 0 to 1, how far across the newest thread has travelled; it turns round each row.
export function fell({ ctx, w, h, s, dye }: Loom, at: number, shuttle: number, leftToRight: boolean) {
  if (at >= h) return
  ctx.lineCap = 'round'
  for (let i = 0; i < 4; i++) {
    const y = at + (1.8 + i * i * 0.9 + i * 1.6) * s
    ctx.strokeStyle = thin(dye.cottonDeep, 0.5 - i * 0.1)
    ctx.lineWidth = Math.max(0.7, 1.1 * s)
    ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(w * 0.4, y + (i % 2 ? 1.5 : -1.2) * s, w, y + 0.6 * s); ctx.stroke()
  }
  const y = at + 0.8 * s, end = leftToRight ? w * shuttle : w * (1 - shuttle)
  ctx.strokeStyle = dye.turmeric
  ctx.lineWidth = Math.max(1.4, 2.4 * s)
  ctx.beginPath(); ctx.moveTo(leftToRight ? 0 : w, y); ctx.quadraticCurveTo((end + (leftToRight ? 0 : w)) / 2, y + 2.5 * s, end, y); ctx.stroke()
}
