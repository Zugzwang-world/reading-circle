// One moment on the loom: the bands already beaten down, the one being woven, the shuttle and the reed.
import { dyes, mix, seeded, thin } from '../cloth/loom'
import { warp } from '../cloth/warp'
import type { Kind } from '../../engine/types'
import type { Size } from './paint'

const PASSES = 4 // how often the shuttle crosses for one band
const CROSSING = 0.76 // the share of a band's time spent crossing; the rest is the beat
const OPEN = 1.32 // how loosely the rows lie before they are beaten down
const HIT = 0.36 // when, inside the beat, the reed strikes

const upTo = (v: number) => Math.min(1, Math.max(0, v))
const glide = (t: number) => t * t * (3 - 2 * t)

export function bareLoom(kind: Kind, { w, h, ratio }: Size): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio)
  const ctx = canvas.getContext('2d')!
  ctx.scale(ratio, ratio)
  warp({ ctx, w, h, s: 1, choose: seeded('warp'), rand: seeded('warp'), dye: dyes() }, kind)
  return canvas
}

type Moment = {
  cloth: HTMLCanvasElement // every band, painted
  bare: HTMLCanvasElement // the warp, as tall as the loom
  edges: number[] // where each band begins, in pixels, and where the last one ends
  at: number // 2.5 is halfway through the third band
  size: Size
}
export function drawWeaving(ctx: CanvasRenderingContext2D, { cloth, bare, edges, at, size: { w, h, ratio } }: Moment) {
  const dye = dyes(), i = Math.min(edges.length - 1, Math.floor(at)), f = at - i
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  ctx.clearRect(0, 0, w, h)
  ctx.drawImage(bare, 0, 0, w, h)
  const from = (y: number, tall: number, x: number, wide: number, to: number, toTall: number) => {
    if (tall > 0 && wide > 0.5) ctx.drawImage(cloth, x * ratio, y * ratio, wide * ratio, tall * ratio, x, to, wide, toTall)
  }
  const beat = upTo((f - CROSSING) / (1 - CROSSING))
  const press = upTo(beat / HIT) ** 2, after = upTo((beat - HIT) / (1 - HIT))
  const jolt = after > 0 && after < 1 ? -Math.sin(after * Math.PI) * 3 : 0 // the whole cloth gives a little when it is struck
  from(0, edges[i], 0, w, jolt, edges[i])
  if (i >= edges.length - 1) return

  const top = edges[i], tall = edges[i + 1] - top, row = tall / PASSES
  const open = OPEN - (OPEN - 1) * press
  const passes = Math.min(PASSES, (f / CROSSING) * PASSES), done = Math.floor(passes), part = glide(passes - done)
  for (let k = 0; k < done; k++) from(top + k * row, row, 0, w, top + jolt + k * row * open, row * open + 0.5)
  const right = done % 2 === 0, reach = w * part, y = top + done * row * open
  if (done < PASSES) from(top + done * row, row, right ? 0 : w - reach, reach, y, row * open)
  // Until the reed strikes, the bare threads still show between the loose rows.
  if (press < 1 && done) {
    ctx.globalAlpha = 0.75 * (1 - press)
    for (let gap = top + 3; gap < top + done * row * open; gap += 6) ctx.drawImage(bare, 0, gap * ratio, w * ratio, 2 * ratio, 0, gap, w, 2)
    ctx.globalAlpha = 1
  }

  // The reed: a comb the width of the loom. It waits below, strikes upward, and falls back.
  const loose = top + tall * open
  const comb = loose + 9 + (1 - press) * 30 + glide(after) * 30
  ctx.strokeStyle = thin(dye.cottonDeep, 0.42); ctx.lineWidth = 1
  ctx.beginPath()
  for (let x = 3; x < w; x += 5) { ctx.moveTo(x, comb - 8); ctx.lineTo(x, comb + 8) }
  ctx.stroke()
  for (const side of [-9, 7]) {
    ctx.fillStyle = dye.walnutDeep; ctx.fillRect(0, comb + side, w, 5)
    ctx.fillStyle = mix(dye.walnut, dye.cottonDeep, 0.25); ctx.fillRect(0, comb + side, w, 1.6)
  }
  if (done >= PASSES) return

  // The shuttle, a little wooden boat, pulling the turmeric thread behind it.
  const x = right ? reach : w - reach, sy = y + (row * open) / 2, long = Math.min(74, w * 0.2), head = right ? 1 : -1
  ctx.lineCap = 'round'
  ctx.strokeStyle = thin(dye.indigo950, 0.35); ctx.lineWidth = 3.4
  ctx.beginPath(); ctx.moveTo(right ? 0 : w, sy + 2.4); ctx.quadraticCurveTo((x + (right ? 0 : w)) / 2, sy + 8, x, sy + 2.4); ctx.stroke()
  ctx.strokeStyle = dye.turmeric; ctx.lineWidth = 2.8
  ctx.beginPath(); ctx.moveTo(right ? 0 : w, sy); ctx.quadraticCurveTo((x + (right ? 0 : w)) / 2, sy + 5.5, x, sy); ctx.stroke()
  ctx.save()
  ctx.translate(x + head * long * 0.2, sy); ctx.scale(head, 1)
  const hull = () => { ctx.beginPath(); ctx.moveTo(-long / 2, 0); ctx.quadraticCurveTo(0, -13, long / 2, 0); ctx.quadraticCurveTo(0, 13, -long / 2, 0) }
  ctx.translate(0, 5); ctx.fillStyle = thin(dye.indigo950, 0.42); hull(); ctx.fill(); ctx.translate(0, -5)
  ctx.fillStyle = mix(dye.walnut, dye.turmericDeep, 0.4); hull(); ctx.fill()
  ctx.strokeStyle = mix(dye.walnut, dye.cotton, 0.45); ctx.lineWidth = 1.2
  ctx.beginPath(); ctx.moveTo(-long * 0.4, -2.2); ctx.quadraticCurveTo(0, -11, long * 0.4, -2.2); ctx.stroke()
  ctx.fillStyle = dye.walnutDeep; ctx.beginPath(); ctx.ellipse(0, 0, long * 0.21, 4.4, 0, 0, 7); ctx.fill()
  ctx.fillStyle = dye.turmeric; ctx.beginPath(); ctx.ellipse(0, 0, long * 0.16, 3.2, 0, 0, 7); ctx.fill()
  ctx.strokeStyle = dye.turmericDeep; ctx.lineWidth = 0.9
  ctx.beginPath(); for (let k = -3; k <= 3; k++) { ctx.moveTo(k * long * 0.043 - 1, -2.8); ctx.lineTo(k * long * 0.043 + 1, 2.8) } ctx.stroke()
  ctx.restore()
}

