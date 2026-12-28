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

// The same dyes as in tokens.css, for a browser, or something added to it, that hands out no colour or writes it another way.
const KNOWN: Dyes = {
  indigo950: '#0e1130', indigo900: '#14183a', indigo700: '#262d6b', indigo500: '#4a55a8', indigo300: '#9aa3dc', cotton: '#f5f3ec', cottonDeep: '#e9e5d8', ink: '#1a1c2c',
  turmeric: '#f2b01e', turmericDeep: '#b97a00', turmericLight: '#ffd467', zari: '#e6c675', madder: '#b8323a', madderDeep: '#7a1d2a', leaf: '#3f7a4e', leafDeep: '#22502f',
  lac: '#d2447a', lacDeep: '#94275a', teal: '#1f7f86', tealDeep: '#10515a', walnut: '#7a5230', walnutDeep: '#4a2f1b',
}
let pots: Dyes | undefined
// Canvas cannot read CSS variables, so the colours are read from the tokens once.
export function dyes(): Dyes {
  if (pots) return pots
  const style = getComputedStyle(document.documentElement)
  pots = { ...KNOWN }
  for (const name of Object.keys(KNOWN) as (keyof Dyes)[]) {
    const read = style.getPropertyValue(`--${name.replace(/[A-Z]|\d+/, (end) => `-${end.toLowerCase()}`)}`).trim() // cottonDeep is --cotton-deep
    if (/^#[0-9a-f]{6}$/i.test(read)) pots[name] = read
  }
  return pots
}

const parts = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
export const mix = (a: string, b: string, t: number) => {
  const x = parts(a), y = parts(b)
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')
}
export const thin = (hex: string, alpha: number) => `rgb(${parts(hex).join(' ')} / ${alpha})`
