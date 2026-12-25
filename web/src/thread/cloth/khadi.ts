// Self-help. Khadi: hand-spun, hand-woven, plain, and proud of it. All the pattern is in one bold selvedge.
import { between, mix, pick, thin, type Loom } from './loom'
import { weave } from './weave'

export function khadi(loom: Loom) {
  const { ctx, w, h, s, choose, rand, dye } = loom
  const thread = Math.max(1, 1.9 * s)
  const base = mix(dye.walnut, pick(choose, [dye.walnutDeep, dye.cottonDeep, dye.madderDeep] as const), between(choose, 0.08, 0.34))
  ctx.fillStyle = base
  ctx.fillRect(0, 0, w, h)
  // Every thread was spun by hand, so no two are the same colour or thickness.
  for (let x = 0; x < w; x += thread) {
    ctx.fillStyle = thin(rand() < 0.5 ? dye.cottonDeep : dye.walnutDeep, rand() * 0.22)
    ctx.fillRect(x, 0, thread * between(rand, 0.6, 1.3), h)
  }
  for (let y = 0; y < h; y += thread) {
    ctx.fillStyle = thin(rand() < 0.5 ? dye.cottonDeep : dye.walnutDeep, rand() * 0.26)
    ctx.fillRect(0, y, w, thread * between(rand, 0.6, 1.3))
  }
  const check = pick(choose, [0, 34, 46]) * s
  if (check) {
    ctx.fillStyle = thin(dye.cottonDeep, 0.3)
    for (let x = check * 0.8; x < w; x += check) ctx.fillRect(x, 0, thread * 0.9, h)
    for (let y = check * 0.7; y < h; y += check) ctx.fillRect(0, y, w, thread * 0.9)
  }

  // The selvedge, drawn as if the cloth lay on its side, then turned to run along the bottom or up the edge.
  const upright = choose() < 0.45 && w > h * 0.5
  const run = upright ? h : w, deep = Math.min((upright ? w : h) * 0.4, between(choose, 48, 70) * s)
  ctx.save()
  if (upright) { ctx.translate(0, h); ctx.rotate(-Math.PI / 2); ctx.scale(1, 1); ctx.translate(0, deep); ctx.scale(1, -1) }
  else ctx.translate(0, h - deep)
  const dark = mix(dye.walnutDeep, dye.indigo950, 0.35), gold = dye.turmeric
  const bar = (at: number, tall: number, colour: string) => {
    for (let y = deep * at; y < deep * (at + tall) - 0.2; y += thread) { ctx.fillStyle = mix(colour, dye.walnutDeep, rand() * 0.2); ctx.fillRect(0, y, run, Math.min(thread, deep * (at + tall) - y) + 0.3) }
  }
  // temple points rising from the border
  const teeth = between(choose, 13, 20) * s, tall = deep * 0.3
  const wide = run / Math.max(2, Math.round(run / teeth))
  for (let x = 0; x < run; x += wide) for (let y = 0; y < tall; y += thread) {
    const half = Math.max(thread * 0.5, (Math.ceil((y / tall) * 7) / 7) * wide * 0.48)
    ctx.fillStyle = mix(gold, dye.turmericDeep, rand() * 0.45)
    ctx.fillRect(x + wide / 2 - half, y, half * 2, thread + 0.3)
  }
  bar(0.3, 0.1, gold)
  bar(0.4, 0.16, dark)
  const middle = pick(choose, [dye.madder, dye.turmericDeep, dye.cottonDeep] as const)
  bar(0.56, 0.05, dye.cottonDeep); bar(0.61, 0.15, middle); bar(0.76, 0.05, dye.cottonDeep)
  bar(0.81, 0.07, dark); bar(0.88, 0.12, gold)
  // a line of small floats in the dark band
  ctx.fillStyle = dye.turmericLight
  for (let x = wide * 0.25; x < run; x += wide * 0.5) ctx.fillRect(x, deep * 0.455, wide * 0.24, deep * 0.05)
  ctx.restore()

  weave(loom, { thread: 1.7, depth: 0.26, slubs: 1.5 })
}
