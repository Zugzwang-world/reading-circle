// What every family gets to work with: one band of cloth, its dyes, and where the shapes go.
import { mix, type Dyes } from '../cloth/loom'
import type { Kind } from '../../engine/types'
import type { FigureName } from './figures'
import type { Band } from './plan'

export type Strip = {
  ctx: CanvasRenderingContext2D
  w: number
  h: number
  band: Band
  dye: Dyes
  rand: () => number // small irregularities of the hand
  ground: string
  shape: string
  spark: string
}
export const TRIM = 9 // how tall the narrow pattern along each edge of a band is

// Six pots for each family: ground, shapes, and the third colour. The first pot is the colour of the book's cover.
export const pots = (kind: Kind, d: Dyes): [string, string, string][] => ({
  scripture: [
    [mix(d.turmeric, d.turmericDeep, 0.18), d.madder, d.leafDeep], [d.madder, d.zari, d.turmericLight], [d.leafDeep, d.zari, d.turmeric],
    [mix(d.turmericLight, d.zari, 0.5), d.lacDeep, d.tealDeep], [d.lacDeep, d.turmericLight, d.zari], [mix(d.turmericDeep, d.turmeric, 0.25), d.indigo900, d.turmericLight],
  ],
  novel: [
    [mix(d.madder, d.madderDeep, 0.45), d.indigo900, d.turmeric], [mix(d.indigo900, d.indigo700, 0.5), d.madder, d.turmeric], [d.madderDeep, mix(d.turmericDeep, d.turmeric, 0.4), d.indigo900],
    [mix(d.cottonDeep, d.turmeric, 0.16), d.madder, d.indigo900], [d.indigo950, mix(d.madder, d.cotton, 0.1), d.turmeric], [mix(d.turmericDeep, d.madder, 0.3), d.indigo900, d.madderDeep],
  ],
  textbook: [
    [d.leaf, d.cotton, d.turmeric], [d.leafDeep, d.turmericLight, d.cotton], [mix(d.cotton, d.leaf, 0.12), d.leafDeep, d.turmeric],
    [mix(d.turmeric, d.turmericDeep, 0.2), d.leafDeep, d.cotton], [d.indigo700, d.cotton, d.leaf], [mix(d.leaf, d.cotton, 0.45), d.indigo900, d.turmericLight],
  ],
  children: [
    [mix(d.lac, d.lacDeep, 0.15), d.cotton, d.turmericLight], [d.lacDeep, d.turmericLight, d.cotton], [d.madder, d.cotton, d.turmericLight],
    [d.indigo700, d.turmericLight, mix(d.lac, d.cotton, 0.45)], [mix(d.turmeric, d.madder, 0.36), d.cotton, d.lacDeep], [mix(d.lacDeep, d.indigo900, 0.45), mix(d.lac, d.cotton, 0.5), d.turmeric],
  ],
  language: [
    [mix(d.teal, d.tealDeep, 0.3), d.cotton, d.turmericLight], [mix(d.cotton, d.teal, 0.07), d.madder, d.tealDeep], [d.tealDeep, d.turmericLight, d.cotton],
    [d.indigo900, d.cotton, d.turmeric], [mix(d.cottonDeep, d.turmeric, 0.2), d.tealDeep, d.madder], [mix(d.teal, d.cotton, 0.42), d.indigo900, d.cotton],
  ],
  selfhelp: [
    [d.walnut, d.cottonDeep, d.turmeric], [d.walnutDeep, d.turmeric, d.cottonDeep], [mix(d.cottonDeep, d.walnut, 0.18), d.walnutDeep, d.madder],
    [mix(d.madderDeep, d.walnut, 0.3), d.cottonDeep, d.turmeric], [mix(d.turmericDeep, d.walnut, 0.3), d.walnutDeep, d.cotton], [mix(d.walnut, d.cottonDeep, 0.5), d.madderDeep, d.walnutDeep],
  ],
}[kind] as [string, string, string][])

export type Place = { x: number; y: number; size: number; name: FigureName; flip: boolean; i: number }
/** Where the shapes sit. They are laid out from the middle, so a wider cloth only adds more at each side. */
export function places({ w, h, band }: Strip, fill = 0.84): Place[] {
  const field = h - TRIM * 2, rows = band.close > 0.45 && field > 56 ? 2 : 1
  const size = (field / rows) * fill, step = size * (1.62 - band.close * 0.42)
  const out: Place[] = []
  for (let row = 0; row < rows; row++) {
    const many = Math.ceil(w / 2 / step) + 1
    for (let i = -many; i <= many; i++) {
      const odd = Math.abs(i + row) % 2 === 1
      out.push({ x: w / 2 + (i + (row % 2) * 0.5) * step, y: TRIM + (field * (row + 0.5)) / rows, size, name: band.shapes[odd ? 1 : 0], flip: odd, i })
    }
  }
  return out
}
/** The points halfway between two shapes, for a small filling pattern. */
export function between2(at: Place[]): { x: number; y: number; size: number }[] {
  return at.slice(1).flatMap((p, i) => (p.y === at[i].y ? [{ x: (p.x + at[i].x) / 2, y: p.y, size: p.x - at[i].x - p.size }] : []))
}
