// The narrow pattern along the top and bottom of a band. Their words pick one of five.
import { mix } from '../../cloth/loom'
import { TRIM, type Strip } from '../strip'

export function trims(strip: Strip) {
  const { ctx, w, h, band, dye, spark, ground, shape } = strip
  const deep = mix(ground, dye.indigo950, 0.42), each = 9, first = (w / 2) % each - each
  for (const flip of [false, true]) {
    ctx.save()
    if (flip) { ctx.translate(0, h); ctx.scale(1, -1) }
    ctx.fillStyle = deep; ctx.fillRect(0, 0, w, TRIM * 0.78)
    ctx.fillStyle = spark; ctx.fillRect(0, 0, w, 0.9); ctx.fillRect(0, TRIM * 0.78 - 0.5, w, 0.9)
    for (let x = first; x < w + each; x += each) {
      ctx.fillStyle = shape === deep ? spark : shape
      if (band.trim === 0) for (let k = 0; k < 4; k++) ctx.fillRect(x + k * 1.1, 1.6 + k * 1.15, each - 0.6 - k * 2.2, 1.2) // temple teeth
      if (band.trim === 1) { ctx.beginPath(); ctx.ellipse(x + each / 2, TRIM * 0.4, 2.5, 1.7, 0, 0, 7); ctx.fill() } // beads
      if (band.trim === 2) { ctx.beginPath(); ctx.moveTo(x, 5.6); ctx.lineTo(x + each * 0.45, 1.8); ctx.lineTo(x + each * 0.8, 1.8); ctx.lineTo(x + each * 0.35, 5.6); ctx.fill() } // a cord
      if (band.trim === 3) { ctx.fillRect(x, 1.7, each / 2, 2); ctx.fillRect(x + each / 2, 3.7, each / 2, 2) } // checks
      if (band.trim === 4) { ctx.beginPath(); ctx.moveTo(x + each / 2, 1.3); ctx.lineTo(x + each * 0.85, 3.7); ctx.lineTo(x + each / 2, 6); ctx.lineTo(x + each * 0.15, 3.7); ctx.fill(); ctx.fillStyle = spark; ctx.fillRect(x - 0.7, 3, 1.4, 1.4) } // diamonds
    }
    ctx.restore()
  }
}
