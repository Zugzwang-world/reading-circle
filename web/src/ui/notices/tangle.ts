// The shape of a thread that moves: hanging in the corner, or tangled across the screen and pulled straight.
// Each shape comes back as the line itself and the slanted marks of its twist.
import { twist } from '../../thread/yarn'

type Place = { x: number; y: number }
export type Strand = { line: string; ply: string }
const mix = (a: number, b: number, t: number) => a + (b - a) * t

function strand(places: Place[], width: number): Strand {
  const last = places.length - 1
  const points = places.map((p, i) => {
    const [a, b] = [places[Math.max(0, i - 1)], places[Math.min(last, i + 1)]]
    const run = Math.hypot(b.x - a.x, b.y - a.y) || 1
    return { ...p, nx: -(b.y - a.y) / run, ny: (b.x - a.x) / run }
  })
  // One mark of the twist every few pixels, however tightly the thread is pulled.
  const length = places.reduce((sum, p, i) => sum + (i ? Math.hypot(p.x - places[i - 1].x, p.y - places[i - 1].y) : 0), 0)
  const every = Math.max(1, Math.round((width * 1.6) / (length / last)))
  return { line: points.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(''), ply: twist(points.filter((_, i) => i % every === 0), width, 1) }
}

/** A place along a thread tied at 0,0 whose middle trails behind its free end. */
export function along(end: Place, u: number): Place {
  const middle = { x: -end.x * 0.35, y: end.y * 0.55 }
  return { x: 2 * u * (1 - u) * middle.x + u * u * end.x, y: 2 * u * (1 - u) * middle.y + u * u * end.y - 4 * (1 - u) }
}
export const hanging = (end: Place, width: number) =>
  strand(Array.from({ length: 27 }, (_, i) => along(end, i / 26)), width)

/** Loose loops from the top of the screen to the free end. Always the same tangle for the same screen. */
function tangled(u: number, w: number, h: number, end: Place): Place {
  const loose = Math.pow(Math.sin(Math.PI * u), 0.5) // the two ends stay where they are held
  const turn = u * Math.PI * 2
  // A wandering middle, with loops of changing size thrown around it.
  const loop = Math.min(w, h * 0.7) * (0.17 + 0.09 * Math.sin(turn * 1.4 + 1.1))
  return {
    x: mix(w * 0.5, end.x, u) + loose * (w * 0.2 * Math.sin(turn * 1.15 + 0.4) + loop * Math.cos(turn * 3.6)),
    y: mix(-20, end.y, u) + loose * loop * 0.82 * Math.sin(turn * 3.6 + 0.5),
  }
}

/** taut: 0 slack, 1 straight. pluck: how far the straight thread is still ringing, in pixels.
 *  loose: where the weight of the tangle has got to; it comes along behind the end that is held. */
export function pulled(o: { w: number; h: number; top: Place; end: Place; loose: Place; taut: number; pluck: number; width: number }): Strand {
  const places = Array.from({ length: 261 }, (_, i) => {
    const u = i / 260
    const slack = tangled(u, o.w, o.h, o.loose)
    const led = u ** 5
    return {
      x: mix(slack.x + (o.end.x - o.loose.x) * led, mix(o.top.x, o.end.x, u), o.taut) + o.pluck * Math.sin(Math.PI * u * 2),
      y: mix(slack.y + (o.end.y - o.loose.y) * led, mix(o.top.y, o.end.y, u), o.taut),
    }
  })
  return strand(places, o.width)
}
