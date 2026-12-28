// Where everything on the junction lies, wide and tall, and how the wagon gets from one place to another.
import type { ModelId } from '../data/models'
import { clamp, glide, lerp } from '../play/time'
import { route, type P, type Route, type Seg } from './models-cloth'

/** The places the one spoken answer calls at, in order. Prism is called at twice. */
export type Stop = 'a' | 'p1' | 'b' | 'y' | 's' | 'p2' | 'v'
export const ARRIVE: Record<Stop, number> = { a: 1.2, p1: 3.8, b: 5.7, y: 7.4, s: 9.4, p2: 11.5, v: 13 }
const KEYS: [number, Stop][] = [[0, 'a'], [3, 'a'], [3.8, 'p1'], [4.8, 'p1'], [5.7, 'b'], [6.8, 'b'], [7.4, 'y'], [8.7, 'y'], [9.4, 's'], [10.7, 's'], [11.5, 'p2'], [12.3, 'p2'], [13, 'v']]
export const LIT: Record<ModelId, number> = { '105b': 1.2, prism: 3.8, bulbul: 5.7, saaras: 9.4, translate: 13.2, mayura: 13.5, vision: 13.8, dictate: 14.1, studio: 14.3, agents: 14.5, cowork: 14.7 }
/** Houses that stand beside the line rather than on it. */
export type SideId = 'translate' | 'mayura' | 'vision' | 'dictate' | 'studio' | 'agents' | 'cowork'
const SIDES = ['translate', 'mayura', 'vision', 'dictate', 'studio', 'agents', 'cowork']

export interface Geo {
  main: Route; stops: Record<Stop, number>
  sides: Record<SideId, { path: Route; from: number }>
}
export interface Loc { s: number; side: SideId | null; p: number }

export function storyLoc(g: Geo, t: number): Loc {
  let i = 0
  while (i < KEYS.length - 1 && t >= KEYS[i + 1][0]) i++
  const [t0, a] = KEYS[i], [t1, b] = KEYS[i + 1] ?? KEYS[i]
  return { s: a === b || t1 === t0 ? g.stops[a] : lerp(g.stops[a], g.stops[b], glide((t - t0) / (t1 - t0))), side: null, p: 0 }
}
export function stationLoc(g: Geo, id: ModelId, from: Loc): Loc {
  if (SIDES.includes(id)) return { s: g.sides[id as SideId].from, side: id as SideId, p: 1 }
  const stop: Stop = id === '105b' ? 'a' : id === 'bulbul' ? 'b' : id === 'saaras' ? 's' : Math.abs(from.s - g.stops.p1) < Math.abs(from.s - g.stops.p2) ? 'p1' : 'p2'
  return { s: g.stops[stop], side: null, p: 0 }
}
/** Along the line, never across country: back down a branch, along the main line, out along the next branch. */
export function move(g: Geo, A: Loc, B: Loc, u: number): Loc {
  if (u >= 1) return B
  if (A.side && A.side === B.side) return { ...B, p: lerp(A.p, B.p, glide(u)) }
  const out = A.side ? g.sides[A.side].path.total * A.p : 0, run = Math.abs(B.s - A.s), inn = B.side ? g.sides[B.side].path.total * B.p : 0
  let d = glide(clamp(u)) * (out + run + inn)
  if (d < out) return { s: A.s, side: A.side, p: A.p * (1 - d / out) }
  d -= out
  if (d < run) return { s: A.s + Math.sign(B.s - A.s) * d, side: null, p: 0 }
  d -= run
  return { s: B.s, side: B.side, p: inn ? (B.p * d) / inn : 0 }
}
export const where = (g: Geo, l: Loc) => (l.side ? g.sides[l.side].path.at(l.p * g.sides[l.side].path.total) : g.main.at(l.s))

