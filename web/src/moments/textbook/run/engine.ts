// The works behind a running picture, with no drawing in it.
// Pieces travel along streams, a shut gate holds them back, and a job is done only when everything it needs has arrived.
// So when the reader takes one thing away the leaf runs on what it still holds, slows down, and stops by itself.
import type { Point } from '../route'

export type Thing = 'light' | 'water' | 'carbon' | 'oxygen' | 'sugar' | 'full' | 'empty'
export type Stream = {
  id: string
  thing: Thing
  path: Point[]
  takes: number // seconds from one end to the other
  every?: number // seconds between pieces; a stream without it starts only when a job sends something
  control?: string // the reader's control that can stop it
  gate?: number // how far along it is stopped, 0 to 1. Without a gate nothing sets off while the control is off
  fills?: string // the store it arrives in
  works?: 'start' | 'end' // this end is wherever the work is being done
  from?: 'sun'
  turns?: { at: number; into: Thing } // an empty carrier is filled on the way
  warms?: boolean // where it arrives, something lights up
}
export type Job = {
  uses: string[] // one from each of these stores
  every: number // seconds, when the stores are full
  sends: string[] // streams that set off when it is done
  makes?: boolean // this is the job that makes sugar
  when?: (on: Record<string, boolean>) => boolean
}
export type Works = { streams: Stream[]; jobs: Job[]; room: Record<string, number>; start: Record<string, number>; places: Point[] }

export type Piece = { stream: Stream; way: Way; t: number; seed: number }
export type World = {
  time: number
  pieces: Piece[]
  store: Record<string, number>
  due: Record<string, number>
  made: number // pieces of sugar so far
  lastMade: number
  landedAt?: number // when a piece of sugar last reached its thread
  turned: number // how far the wheel has turned, in degrees
  place: number
  glows: { at: Point; since: number }[]
}

// Whatever is switched off at the start has never come in, so its store is empty.
export function newWorld(works: Works, on: Record<string, boolean>): World {
  const store = { ...works.start }
  for (const s of works.streams) if (s.control && s.fills && !on[s.control]) store[s.fills] = 0
  return { time: 0, pieces: [], store, due: {}, made: 0, lastMade: -9, turned: 0, place: 0, glows: [] }
}

// ---- ways: a smooth line through a few points, walked at an even speed ----
export type Way = { points: Point[]; far: number[] }
const STEPS = 10
export function wayThrough(p: Point[]): Way {
  const points: Point[] = [p[0]], far = [0]
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] ?? p[i], b = p[i], c = p[i + 1], d = p[i + 2] ?? c
    for (let k = 1; k <= STEPS; k++) {
      const t = k / STEPS
      const mix = (w: number, x: number, y: number, z: number) => 0.5 * (2 * x + (y - w) * t + (2 * w - 5 * x + 4 * y - z) * t * t + (3 * x - w - 3 * y + z) * t ** 3)
      const next = { x: mix(a.x, b.x, c.x, d.x), y: mix(a.y, b.y, c.y, d.y) }, last = points[points.length - 1]
      far.push(far[far.length - 1] + Math.hypot(next.x - last.x, next.y - last.y))
      points.push(next)
    }
  }
  return { points, far }
}
export function along(way: Way, t: number): Point & { angle: number } {
  const want = Math.min(1, Math.max(0, t)) * way.far[way.far.length - 1]
  let i = 1
  while (i < way.far.length - 1 && way.far[i] < want) i++
  const a = way.points[i - 1], b = way.points[i], part = (want - way.far[i - 1]) / (way.far[i] - way.far[i - 1] || 1)
  return { x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part, angle: Math.atan2(b.y - a.y, b.x - a.x) }
}

// ---- one step in time ----
const QUEUE = 4 // pieces that wait at a shut gate
export const REST = 2.6 // seconds without new sugar before we call it stopped
export const GLOW = 1.2 // seconds a place stays lit
export const isWorking = (w: World) => w.time - w.lastMade < REST

export function step(w: World, works: Works, on: Record<string, boolean>, sun: Point, dt: number) {
  w.time += dt
  const send = (s: Stream, place: Point) => {
    const far = Math.hypot(place.x - sun.x, place.y - sun.y) || 1, edge = 30 / far // light sets out from the sun's edge
    const from = s.from === 'sun' ? [{ x: sun.x + (place.x - sun.x) * edge, y: sun.y + (place.y - sun.y) * edge }] : s.works === 'start' ? [place] : []
    w.pieces.push({ stream: s, way: wayThrough([...from, ...s.path, ...(s.works === 'end' ? [place] : [])]), t: 0, seed: Math.random() })
  }
  for (const s of works.streams) {
    if (!s.every) continue
    w.due[s.id] = (w.due[s.id] ?? s.every * 0.3) - dt
    if (w.due[s.id] > 0) continue
    const shut = !!s.control && !on[s.control]
    const waiting = shut && s.gate ? w.pieces.filter((p) => p.stream === s && p.t < s.gate!).length : 0
    const full = s.fills !== undefined && s.fills !== 'light' && w.store[s.fills] >= works.room[s.fills]
    if (full || (shut && (!s.gate || waiting >= QUEUE))) { w.due[s.id] = 0.2; continue }
    send(s, works.places[Math.floor(Math.random() * works.places.length)])
    w.due[s.id] = s.every
  }

  // Everything moves on. At a shut gate the first one stops, and the others stop behind it.
  const queued: Record<string, number> = {}
  w.pieces.sort((a, b) => b.t - a.t)
  w.pieces = w.pieces.filter((p) => {
    const { gate, control, fills, takes, id } = p.stream
    let furthest = 2
    if (gate && control && !on[control] && p.t <= gate) {
      queued[id] = (queued[id] ?? 0) + 1
      furthest = gate - (queued[id] - 1) * 0.045
    }
    p.t = Math.max(p.t, Math.min(furthest, p.t + dt / takes))
    if (p.t < 1) return true
    if (id === 'sugar') w.landedAt = w.time
    if (p.stream.warms) w.glows.push({ at: along(p.way, 1), since: w.time })
    if (fills) w.store[fills] = Math.min(works.room[fills], (w.store[fills] ?? 0) + 1)
    return false
  })

  works.jobs.forEach((job, i) => {
    const key = `job${i}`
    w.due[key] = (w.due[key] ?? job.every) - dt
    if (w.due[key] > 0 || (job.when && !job.when(on)) || job.uses.some((u) => !(w.store[u] >= 1))) return
    job.uses.forEach((u) => { w.store[u] -= 1 })
    // With less in the stores there is longer to wait for the next one.
    const short = Math.max(...job.uses.map((u) => (works.room[u] > 1 ? 1 - w.store[u] / works.room[u] : 0)))
    w.due[key] = job.every * (0.8 + short)
    const place = works.places[w.place++ % works.places.length]
    if (job.uses.includes('light')) w.glows.push({ at: place, since: w.time }) // the place that caught the light
    job.sends.forEach((id) => { const s = works.streams.find((x) => x.id === id); if (s) send(s, place) })
    if (job.makes) { w.made += 1; w.lastMade = w.time }
  })
  w.glows = w.glows.filter((g) => w.time - g.since < GLOW)
  if (isWorking(w)) w.turned += dt * 70 * Math.min(1, (REST - (w.time - w.lastMade)) / 1.4)
}
