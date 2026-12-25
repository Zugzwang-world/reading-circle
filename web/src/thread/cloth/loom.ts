// What every weaver gets: a canvas of a known size, seeded chance, and the dye pots.
export type Dyes = Record<
  'indigo950' | 'indigo900' | 'indigo700' | 'indigo500' | 'indigo300' | 'cotton' | 'cottonDeep' | 'ink' | 'turmeric' | 'turmericDeep' | 'turmericLight' | 'zari'
  | 'madder' | 'madderDeep' | 'leaf' | 'leafDeep' | 'lac' | 'lacDeep' | 'teal' | 'tealDeep' | 'walnut' | 'walnutDeep', string>

export type Loom = {
  ctx: CanvasRenderingContext2D
  w: number
  h: number
  s: number // how big motifs are drawn: 1 on a book cover, less on a thumbnail
  choose: () => number // decides what this book's cloth is: motif, colours, spacing. Use it the same number of times at every size.
  rand: () => number // small irregularities; use it as often as the size needs
  dye: Dyes
}

// The same seed always gives the same run of numbers, so a book always has the same cloth.
export function seeded(seed: string): () => number {
  let a = 2166136261
  for (const c of seed) a = Math.imul(a ^ c.codePointAt(0)!, 16777619)
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const between = (rand: () => number, low: number, high: number) => low + rand() * (high - low)
export const pick = <T,>(rand: () => number, from: readonly T[]): T => from[Math.floor(rand() * from.length)]

let pots: Dyes | undefined
// Canvas cannot read CSS variables, so the colours are read from the tokens once.
export function dyes(): Dyes {
  if (pots) return pots
  const style = getComputedStyle(document.documentElement)
  const read = (name: string) => style.getPropertyValue(`--${name}`).trim()
  pots = {
    indigo950: read('indigo-950'), indigo900: read('indigo-900'), indigo700: read('indigo-700'), indigo500: read('indigo-500'), indigo300: read('indigo-300'),
    cotton: read('cotton'), cottonDeep: read('cotton-deep'), ink: read('ink'),
    turmeric: read('turmeric'), turmericDeep: read('turmeric-deep'), turmericLight: read('turmeric-light'), zari: read('zari'),
    madder: read('madder'), madderDeep: read('madder-deep'), leaf: read('leaf'), leafDeep: read('leaf-deep'), lac: read('lac'), lacDeep: read('lac-deep'),
    teal: read('teal'), tealDeep: read('teal-deep'), walnut: read('walnut'), walnutDeep: read('walnut-deep'),
  }
  return pots
}

const parts = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
export const mix = (a: string, b: string, t: number) => {
  const x = parts(a), y = parts(b)
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')
}
export const thin = (hex: string, alpha: number) => `rgb(${parts(hex).join(' ')} / ${alpha})`