/* ---- wide: a loop with a passing siding through Prism, above and below. 80 by H. ---- */
export function wideGeo(H: number) {
  const e = H - 32
  const yT = 7.25 + e * 0.1, yB = 24.6 + e * 0.9, p1 = 12 + e * 0.28, p2 = 21.65 + e * 0.72, xL = 13.2, xR = 67, mid = (yT + yB) / 2
  const down = (x: number, y0: number, y1: number, dir: 1 | -1): Seg => [[x + 2.5 * dir, y0], [x + 2.5 * dir, y1], [x + 5 * dir, y1]]
  const main = route([19, yT], [
    [[32, yT]], down(32, yT, p1, 1), [[40, p1]], [[43, p1]], down(43, p1, yT, 1), [[61, yT]], [[62.5, yT]],
    [[65.2, yT], [xR, yT + 1.8], [xR, yT + 4.5]], [[xR, mid]], [[xR, yB - 4.5]], [[xR, yB - 1.8], [65.2, yB], [62.5, yB]], [[61, yB]], [[48, yB]],
    down(48, yB, p2, -1), [[40, p2]], [[37, p2]], down(37, p2, yB, -1), [[20.5, yB]],
  ])
  const stops = { a: main.near([19, yT]), p1: main.near([40, p1]), b: main.near([60.5, yT]), y: main.near([xR, mid]), s: main.near([60.5, yB]), p2: main.near([40, p2]), v: main.total }
  const sides: Geo['sides'] = {
    translate: { from: 0, path: route([19, yT], [[[17.7, yT]], [[15, yT], [xL, yT + 1.8], [xL, yT + 4.5]], [[xL, mid]]]) },
    mayura: { from: main.near([32, yT]), path: route([32, yT], [[[40, yT]]]) },
    vision: { from: main.near([32, yB]), path: route([32, yB], [[[40, yB]]]) },
    dictate: { from: main.near([28, yT]), path: route([28, yT], [[[28.1, yT]]]) }, studio: { from: main.near([52, yT]), path: route([52, yT], [[[52.1, yT]]]) },
    agents: { from: main.near([28, yB]), path: route([28, yB], [[[28.1, yB]]]) }, cowork: { from: main.near([52, yB]), path: route([52, yB], [[[52.1, yB]]]) },
  }
  const loop = `M${xL + 4.5} ${yT}H${xR - 4.5}C${xR - 1.8} ${yT} ${xR} ${yT + 1.8} ${xR} ${yT + 4.5}V${yB - 4.5}C${xR} ${yB - 1.8} ${xR - 1.8} ${yB} ${xR - 4.5} ${yB}H${xL + 4.5}C${xL + 1.8} ${yB} ${xL} ${yB - 1.8} ${xL} ${yB - 4.5}V${yT + 4.5}C${xL} ${yT + 1.8} ${xL + 1.8} ${yT} ${xL + 4.5} ${yT}Z`
  const stubs = { translate: `M10.4 ${mid}H${xL}`, mayura: `M40 5.2V${yT}`, vision: `M40 ${yB}V${yB + 2.4}`, you: `M${xR} ${mid}H71.4` }
  const knots: P[] = [[32, yT], [48, yT], [32, yB], [48, yB], [40, yT], [40, yB], [xL, mid], [xR, mid]]
  return { geo: { main, stops, sides } as Geo, loop, stubs, knots, yT, yB, p1, p2, mid, xL, xR }
}

/* ---- tall: the boxes down the two sides and the middle, an X through Prism. 22 by H. ---- */
export function tallGeo(H: number) {
  const x = [3.35, 11, 18.65], r1 = 2.35, r3 = H - 2.35, r2 = (r1 + r3) / 2
  const A: P = [x[0], r1], B: P = [x[2], r1], C: P = [x[1], r2], R: P = [x[2], r2], S: P = [x[2], r3], V: P = [x[0], r3]
  const main = route(A, [[C], [B], [R], [S], [C], [V]])
  const part = (a: P, b: P, u: number): P => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]
  const stops = { a: main.near(part(A, C, 0.36)), p1: main.near(part(A, C, 0.66)), b: main.near(part(C, B, 0.62)), y: main.near([x[2], r2 - 2.9]), s: main.near([x[2], r3 - 2.9]), p2: main.near(part(S, C, 0.64)), v: main.near(part(C, V, 0.64)) }
  const sides: Geo['sides'] = {
    translate: { from: 0, path: route(A, [[[x[0], r2 - 2.9]]]) },
    mayura: { from: 0, path: route(A, [[[x[1] - 4.1, r1]]]) },
    vision: { from: main.total, path: route(V, [[[x[1] - 4.1, r3]]]) },
    ...(Object.fromEntries((['dictate', 'studio', 'agents', 'cowork'] as const).map((id, i) => [id, { from: main.total, path: route(V, [[[x[0], r3 + 3]], [[[2, 7.6, 14.2, 19.6][i], r3 + 3]]]) }])) as Record<'dictate' | 'studio' | 'agents' | 'cowork', { from: number; path: Route }>),
  }
  const loop = `M${x[0]} ${r1}H${x[2]}V${r3}H${x[0]}Z`, cross = `M${A}L${S}M${B}L${V}`
  return { geo: { main, stops, sides } as Geo, loop, cross, x, r1, r2, r3 }
}