/** The cloth cut from the loom: the last of the warp is tied in small bunches and left loose as a fringe. */
export function withFringe(kind: Kind, cloth: HTMLCanvasElement, { w, h, ratio }: Size, woven: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio)
  const ctx = canvas.getContext('2d')!, dye = dyes(), rand = seeded('fringe')
  ctx.scale(ratio, ratio)
  ctx.lineCap = 'round'
  const own = { scripture: dye.turmeric, novel: dye.madder, textbook: dye.leaf, children: dye.lac, language: dye.teal, selfhelp: dye.walnut }[kind]
  const long = h - woven, bunch = w / Math.max(6, Math.round(w / 15)), tie = woven + long * 0.24
  for (let x = bunch / 2; x < w; x += bunch) {
    for (let k = -3; k <= 3; k++) {
      ctx.strokeStyle = mix(own, dye.cottonDeep, 0.25 + rand() * 0.5); ctx.lineWidth = 1.25
      const end = woven + long * (0.8 + rand() * 0.18), out = k * bunch * 0.13 + (rand() - 0.5) * 2
      ctx.beginPath(); ctx.moveTo(x + (k * bunch) / 7, woven - 1); ctx.quadraticCurveTo(x + k * 1.4, woven + long * 0.12, x + k * 0.5, tie)
      ctx.quadraticCurveTo(x + out * 0.4, tie + long * 0.2, x + out, end); ctx.stroke()
    }
    ctx.fillStyle = mix(own, dye.cottonDeep, 0.5); ctx.beginPath(); ctx.ellipse(x, tie, 3.1, 2.5, 0, 0, 7); ctx.fill()
  }
  ctx.drawImage(cloth, 0, 0, w, woven)
  return canvas
}
