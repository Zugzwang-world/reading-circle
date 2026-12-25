// A real length of thread on its way from one screen to the next. Every point is pulled to its new place, and is
// also tied to its two neighbours, so a pull on one part is felt along the rest. No page and no drawing in here.
export type Spot = { x: number; y: number }

const COUNT = 72 // points along the rope
const TICK = 1 / 240 // the springs are worked out this often, however slow the screen is
const HOLD = 13000, RUB = 70 // how closely neighbours hold together, and how much they rub

// The same number of points at even distances along any line.
export function spread(line: Spot[], count = COUNT): Spot[] {
  const far = [0]
  for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y))
  const length = far[far.length - 1]
  let k = 1
  return Array.from({ length: count }, (_, i) => {
    const at = (length * i) / (count - 1)
    while (k < line.length - 1 && far[k] < at) k++
    const a = line[k - 1], b = line[k] ?? a
    const t = Math.min(1, (at - far[k - 1]) / (far[k] - far[k - 1] || 1))
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
  })
}

const apart = (a: Spot[], b: Spot[]) => a.reduce((sum, p, i) => sum + (p.x - b[i].x) ** 2 + (p.y - b[i].y) ** 2, 0)

export class Rope {
  at: Spot[]
  private speed: Spot[]
  private home: Spot[] // the slack curve it falls into between two places
  private turned: boolean | undefined // whether its first point goes to the last point of its new place
  private left = 0

  constructor(line: Spot[]) {
    this.at = spread(line)
    this.home = this.at
    this.speed = this.at.map(() => ({ x: 0, y: 0 }))
  }

  // Let go of one place: every loop in it runs out, and it falls into one slack curve that leans towards (x, y),
  // until the next place is known. `room` is how wide the screen is.
  letGo(towards: Spot, room: number) {
    let first = this.at[0], last = this.at[COUNT - 1]
    // A thread that went round something ends where it began. Its ends are drawn apart, or it would crumple into a fold.
    const length = this.at.reduce((sum, p, i) => (i ? sum + Math.hypot(p.x - this.at[i - 1].x, p.y - this.at[i - 1].y) : 0), 0)
    const half = Math.min(length * 0.3, room * 0.36)
    if (Math.hypot(last.x - first.x, last.y - first.y) < half) {
      const x = Math.min(room - half - 12, Math.max(half + 12, (first.x + last.x) / 2)), y = (first.y + last.y) / 2
      const middle = this.at[COUNT >> 1], side = middle.x < (this.at[COUNT >> 2].x + this.at[(COUNT * 3) >> 2].x) / 2 ? 1 : -1
      first = { x: x - half * side, y }
      last = { x: x + half * side, y }
    }
    const lean = { x: (first.x + last.x) / 4 + towards.x / 2, y: (first.y + last.y) / 4 + towards.y / 2 + 50 }
    this.home = this.at.map((_, i) => {
      const t = i / (COUNT - 1), u = 1 - t
      return { x: u * u * first.x + 2 * u * t * lean.x + t * t * last.x, y: u * u * first.y + 2 * u * t * lean.y + t * t * last.y }
    })
    this.turned = undefined
  }

  // The new place, turned round if that means less thread crossing over itself.
  private fit(place: Spot[]): Spot[] {
    const line = spread(place)
    this.turned ??= apart(this.at, [...line].reverse()) < apart(this.at, line)
    return this.turned ? line.reverse() : line
  }

  // Moves on by some seconds: to its new place when there is one, otherwise it falls slack.
  // `sure` goes from 0 to 1 at the end, and brings every point home exactly. Returns the widest gap left.
  move(seconds: number, place: Spot[] | null, sure = 0): number {
    const goal = place ? this.fit(place) : this.home
    const { at, speed } = this
    const last = COUNT - 1
    for (this.left += Math.min(0.12, seconds); this.left >= TICK; this.left -= TICK) {
      const offX = at.map((p, i) => p.x - goal[i].x), offY = at.map((p, i) => p.y - goal[i].y)
      const goX = speed.map((s) => s.x), goY = speed.map((s) => s.y)
      for (let i = 0; i <= last; i++) {
        const before = Math.max(0, i - 1), after = Math.min(last, i + 1)
        // The end is pulled first and the rest follows it.
        const pull = place ? 250 + 190 * (i / last) : 70
        const drag = place ? 25 : 9
        // Neighbours hold each other close, and rub: that is what smooths out kinks before they can shiver.
        speed[i].x += (-pull * offX[i] - drag * goX[i] + HOLD * (offX[before] + offX[after] - 2 * offX[i]) + RUB * (goX[before] + goX[after] - 2 * goX[i])) * TICK
        speed[i].y += (-pull * offY[i] - drag * goY[i] + HOLD * (offY[before] + offY[after] - 2 * offY[i]) + RUB * (goY[before] + goY[after] - 2 * goY[i])) * TICK
      }
      at.forEach((p, i) => { p.x += speed[i].x * TICK; p.y += speed[i].y * TICK })
    }
    let gap = 0
    at.forEach((p, i) => {
      if (sure) { p.x += (goal[i].x - p.x) * sure; p.y += (goal[i].y - p.y) * sure }
      gap = Math.max(gap, Math.hypot(p.x - goal[i].x, p.y - goal[i].y))
    })
    return gap
  }

  // The place at a share of the way along, 0 to 1. Where the thread was turned round, the share counts from its other end.
  along(share: number, ofNewPlace = false): Spot {
    const from = ofNewPlace && this.turned ? 1 - share : share
    return this.at[Math.round(from * (COUNT - 1))]
  }

  get isTurned() { return !!this.turned }

  // One smooth line through the points.
  path(): string {
    const f = (n: number) => n.toFixed(2)
    const p = this.at
    let d = `M${f(p[0].x)} ${f(p[0].y)}`
    for (let i = 1; i < p.length - 1; i++) d += `Q${f(p[i].x)} ${f(p[i].y)} ${f((p[i].x + p[i + 1].x) / 2)} ${f((p[i].y + p[i + 1].y) / 2)}`
    return `${d}L${f(p[p.length - 1].x)} ${f(p[p.length - 1].y)}`
  }
}
