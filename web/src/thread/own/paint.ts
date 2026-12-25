// Paints a reader's whole cloth at any size. It is drawn in the cloth's own units and scaled, so a cloth on
// a small cover and the same cloth across a wide page have the same bands, shapes and colours.
import { dyes, mix, seeded, thin } from '../cloth/loom'
import { weave } from '../cloth/weave'
import type { Kind } from '../../engine/types'
import { tallOf, type Band } from './plan'
import { pots, TRIM, type Strip } from './strip'
import { ajrakh } from './families/ajrakh'
import { bandhani } from './families/bandhani'
import { ikat } from './families/ikat'
import { kantha } from './families/kantha'
import { khadi } from './families/khadi'
import { paithani } from './families/paithani'
import { trims } from './families/trims'

const families: Record<Kind, (strip: Strip) => void> = { scripture: paithani, novel: ajrakh, textbook: ikat, children: bandhani, language: kantha, selfhelp: khadi }

export type Size = { w: number; h: number; ratio: number } // in screen pixels

// Finished paintings are kept for a while, so opening a page again costs nothing.
const kept = new Map<string, HTMLCanvasElement>()

export function paintCloth(kind: Kind, bands: Band[], { w, h, ratio }: Size): HTMLCanvasElement {
  const key = `${kind}|${w}x${h}@${ratio}|${bands.map((b) => (b.plain ? `-${b.seed}` : b.seed)).join('|')}`
  const made = kept.get(key)
  if (made) return made
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(w * ratio)); canvas.height = Math.max(1, Math.round(h * ratio))
  const ctx = canvas.getContext('2d')!, tall = tallOf(bands), scale = h / tall
  const wide = w / scale, dye = dyes()
  ctx.scale(ratio * scale, ratio * scale)
  let top = 0
  bands.forEach((band) => {
    const [ground, shape, spark] = pots(kind, dye)[band.dyes]
    const strip: Strip = { ctx, w: wide, h: band.tall, band, dye, rand: seeded(`hand/${band.seed}`), ground, shape, spark }
    ctx.save()
    ctx.translate(0, top)
    ctx.beginPath(); ctx.rect(0, 0, wide, band.tall + 0.3); ctx.clip()
    ctx.fillStyle = ground; ctx.fillRect(0, 0, wide, band.tall + 0.3)
    if (band.plain) quiet(strip)
    else { families[kind](strip); trims(strip) }
    ctx.restore()
    top += band.tall
  })
  selvedge(ctx, wide, tall, kind)
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  weave({ ctx, w, h, s: 1, choose: seeded('light'), rand: seeded('light'), dye }, { thread: 1, depth: 0.15, slubs: 0.35 })
  kept.set(key, canvas)
  if (kept.size > 14) kept.delete(kept.keys().next().value!)
  return canvas
}

// A band where nothing was said: the book's own colour, well woven, with three fine lines.
function quiet({ ctx, w, h, dye, rand, ground, spark }: Strip) {
  for (let x = 0; x < w; x += 2.2) { ctx.fillStyle = thin(rand() < 0.5 ? dye.cotton : dye.indigo950, rand() * 0.09); ctx.fillRect(x, 0, 2.2, h) }
  ctx.fillStyle = mix(ground, dye.indigo950, 0.25); ctx.fillRect(0, h * 0.3, w, h * 0.4)
  ctx.fillStyle = spark
  for (const y of [0.3, 0.5, 0.7]) ctx.fillRect(0, h * y - 0.45, w, 0.9)
}

// The firm edges that hold every cloth together run its whole length in the colours of its cover.
function selvedge(ctx: CanvasRenderingContext2D, w: number, tall: number, kind: Kind) {
  const dye = dyes(), [ground, , ] = pots(kind, dye)[0], deep = mix(ground, dye.indigo950, 0.5)
  for (const flip of [false, true]) {
    ctx.save()
    if (flip) { ctx.translate(w, 0); ctx.scale(-1, 1) }
    ctx.fillStyle = deep; ctx.fillRect(0, 0, TRIM * 0.8, tall)
    ctx.fillStyle = kind === 'scripture' ? dye.zari : dye.turmeric
    ctx.fillRect(TRIM * 0.8, 0, 0.9, tall); ctx.fillRect(0.9, 0, 0.7, tall)
    for (let y = 1; y < tall; y += 5.2) { ctx.beginPath(); ctx.moveTo(2.4, y); ctx.lineTo(5.9, y + 2.1); ctx.lineTo(2.4, y + 4.2); ctx.fill() }
    ctx.restore()
  }
}
