// A closed railway line as one path, clockwise from a point on its top side, with a way to ask where any part of it is.
export interface Loop { d: string; at: (u: number) => { x: number; y: number }; top: (x: number) => number; bottom: (x: number) => number }
export function loop(x0: number, y0: number, x1: number, y1: number, r: number, from: number): Loop {
  const q = (r * Math.PI) / 2
  const line = (ax: number, ay: number, bx: number, by: number) => ({ len: Math.hypot(bx - ax, by - ay), at: (k: number) => ({ x: ax + (bx - ax) * k, y: ay + (by - ay) * k }) })
  const bend = (cx: number, cy: number, a: number) => ({ len: q, at: (k: number) => ({ x: cx + r * Math.cos(a + (k * Math.PI) / 2), y: cy + r * Math.sin(a + (k * Math.PI) / 2) }) })
  const parts = [
    line(from, y0, x1 - r, y0), bend(x1 - r, y0 + r, -Math.PI / 2), line(x1, y0 + r, x1, y1 - r), bend(x1 - r, y1 - r, 0),
    line(x1 - r, y1, x0 + r, y1), bend(x0 + r, y1 - r, Math.PI / 2), line(x0, y1 - r, x0, y0 + r), bend(x0 + r, y0 + r, Math.PI), line(x0 + r, y0, from, y0),
  ]
  const total = parts.reduce((s, p) => s + p.len, 0)
  return {
    d: `M${from} ${y0}H${x1 - r}A${r} ${r} 0 0 1 ${x1} ${y0 + r}V${y1 - r}A${r} ${r} 0 0 1 ${x1 - r} ${y1}H${x0 + r}A${r} ${r} 0 0 1 ${x0} ${y1 - r}V${y0 + r}A${r} ${r} 0 0 1 ${x0 + r} ${y0}Z`,
    at(u) {
      let left = (((u % 1) + 1) % 1) * total
      for (const p of parts) { if (left <= p.len) return p.at(p.len ? left / p.len : 0); left -= p.len }
      return parts[0].at(0)
    },
    top: (x) => (x - from) / total,
    bottom: (x) => (parts[0].len + q + parts[2].len + q + (x1 - r - x)) / total,
  }
}
