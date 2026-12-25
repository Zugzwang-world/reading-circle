// A finger's path becomes running stitches: short straight threads with small gaps, like kantha work.
// Everything is in shares of the cloth's width, so a drawing looks the same at any size.
export type Dye = 'madder' | 'leaf' | 'indigo-500' | 'turmeric' | 'lac' | 'walnut'
export type Stitch = { x1: number; y1: number; x2: number; y2: number; w: number }
export type Sewn = { kind: 'line'; dye: Dye; stitches: Stitch[] }
export type Stamped = { kind: 'stamp'; dye: Dye; shape: StampName; x: number; y: number; size: number; turn: number }
export type Piece = Sewn | Stamped

export const widths = { thin: 0.009, middle: 0.017, thick: 0.03 }
export type Width = keyof typeof widths

export type StampName = 'sun' | 'tree' | 'paw' | 'fish'
// Block-print shapes, drawn in a 100 by 100 box.
export const stamps: Record<StampName, string> = {
  sun: 'M50 27a23 23 0 1 0 .1 0ZM46 4h8l-2 15h-4ZM46 96h8l-2-15h-4ZM4 46v8l15-2v-4ZM96 46v8l-15-2v-4ZM15 20l5-5 10 12-3 3ZM85 80l-5 5-10-12 3-3ZM80 15l5 5-12 10-3-3ZM20 85l-5-5 12-10 3 3Z',
  tree: 'M45 96V66C30 72 12 64 14 48C4 38 14 20 28 24C32 6 60 2 66 18C84 14 96 34 86 46C92 62 72 74 55 66V96Z',
  paw: 'M50 48C66 48 82 66 78 80C75 92 62 88 50 88S25 92 22 80C18 66 34 48 50 48ZM16 36C24 33 31 42 30 51C29 59 20 61 14 54C9 47 9 39 16 36ZM84 36C76 33 69 42 70 51C71 59 80 61 86 54C91 47 91 39 84 36ZM37 11C45 9 50 19 49 29C48 38 40 41 33 34C27 27 29 14 37 11ZM63 11C55 9 50 19 51 29C52 38 60 41 67 34C73 27 71 14 63 11Z',
  fish: 'M6 50C20 24 52 20 70 42L94 24C88 42 88 58 94 76L70 58C52 80 20 76 6 50Z',
}

// Where the pale stitching goes when following the whole outline would crowd it.
export const seams: Partial<Record<StampName, string>> = { sun: 'M50 32a18 18 0 1 0 .1 0Z' }

type Point = { x: number; y: number }
// Takes raw points one by one and hands back each stitch as soon as the thread is long enough for it.
export class Needle {
  private eased: Point | null = null
  private from: Point | null = null // where the current stitch, or the current gap, began
  private down = true // thread on top of the cloth, or passing underneath
  constructor(private width: number) {}

  move(p: Point, press: number): Stitch[] {
    if (!this.eased || !this.from) { this.eased = { ...p }; this.from = { ...p }; return [] }
    const tip: Point = { x: this.eased.x + (p.x - this.eased.x) * 0.55, y: this.eased.y + (p.y - this.eased.y) * 0.55 }
    let from: Point = this.from
    this.eased = tip
    const made: Stitch[] = []
    for (;;) {
      const need = this.down ? 0.016 + this.width * 1.1 : 0.006 + this.width * 0.95
      const dx = tip.x - from.x, dy = tip.y - from.y
      const long = Math.hypot(dx, dy)
      if (long < need) break
      const next: Point = { x: from.x + (dx / long) * need, y: from.y + (dy / long) * need }
      if (this.down) made.push({ x1: from.x, y1: from.y, x2: next.x, y2: next.y, w: this.width * (0.55 + press * 0.9) })
      from = next
      this.down = !this.down
    }
    this.from = from
    return made
  }
  // Lifting the finger: finish the stitch in hand, or tie a small knot if it never moved.
  lift(hasStitches: boolean, press: number): Stitch[] {
    if (!this.eased || !this.from) return []
    const w = this.width * (0.55 + press * 0.9)
    if (!hasStitches) return [{ x1: this.from.x - w * 0.2, y1: this.from.y, x2: this.from.x + w * 0.2, y2: this.from.y, w: w * 1.5 }]
    return this.down && Math.hypot(this.eased.x - this.from.x, this.eased.y - this.from.y) > w * 0.6
      ? [{ x1: this.from.x, y1: this.from.y, x2: this.eased.x, y2: this.eased.y, w }] : []
  }
}
