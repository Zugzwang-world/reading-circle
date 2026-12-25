// Novels. Ajrakh: each shape is block printed inside a circle, with a white line where the dye was kept out.
import { mix } from '../../cloth/loom'
import { figures } from '../figures'
import { between2, places, type Strip } from '../strip'

export function ajrakh(strip: Strip) {
  const { ctx, h, dye, rand, ground, shape, spark } = strip
  const pale = ground === dye.cotton || parseInt(ground.slice(1, 3), 16) > 200 && parseInt(ground.slice(5, 7), 16) > 150
  const white = mix(dye.cotton, dye.turmeric, 0.07), night = mix(dye.indigo950, dye.indigo900, 0.5)
  const at = places(strip, 0.98)
  for (const { x, y, size, name, flip } of at) {
    const r = size / 2
    ctx.save()
    ctx.translate(x + (rand() - 0.5) * 1.1, y + (rand() - 0.5) * 0.9) // each block is pressed by hand
    ctx.rotate((rand() - 0.5) * 0.02)
    ctx.lineWidth = 1.3; ctx.strokeStyle = white
    ctx.fillStyle = mix(shape, dye.indigo950, rand() * 0.14)
    ctx.beginPath(); ctx.arc(0, 0, r * 0.98, 0, 7); ctx.fill(); ctx.stroke()
    ctx.fillStyle = white
    const beads = 22
    for (let k = 0; k < beads; k++) { const a = (Math.PI * 2 * k) / beads; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.87, Math.sin(a) * r * 0.87, r * 0.04, 0, 7); ctx.fill() }
    ctx.fillStyle = pale ? night : ground === shape ? night : mix(ground, night, 0.25)
    ctx.beginPath(); ctx.arc(0, 0, r * 0.76, 0, 7); ctx.fill(); ctx.lineWidth = 0.9; ctx.stroke()
    const k = (r * 1.08) / 100
    ctx.scale(flip ? -k : k, k); ctx.translate(-50, -50)
    ctx.fillStyle = spark; ctx.strokeStyle = white; ctx.lineWidth = 1.1 / k; ctx.lineJoin = 'round'
    const body = new Path2D(figures[name].body)
    ctx.fill(body); ctx.stroke(body)
    ctx.strokeStyle = spark === dye.indigo900 ? white : night; ctx.lineWidth = 1 / k // the details must show on a dark shape too
    ctx.stroke(new Path2D(figures[name].lines))
    ctx.restore()
  }
  // Half stars above and below, where the circles leave room.
  for (const { x, y, size } of between2(at)) for (const side of [-1, 1]) {
    const cy = y + side * Math.min(h * 0.32, size * 0.5 + h * 0.2), r = Math.min(9, h * 0.12)
    ctx.beginPath()
    for (let i = 0; i < 16; i++) { const a = (Math.PI * i) / 8, d = i % 2 ? r * 0.5 : r; ctx.lineTo(x + Math.cos(a) * d, cy + Math.sin(a) * d) }
    ctx.closePath(); ctx.fillStyle = pale ? shape : spark; ctx.strokeStyle = pale ? night : white; ctx.lineWidth = 0.9; ctx.fill(); ctx.stroke()
  }
}
