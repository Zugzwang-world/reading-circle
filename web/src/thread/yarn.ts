// The geometry of a piece of yarn: points along a path, how far it sags, and the slanted lines of its twist.
export type Point = { x: number; y: number; nx: number; ny: number } // a place on the path and the direction across it

type Place = { x: number; y: number }

// Follows a path by hand, in short straight steps. The browser can do this too, but asking it for hundreds
// of points on a long thread takes over a tenth of a second. Rarer commands (arcs, small letters) go to the browser.
function follow(d: string): Place[] | null {
  if (/[^MLHVCQZe\d\s,.+-]/.test(d) || d.lastIndexOf('M') > d.indexOf('M')) return null
  const out: Place[] = []
  let x = 0, y = 0
  const to = (nx: number, ny: number) => { x = nx; y = ny; out.push({ x, y }) }
  const curve = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) => {
    const x0 = x, y0 = y
    const about = Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2)
    const steps = Math.min(160, Math.max(6, Math.ceil(about / 6)))
    for (let k = 1; k <= steps; k++) {
      const t = k / steps, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t
      to(a * x0 + b * x1 + c * x2 + e * x3, a * y0 + b * y1 + c * y2 + e * y3)
    }
  }
  for (const [, command, rest] of d.matchAll(/([MLHVCQZ])([^MLHVCQZ]*)/g)) {
    const n = (rest.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) ?? []).map(Number)
    if (command === 'M' || command === 'L') for (let i = 0; i + 1 < n.length; i += 2) to(n[i], n[i + 1])
    if (command === 'H') for (const v of n) to(v, y)
    if (command === 'V') for (const v of n) to(x, v)
    if (command === 'C') for (let i = 0; i + 5 < n.length; i += 6) curve(n[i], n[i + 1], n[i + 2], n[i + 3], n[i + 4], n[i + 5])
    if (command === 'Q') for (let i = 0; i + 3 < n.length; i += 4) {
      const x0 = x, y0 = y, [qx, qy, x3, y3] = n.slice(i, i + 4)
      curve(x0 + (qx - x0) * 2 / 3, y0 + (qy - y0) * 2 / 3, x3 + (qx - x3) * 2 / 3, y3 + (qy - y3) * 2 / 3, x3, y3)
    }
    if (command === 'Z' && out.length) to(out[0].x, out[0].y)
  }
  return out
}

function askBrowser(d: string): Place[] {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', d)
  const length = path.getTotalLength(), n = Math.min(160, Math.max(2, Math.round(length / 6)))
  return length ? Array.from({ length: n + 1 }, (_, i) => path.getPointAtLength((length * i) / n)) : []
}

// Evenly spaced points along a path. Very long threads are capped so they stay cheap to draw.
export function walk(d: string, step: number): { points: Point[]; length: number } {
  const line = follow(d) ?? askBrowser(d)
  const far = [0] // how far along the thread each corner is
  for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y))
  const length = far[far.length - 1]
  if (line.length < 2 || !length) return { points: [], length: 0 }
  const n = Math.max(2, Math.min(900, Math.round(length / step)))
  const places: Place[] = []
  for (let i = 0, k = 1; i <= n; i++) {
    const at = (length * i) / n
    while (k < far.length - 1 && far[k] < at) k++
    const t = (at - far[k - 1]) / (far[k] - far[k - 1] || 1), a = line[k - 1], b = line[k]
    places.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
  }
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
    const drift = Math.sin(t * Math.PI * 2 * waves) * held * Math.min(9, reach)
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
