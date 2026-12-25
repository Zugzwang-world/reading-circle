// Novels. Ajrakh from Kutch and Sindh: stars and circles, block printed with a white resist line, madder and indigo.
// Each block is pressed by hand, so neighbours never sit in perfect line.
import { between, mix, pick, thin, type Loom } from './loom'
import { weave } from './weave'

export function ajrakh(loom: Loom) {
  const { ctx, w, h, s, choose, rand, dye } = loom
  const night = mix(dye.indigo900, dye.indigo700, 0.35)
  const red = mix(dye.madder, dye.madderDeep, between(choose, 0.35, 0.6))
  const ochre = mix(dye.turmericDeep, dye.turmeric, 0.45)
  const gilded = pick(choose, ['heart', 'corner', 'star'] as const) // where the third dye goes
  const redGround = choose() < 0.62
  const ground = redGround ? red : night, other = redGround ? night : red
  const white = mix(dye.cottonDeep, dye.turmeric, 0.07)
  const points = pick(choose, [8, 8, 12, 6])
  const inner = between(choose, 0.5, 0.68)
  const beads = pick(choose, [12, 16, 20])
  const corner = pick(choose, ['flower', 'diamond', 'cross'] as const)
  const line = Math.max(0.6, 1.25 * s)

  const star = (r: number, many: number, waist: number, turn = 0) => {
    ctx.beginPath()
    for (let i = 0; i < many * 2; i++) {
      const a = turn + (Math.PI * i) / many, d = i % 2 ? r * waist : r
      ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d)
    }
    ctx.closePath()
  }
  const ring = (r: number) => { ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2) }
  const dots = (r: number, many: number, size: number, turn = 0) => {
    ctx.beginPath()
    for (let i = 0; i < many; i++) {
      const a = turn + (Math.PI * 2 * i) / many, x = Math.cos(a) * r, y = Math.sin(a) * r
      ctx.moveTo(x + size, y)
      ctx.arc(x, y, size, 0, Math.PI * 2)
    }
    ctx.fill()
  }

  ctx.fillStyle = ground
  ctx.fillRect(0, 0, w, h)
  const band = Math.min(h * 0.16, between(choose, 20, 30) * s)
  // Whole tiles across, so the print meets both edges the way a printer would plan it.
  const wide = w / Math.max(1, Math.round(w / (between(choose, 50, 72) * s)))
  const tall = (h - band * 2) / Math.max(1, Math.round((h - band * 2) / wide))
  const r = Math.min(wide, tall) / 2

  ctx.save()
  ctx.beginPath(); ctx.rect(0, band, w, h - band * 2); ctx.clip()
  for (let j = 0; j * tall < h; j++) {
    for (let i = 0; i * wide < w + 1; i++) {
      const off = () => (rand() - 0.5) * 1.3 * s
      ctx.save()
      ctx.translate((i + 0.5) * wide + off(), band + (j + 0.5) * tall + off())
      ctx.rotate((rand() - 0.5) * 0.018)
      ctx.lineWidth = line
      ctx.strokeStyle = white
      ctx.fillStyle = mix(other, dye.indigo950, rand() * 0.18); ring(r * 0.9); ctx.fill(); ctx.stroke()
      ctx.fillStyle = white; dots(r * 0.77, beads, r * 0.045)
      ctx.fillStyle = mix(ground, dye.madderDeep, rand() * 0.2); star(r * 0.66, points, inner, Math.PI / points / 2); ctx.fill(); ctx.stroke()
      ctx.fillStyle = gilded === 'star' ? ochre : other; star(r * 0.36, points, 0.55); ctx.fill()
      ctx.lineWidth = line * 0.7; ctx.stroke()
      ctx.fillStyle = gilded === 'heart' ? ochre : gilded === 'star' ? night : white; ring(r * (gilded === 'heart' ? 0.13 : 0.09)); ctx.fill()
      ctx.restore()

      // the small motif where four circles meet
      ctx.save()
      ctx.translate(i * wide + off(), band + j * tall + off())
      ctx.fillStyle = gilded === 'corner' ? ochre : other; ctx.strokeStyle = white; ctx.lineWidth = line * 0.85
      if (corner === 'flower') {
        for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.ellipse(0, r * 0.19, r * 0.065, r * 0.14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.rotate(Math.PI / 4) }
      } else if (corner === 'diamond') { star(r * 0.36, 4, 0.5); ctx.fill(); ctx.stroke() }
      else { star(r * 0.36, 4, 0.28, Math.PI / 4); ctx.fill(); ctx.stroke(); ring(r * 0.14); ctx.fill(); ctx.stroke() }
      ctx.fillStyle = white; ring(r * 0.055); ctx.fill()
      ctx.restore()
    }
  }
  ctx.restore()

  // Two printed borders: a row of arches between white lines.
  for (const at of [0, h - band]) {
    ctx.save()
    ctx.translate(0, at)
    if (at) { ctx.translate(0, band); ctx.scale(1, -1) }
    ctx.fillStyle = mix(night, dye.indigo950, 0.55); ctx.fillRect(0, 0, w, band)
    ctx.fillStyle = red; ctx.fillRect(0, band * 0.8, w, band * 0.2)
    const each = w / Math.max(3, Math.round(w / (band * 0.62)))
    ctx.strokeStyle = white; ctx.lineWidth = line * 0.9
    for (let x = each / 2; x < w; x += each) {
      ctx.fillStyle = gilded === 'heart' ? red : ochre
      ctx.beginPath(); ctx.ellipse(x, band * 0.66, each * 0.36, band * 0.36, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke()
      ctx.fillStyle = white
      ctx.beginPath(); ctx.arc(x, band * 0.52, band * 0.05, 0, 7); ctx.arc(x + each / 2, band * 0.32, band * 0.045, 0, 7); ctx.fill()
    }
    for (const y of [0.13, 0.76, 0.98]) { ctx.fillStyle = white; ctx.fillRect(0, band * y, w, line * 0.8) }
    ctx.restore()
  }
  // Where the dye took unevenly.
  for (let i = 0; i < 10; i++) {
    const x = rand() * w, y = rand() * h, size = between(rand, 0.2, 0.5) * Math.max(w, h)
    const blot = ctx.createRadialGradient(x, y, 0, x, y, size)
    blot.addColorStop(0, thin(rand() < 0.5 ? dye.indigo950 : dye.cotton, 0.07)); blot.addColorStop(1, thin(dye.indigo950, 0))
    ctx.fillStyle = blot; ctx.fillRect(0, 0, w, h)
  }
  weave(loom, { thread: 1, depth: 0.15, slubs: 0.35 })
}
