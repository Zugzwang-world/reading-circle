// The geometry of a piece of yarn: points along a path, how far it sags, and the slanted lines of its twist.
export type Point = { x: number; y: number; nx: number; ny: number } // a place on the path and the direction across it

const pathOf = (d: string) => {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', d)
  return path
}

// Evenly spaced points along a path. Long paths are capped so a margin thread stays cheap.
export function walk(d: string, step: number): { points: Point[]; length: number } {
  const path = pathOf(d)
  const length = path.getTotalLength()
  if (!length) return { points: [], length: 0 }
  const n = Math.max(2, Math.min(700, Math.round(length / step)))
  const places = Array.from({ length: n + 1 }, (_, i) => path.getPointAtLength((length * i) / n))
  const points = places.map((p, i) => {
    const a = places[Math.max(0, i - 1)], b = places[Math.min(n, i + 1)]
    const run = Math.hypot(b.x - a.x, b.y - a.y) || 1
    return { x: p.x, y: p.y, nx: -(b.y - a.y) / run, ny: (b.x - a.x) / run }
  })
  return { points, length }
}

// A loose thread hangs down where it runs across, and wanders sideways where it runs down.
export function loosen(points: Point[], length: number, slack: number): Point[] {
  if (slack < 0.004) return points
  const reach = Math.min(26, length * 0.09) * slack
  const waves = Math.max(1, Math.round(length / 150))
  return points.map((p, i) => {
    const t = i / (points.length - 1)
    const held = Math.sin(Math.PI * t) // the ends stay put
    const drift = Math.sin(t * Math.PI * 2 * waves) * held * reach * 0.6
    const hang = held * reach * Math.abs(p.ny) * 1.4
    return { ...p, x: p.x + p.nx * drift, y: p.y + p.ny * drift + hang }
  })
}

const f = (n: number) => n.toFixed(2)
export const lineThrough = (points: Point[]) => points.map((p, i) => `${i ? 'L' : 'M'}${f(p.x)} ${f(p.y)}`).join('')

// Each ply shows as a short slanted line across the yarn.
export function twist(points: Point[], width: number, upTo: number): string {
  const half = width * 0.34
  let d = ''
  for (let i = 0; i < points.length - 1; i++) {
    if ((i + 1) / (points.length - 1) > upTo + 0.001) break
    const a = points[i], b = points[i + 1]
    d += `M${f(a.x + a.nx * half)} ${f(a.y + a.ny * half)}L${f(b.x - b.nx * half)} ${f(b.y - b.ny * half)}`
  }
  return d
}
