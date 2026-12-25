// The shapes a reader's words can call into their cloth, drawn on a 100 by 100 square.
// Every family of cloth draws the same shapes in its own way: printed, tied, stitched or woven.
export type FigureName = 'boat' | 'fish' | 'wave' | 'lamp' | 'sun' | 'leaf' | 'flower' | 'house' | 'bird' | 'star' | 'mango' | 'hill' | 'eye'
type Figure = { body: string; lines: string } // body is filled, lines are the details drawn on it

const n = (v: number) => v.toFixed(1)
const points = (many: number, outer: number, inner: number) =>
  Array.from({ length: many * 2 }, (_, i) => {
    const a = (Math.PI * i) / many - Math.PI / 2, r = i % 2 ? inner : outer
    return `${i ? 'L' : 'M'}${n(50 + Math.cos(a) * r)} ${n(50 + Math.sin(a) * r)}`
  }).join('') + 'Z'
const circle = (r: number) => `M50 ${50 - r}C${50 + r * 0.55} ${50 - r} ${50 + r} ${50 - r * 0.55} ${50 + r} 50C${50 + r} ${50 + r * 0.55} ${50 + r * 0.55} ${50 + r} 50 ${50 + r}C${50 - r * 0.55} ${50 + r} ${50 - r} ${50 + r * 0.55} ${50 - r} 50C${50 - r} ${50 - r * 0.55} ${50 - r * 0.55} ${50 - r} 50 ${50 - r}Z`
const ray = (i: number) => {
  const at = (r: number, a: number) => `${n(50 + Math.cos(a) * r)} ${n(50 + Math.sin(a) * r)}`
  const a = (Math.PI * i) / 4
  return `M${at(30, a - 0.24)}L${at(48, a)}L${at(30, a + 0.24)}Z`
}

export const figures: Record<FigureName, Figure> = {
  boat: { body: 'M6 62L94 62C88 82 78 90 64 90L36 90C22 90 12 82 6 62ZM47 56L47 8C26 22 18 38 15 56ZM53 56L53 8C72 18 84 36 86 56Z', lines: 'M16 74L84 74' },
  fish: { body: 'M6 50C22 24 54 22 72 44L95 24C88 42 88 58 95 76L72 56C54 78 22 76 6 50Z', lines: 'M40 33C50 44 50 56 40 67M55 38C61 46 61 54 55 62M23 47L26 47' },
  wave: { body: [8, 40, 72].map((y) => `M0 ${y + 10}C12 ${y - 6} 26 ${y - 6} 38 ${y + 8}C50 ${y + 22} 62 ${y + 22} 76 ${y + 8}C84 ${y} 92 ${y - 2} 100 ${y + 4}L100 ${y + 18}C92 ${y + 12} 86 ${y + 14} 78 ${y + 20}C62 ${y + 34} 50 ${y + 34} 36 ${y + 20}C26 ${y + 8} 12 ${y + 8} 0 ${y + 24}Z`).join(''), lines: '' },
  lamp: { body: 'M6 58L94 58C90 80 72 92 50 92C28 92 10 80 6 58ZM50 4C66 24 66 42 50 52C34 42 34 24 50 4Z', lines: 'M22 70L78 70M50 26L50 42' },
  sun: { body: circle(24) + [0, 1, 2, 3, 4, 5, 6, 7].map(ray).join(''), lines: circle(12) },
  leaf: { body: 'M50 4C82 26 90 58 54 82L54 98L46 98L46 82C10 58 18 26 50 4Z', lines: 'M50 20L50 82M50 44L68 32M50 44L32 32M50 64L70 50M50 64L30 50' },
  flower: { body: 'M50 88C30 68 34 38 50 10C66 38 70 68 50 88ZM44 88C24 84 10 64 8 36C28 44 40 62 44 88ZM56 88C76 84 90 64 92 36C72 44 60 62 56 88Z', lines: 'M50 34L50 74M20 52L36 76M80 52L64 76' },
  house: { body: 'M50 6L96 46L84 46L84 94L62 94L62 62L38 62L38 94L16 94L16 46L4 46Z', lines: 'M28 52L72 52M50 22L50 34' },
  bird: { body: 'M4 40L22 32C26 18 44 16 50 34C54 48 64 50 97 20C99 54 82 78 54 80C32 80 22 66 22 46ZM42 82L42 96L38 96L38 82ZM58 82L58 96L54 96L54 82Z', lines: 'M32 34L35 34M52 62C68 62 78 54 86 40' },
  star: { body: points(8, 47, 25), lines: points(8, 20, 9) },
  mango: { body: 'M50 96C18 94 10 66 24 46C36 28 54 30 60 14C64 4 78 4 84 14C74 14 72 22 78 34C90 58 84 96 50 96Z', lines: 'M52 82C34 80 32 60 46 52C60 46 70 60 62 72C58 76 50 72 52 66' },
  hill: { body: 'M2 90L34 24L52 60L68 36L98 90Z', lines: 'M26 42L34 50L42 42M60 50L68 58L76 50M12 80L88 80' },
  eye: { body: 'M50 4L96 50L50 96L4 50Z', lines: 'M50 28L72 50L50 72L28 50Z' },
}

/** The shape on a grid of threads: 0 ground, 1 body, 2 a detail. Kept, because every repeat uses it again. */
const grids = new Map<string, number[][]>()
export function onThreads(name: FigureName, across: number): number[][] {
  const key = `${name}${across}`
  const made = grids.get(key)
  if (made) return made
  const pen = document.createElement('canvas').getContext('2d')!
  const body = new Path2D(figures[name].body), lines = new Path2D(figures[name].lines), cell = 100 / across
  pen.lineWidth = cell * 0.95
  const grid = Array.from({ length: across }, (_, j) => Array.from({ length: across }, (_, i) => {
    const x = (i + 0.5) * cell, y = (j + 0.5) * cell
    return !pen.isPointInPath(body, x, y) ? 0 : pen.isPointInStroke(lines, x, y) ? 2 : 1
  }))
  grids.set(key, grid)
  return grid
}

/** The shape as separate lines, each a run of points about `step` apart, for tying and stitching along. */
export type Run = { x: number; y: number }[]
const runs = new Map<string, Run[]>()
export function alongLines(name: FigureName, step: number): Run[] {
  const gap = Math.max(2, Math.round(step)), key = `${name}${gap}`
  const made = runs.get(key)
  if (made) return made
  const pen = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  const all = `${figures[name].body}${figures[name].lines}`.split(/(?=M)/).map((part) => {
    pen.setAttribute('d', part)
    const length = pen.getTotalLength(), many = Math.max(1, Math.round(length / gap))
    return Array.from({ length: many + 1 }, (_, i) => { const p = pen.getPointAtLength((length * i) / many); return { x: p.x, y: p.y } })
  })
  runs.set(key, all)
  return all
}
