// The second strand: once Ravi says yes, a thread in his own dye winds itself round the turmeric one, all the way to
// Meera's window, as the two strands do in the app while the copy of his voice is made.
type P = { x: number; y: number }
/** Points along a path of curves and straight pieces, about one every `every` rem. Each piece is 2 (a line) or 4 points (a curve). */
export function along(pieces: P[][], every = 0.5): P[] {
  const out: P[] = []
  for (const p of pieces) {
    const n = Math.max(2, Math.ceil(p.slice(1).reduce((s, q, i) => s + Math.hypot(q.x - p[i].x, q.y - p[i].y), 0) / every))
    for (let i = out.length ? 1 : 0; i <= n; i++) {
      const t = i / n, u = 1 - t
      out.push(p.length === 2
        ? { x: p[0].x * u + p[1].x * t, y: p[0].y * u + p[1].y * t }
        : { x: u ** 3 * p[0].x + 3 * u * u * t * p[1].x + 3 * u * t * t * p[2].x + t ** 3 * p[3].x, y: u ** 3 * p[0].y + 3 * u * u * t * p[1].y + 3 * u * t * t * p[2].y + t ** 3 * p[3].y })
    }
  }
  return out
}
/** The strand as far as `done` (0 to 1): all of it, and the parts that pass in front. `turn` winds it, `loud` widens it. */
export function strand(line: P[], done: number, turn: number, wide: number, loud: (at: number) => number) {
  const last = Math.floor(done * (line.length - 1)); let all = '', front = '', was = false, far = 0
  for (let i = 0; i <= last; i++) {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], len = Math.hypot(b.x - a.x, b.y - a.y) || 1
    if (i) far += Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y)
    const held = Math.min(1, far / 2.5, 0.15 + (last - i) / 5), swing = far * 1.35 - turn, off = Math.sin(swing) * wide * held * (1 + loud(i / line.length))
    const at = `${(line[i].x - ((b.y - a.y) / len) * off).toFixed(2)} ${(line[i].y + ((b.x - a.x) / len) * off).toFixed(2)}`
    all += `${i ? 'L' : 'M'}${at}`
    const over = Math.cos(swing) > 0; if (over) front += `${was ? 'L' : 'M'}${at}`; was = over
  }
  return { all, front }
}
