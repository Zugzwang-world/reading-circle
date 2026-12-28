// Turns a reader's own answers into cloth. Nothing here knows the book: every thread comes from the words.
//
// How an answer becomes a band:
//   its length      -> how many rows of weft (the band's height)
//   its words       -> the motif, the three dyes and the rhythm of the repeat
//   its letters     -> the lift plan: in every group of five warp ends, one end comes to the top, and which one is
//                      decided by the next bit of the text. The band is tall enough to hold every bit, so two
//                      different answers can never make the same band, in any script.
import { seeded } from '../play/motion'

export type Answer = { section: string; say: string }
export const DYES = { cotton: '#f5f3ec', turmeric: '#f2b01e', madder: '#b8323a', indigo: '#232a63', leaf: '#3f7a4e', lac: '#d2447a', black: '#1a1c2c' } as const
export type Dye = keyof typeof DYES
const NAMES = Object.keys(DYES) as Dye[]
const no = (d: Dye) => NAMES.indexOf(d)

export type Motif = 'teeth' | 'diamonds' | 'ikat' | 'buti' | 'fish' | 'lamps' | 'waves'
export type Band = Answer & {
  /** first row of weft, and how many rows */
  from: number; picks: number; ends: number
  /** one number per crossing: dye 0-6, +8 when the warp is on top, +16 when the weft is an extra, raised one */
  cells: Uint8Array
  motif: Motif | 'name'
  dyes: [ground: Dye, motif: Dye, spark: Dye]
  /** the reader's word that picked the motif, when one did */
  because?: string
}
export type WeaveOpts = { ends?: number; /** woven into a plain end after the last band */ title?: string }

const UP = 8, RAISED = 16
/** Ends on each side kept for the selvedge, in the same colours all the way down. */
const EDGE: Dye[] = ['black', 'black', 'madder', 'cotton', 'madder', 'black', 'black']
const MOTIFS: Motif[] = ['teeth', 'diamonds', 'ikat', 'buti', 'fish', 'lamps', 'waves']
export const MOTIF_NAMES: Record<Motif | 'name', string> = { teeth: 'Temple teeth', diamonds: 'Diamonds', ikat: 'Stepped ikat', buti: 'Small flowers', fish: 'Fish', lamps: 'Lamps', waves: 'Waves', name: 'The name' }
const PALETTES: [Dye, Dye, Dye][] = [
  ['madder', 'cotton', 'black'], ['indigo', 'cotton', 'madder'], ['cotton', 'madder', 'indigo'], ['leaf', 'cotton', 'black'],
  ['black', 'lac', 'cotton'], ['lac', 'cotton', 'indigo'], ['cotton', 'indigo', 'leaf'], ['black', 'cotton', 'madder'],
]
// A word can call a motif by name. Only a few plain ones; everything else is left to the letters.
const CALLS: [RegExp, Motif][] = [
  [/fish|sailor|boat|swim|मछली|नाव/iu, 'fish'], [/rain|river|water|\bsea\b|wave|बारिश|नदी|पानी/iu, 'waves'],
  [/lamp|\blight|\bsun|candle|दीया|दिया|रोशनी|धूप/iu, 'lamps'], [/flower|garden|leaf|leaves|फूल|पत्त/iu, 'buti'],
  [/temple|mountain|\broof|मंदिर|पहाड़|छत/iu, 'teeth'],
]

// # = the motif's dye, o = the spark
const FISH = `
......###..........
....#######......##
..###.######....##.
.##o###.#.###..##..
###########.#####..
.######.#.###..##..
..###.######....##.
....#######......##
......###..........`
const LAMP = `
......o......
......oo.....
.....ooo.....
....oo#oo....
....oo#oo....
.....o#o.....
......#......
##..#####..##
.###########.
..#########..
...#######...
.....###.....
...#######...`
const FLOWER = `
....#....
.##.#.##.
.###o###.
...ooo...
##oo#oo##
...ooo...
.###o###.
.##.#.##.
....#....`
const stamp = (s: string) => s.trim().split('\n')
const STAMPS = { fish: stamp(FISH), lamps: stamp(LAMP), buti: stamp(FLOWER) }
const mod = (a: number, n: number) => ((a % n) + n) % n

/** 0 ground, 1 motif, 2 spark, at x ends from the middle and row y of a field h rows high. */
type Draw = (x: number, y: number) => number

function field(motif: Motif, h: number, rnd: () => number): Draw {
  const pick = (...n: number[]) => n[Math.floor(rnd() * n.length)]
  if (motif === 'teeth') {
    // Two rows of stepped triangles, as on a temple border: one stands, the other hangs down between them.
    const T = pick(16, 19, 24), step = pick(1, 2), tall = h * 0.68, tooth = (x: number, up: number) => 1 - (Math.floor(up / step) * step) / tall - Math.abs(mod(x, T) - T / 2) / (T / 2)
    return (x, y) => {
      const low = tooth(x, h - 1 - y), top = tooth(x + T / 2, y)
      if (low >= 0) return low > 0.5 ? 2 : low > 0.32 ? 0 : 1
      if (top >= 0.14) return top > 0.62 ? 1 : 2
      return 0
    }
  }
  if (motif === 'diamonds') {
    const rows = h > 34 ? 2 : 1, H = h / rows, T = pick(18, 22, 28), ring = pick(0, 1)
    return (x, y) => {
      const dx = Math.abs(mod(x, T) - T / 2) / (T / 2), dy = Math.abs(mod(y + 0.5, H) - H / 2) / (H / 2), d = dx + dy
      if (d < 0.26) return 2
      if (d < 0.42) return 0
      if (d < 0.72) return 1
      if (d > 1.62) return 2
      return ring && d > 0.92 && d < 1.06 ? 1 : 0
    }
  }
  if (motif === 'ikat') {
    // Dyed before it is woven, so the edges never quite line up: each end slips by a row or so.
    const T = pick(24, 30, 36), slip = Array.from({ length: 160 }, () => Math.round((rnd() - 0.5) * 3.4))
    return (x, y) => {
      const yy = y + slip[mod(x, 160)], dx = Math.floor(Math.abs(mod(x, T) - T / 2) / 2) * 2 / (T / 2), dy = Math.floor(Math.abs(yy - (h - 1) / 2) / 2) * 2 / (h / 2), d = dx * 0.95 + dy
      if (d < 0.24) return 2
      if (d < 0.5) return 0
      if (d < 0.82) return 1
      if (d < 0.98) return 2
      return d > 1.42 ? 1 : 0
    }
  }
  if (motif === 'waves') {
    const T = pick(16, 22, 32), A = Math.min(4, h / 6), gap = pick(6, 7, 8), n = Math.max(2, Math.floor((h - A * 2) / gap)), top = (h - (n - 1) * gap) / 2
    return (x, y) => {
      for (let i = 0; i < n; i++) {
        const w = top + i * gap + Math.sin(((x + i * T * 0.25) / T) * Math.PI * 2) * A
        if (Math.abs(y - w) < 1.25) return i % 2 ? 2 : 1
        if (Math.abs(y - w - gap / 2) < 0.6 && mod(x + i * T * 0.25, T) === Math.round(T * 0.75)) return 1
      }
      return 0
    }
  }
  const half = 57, s = STAMPS[motif], sw = s[0].length, sh = s.length, T = sw + pick(5, 7, 9), rows = Math.max(1, Math.floor((h + 2) / (sh + 2))), gap = (h - rows * sh) / (rows + 1), flip = rnd() < 0.7
  return (x, y) => {
    for (let r = 0; r < rows; r++) {
      const yy = Math.floor(y - Math.round(gap + r * (sh + gap))), slide = r % 2 ? T / 2 : 0, col = Math.floor((x + slide + T / 2) / T)
      let xx = Math.floor(mod(x + slide + T / 2, T) - (T - sw) / 2)
      if (yy < 0 || yy >= sh) continue
      if (Math.abs(col * T - slide) + sw / 2 > half) return 0                      // no half fish at the edge
      if (xx < 0 || xx >= sw) return Math.abs(yy - (sh >> 1)) + Math.abs(mod(x + slide, T) - T / 2) * 1 < 2 && motif !== 'lamps' ? 2 : 0
      if (flip && motif === 'fish' && mod(col, 2)) xx = sw - 1 - xx            // fish meet head to head
      const c = s[yy][xx]; return c === '#' ? 1 : c === 'o' ? 2 : 0
    }
    return 0
  }
}

/** The narrow pattern along the top and bottom of a band, four rows, y counted from the outside. */
function border(kind: number): Draw {
  if (kind === 0) return (x, y) => (Math.abs(mod(x, 8) - 4) <= 3 - y ? 1 : 0)                          // small teeth
  if (kind === 1) return (x, y) => (y === 0 || y === 3 ? 1 : mod(x + y, 4) < 2 ? 2 : 0)                 // a cord
  if (kind === 2) return (x, y) => (y === 3 ? 0 : mod(x, 6) < 3 ? (y === 1 && mod(x, 6) === 1 ? 2 : 1) : 0)   // beads
  if (kind === 3) return (x, y) => (mod(x + (y < 2 ? 0 : 3), 6) < 3 ? 1 : 0)                            // checks
  return (x, y) => (mod(x + y, 8) < 2 || mod(x - y, 8) < 2 ? 1 : 0)                                     // crosses
}

/** Every letter as sixteen bits, with the length first, read round and round. */
function bits(text: string) {
  const n = text.length, bit = (i: number) => { const u = Math.floor(i / 16) % (n + 1), c = u ? text.charCodeAt(u - 1) : n; return (c >> (i % 16)) & 1 }
  let i = 0
  return () => bit(i++)
}

export function weave(answers: Answer[], opts: WeaveOpts = {}): Band[] {
  const ends = opts.ends ?? 128, body = ends - EDGE.length * 2, groups = Math.floor(body / 5), out: Band[] = []
  let from = 0
  for (const a of answers) {
    const say = a.say.trim(), rnd = seeded(say), prev = out[out.length - 1], call = CALLS.find(([re]) => re.test(say))
    // The words pick. If that lands on the same ground or motif as the band above, take the next one along.
    let m = Math.floor(rnd() * MOTIFS.length), c = Math.floor(rnd() * PALETTES.length)
    if (call) m = MOTIFS.indexOf(call[1]); else if (prev?.motif === MOTIFS[m]) m = (m + 1) % MOTIFS.length
    while (prev && PALETTES[c][0] === prev.dyes[0]) c = (c + 1) % PALETTES.length
    const motif = MOTIFS[m], dyes = PALETTES[c]
    const picks = Math.max(34, Math.round(22 + say.length * 0.32), Math.ceil((16 * (say.length + 1)) / groups))
    const LINE = 2, B = 4, inner = picks - LINE, h = inner - (B + 2) * 2, f = field(motif, h, rnd), b = border(Math.floor(rnd() * 5)), next = bits(say)
    const cells = new Uint8Array(ends * picks), half = ends / 2
    for (let y = 0; y < picks; y++) {
      const yy = y - LINE, fromEdge = Math.min(yy, inner - 1 - yy)
      const lift: number[] = []; for (let g = 0; g < groups + 1; g++) lift.push(g < groups ? next() : 0)
      for (let x = 0; x < ends; x++) {
        const side = Math.min(x, ends - 1 - x)
        if (side < EDGE.length) { cells[y * ends + x] = (x + y) % 2 ? UP : no(y < LINE ? 'turmeric' : dyes[0]); continue }
        const bx = x - EDGE.length, up = bx % 5 === mod(y * 2 + lift[Math.floor(bx / 5)] * 2, 5)
        let v = 0
        if (yy >= 0) { if (fromEdge === 0) v = 2; else if (fromEdge <= B) v = b(Math.floor(x - half), fromEdge - 1); else if (fromEdge > B + 1) v = f(Math.floor(x - half), yy - B - 2) }
        cells[y * ends + x] = (yy < 0 ? no('turmeric') : no(dyes[v]) | (v ? RAISED : 0)) | (up ? UP : 0)
      }
    }
    out.push({ ...a, say, from, picks, ends, cells, motif, dyes, because: call ? say.match(call[0])?.[0] : undefined })
    from += picks
  }
  if (opts.title && out.length) out.push(nameEnd(opts.title, from, ends))
  return out
}

/** The plain cotton end of a finished cloth, with the book's name woven in. */
function nameEnd(title: string, from: number, ends: number): Band {
  const room = ends - EDGE.length * 2 - 8, size = 13, line = 12
  const cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true })!
  const font = () => { g.font = `700 ${size}px Anek, sans-serif`; g.letterSpacing = '.4px'; g.textBaseline = 'alphabetic'; g.textAlign = 'center'; g.fillStyle = '#fff' }
  font()
  const lines: string[] = ['']
  for (const w of title.split(' ')) { const t = `${lines[lines.length - 1]} ${w}`.trim(); if (g.measureText(t).width <= room || !lines[lines.length - 1]) lines[lines.length - 1] = t; else lines.push(w) }
  const picks = lines.length * line + 10
  cv.width = ends; cv.height = picks; font()
  lines.forEach((t, i) => g.fillText(t, ends / 2, 5 + (i + 0.82) * line, room))
  const ink = g.getImageData(0, 0, ends, picks).data, cells = new Uint8Array(ends * picks)
  for (let y = 0; y < picks; y++) for (let x = 0; x < ends; x++) {
    const side = Math.min(x, ends - 1 - x), line = y < 2 || y === picks - 2 || y === picks - 1, on = ink[(y * ends + x) * 4 + 3] > 108
    if (side < EDGE.length) cells[y * ends + x] = (x + y) % 2 ? UP : no(line ? 'turmeric' : 'cotton')
    else cells[y * ends + x] = on ? no('black') | RAISED : no(line ? 'turmeric' : 'cotton') | ((x + y) % 2 ? UP : 0)
  }
  return { section: '', say: title, from, picks, ends, cells, motif: 'name', dyes: ['cotton', 'black', 'turmeric'] }
}

export const rows = (bands: Band[]) => bands.reduce((n, b) => n + b.picks, 0)
/** Rows of loose warp left hanging under the last row of weft, and ends of margin where the weft turns back. */
export const FRINGE = 15, TURN = 2
export const bandAt = (bands: Band[], row: number) => bands.findIndex((b) => row >= b.from && row < b.from + b.picks)

const rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255] }
const RGB = NAMES.map((n) => rgb(DYES[n]))
const css = (c: number[], f: number) => `rgb(${Math.min(255, c[0] * f) | 0},${Math.min(255, c[1] * f) | 0},${Math.min(255, c[2] * f) | 0})`
const kept = new WeakMap<Band[], HTMLCanvasElement>()

/** The whole cloth, flat, S pixels to a thread, with the turned edges and the fringe. Painted once and kept. */
export function clothPicture(bands: Band[], S = 6): HTMLCanvasElement {
  const had = kept.get(bands); if (had) return had
  const ends = bands[0].ends, n = rows(bands), W = ends * S, H = n * S, cv = document.createElement('canvas')
  cv.width = (ends + TURN * 2) * S; cv.height = (n + FRINGE) * S
  const g = cv.getContext('2d')!, img = g.createImageData(W, H), d = img.data
  const all = new Uint8Array(ends * n); for (const b of bands) all.set(b.cells, b.from * ends)
  // Hand-spun thread is never even: each end, each row, and here and there a thicker stretch.
  const rnd = seeded('spun'), warpLight = Array.from({ length: ends }, () => 0.95 + rnd() * 0.1), weftLight = Array.from({ length: n }, () => 0.93 + rnd() * 0.12)
  const slub = Array.from({ length: n }, () => (rnd() < 0.22 ? [Math.floor(rnd() * ends), 6 + rnd() * 26] : [-99, 0]))
  // Light across a round thread: dark where it turns away, brightest a little above the middle.
  const across = Array.from({ length: S }, (_, i) => { const t = ((i + 0.5) / S) * 2 - 1; return 0.6 + 0.5 * Math.sqrt(Math.max(0, 1 - (t + 0.12) ** 2)) })
  const dip = Array.from({ length: S }, (_, i) => { const t = Math.min(i + 0.5, S - i - 0.5) / (S / 2); return 0.68 + 0.36 * Math.min(1, t * 1.5) })
  for (let y = 0; y < n; y++) for (let x = 0; x < ends; x++) {
    const c = all[y * ends + x], up = c & UP, side = Math.min(x, ends - 1 - x)
    const col = up ? RGB[side < EDGE.length ? no(EDGE[side]) : 0] : RGB[c & 7], raised = c & RAISED
    const above = y ? all[(y - 1) * ends + x] : c, left = x ? all[y * ends + x - 1] : c, right = x < ends - 1 ? all[y * ends + x + 1] : c
    const lump = Math.abs(x - slub[y][0]) < slub[y][1] / 2 ? 1.07 : 1, light = up ? warpLight[x] : weftLight[y] * lump * (raised ? 1.07 : 0.97)
    const under = !raised && above & RAISED ? 0.76 : 1                       // a raised thread throws a little shade on the row below
    const wi = up && side >= EDGE.length ? 1 : 0                              // the lone warp end sits deep between two rows
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      let f: number, use = col
      if (up) {
        f = across[i] * dip[j] * (wi ? 0.86 : 1.06)
        if (wi && (i < 1 || i >= S - 2 || j < 1 || j >= S - 1)) { use = RGB[left & UP ? right & 7 : left & 7]; f = 0.6 }
      } else {
        f = across[j] * ((x + y) % 2 ? 1.03 : 0.9 + 0.1 * dip[i])              // the row bends over one end and under the next
        if (left & UP && i < S / 2) f *= dip[i]; if (right & UP && i >= S / 2) f *= dip[i]
      }
      f *= light * ((i + j * 2) % 5 === 0 ? 0.95 : 1.02); if (j === 0) f *= under
      const o = ((y * S + j) * W + x * S + i) * 4
      d[o] = use[0] * f; d[o + 1] = use[1] * f; d[o + 2] = use[2] * f; d[o + 3] = 255
    }
  }
  g.putImageData(img, TURN * S, 0)
  // Each row of weft turns round the last end and comes back.
  for (let y = 0; y < n - 1; y++) {
    const b = bands[bandAt(bands, y)], line = y - b.from < 2, col = RGB[no(line ? 'turmeric' : b.dyes[0])], right = y % 2 === 0, x = right ? TURN * S + W : TURN * S
    for (const [w, f] of [[S * 0.95, 0.55], [S * 0.6, 1]] as const) { g.strokeStyle = css(col, f); g.lineWidth = w; g.beginPath(); g.ellipse(x, (y + 1) * S, S * 0.85, S * 0.55, 0, right ? -1.57 : 1.57, right ? 1.57 : 4.71); g.stroke() }
  }
  // The fringe: eight ends at a time, tied, then left loose.
  const fr = seeded('fringe'), k = 8, y0 = n * S, K = 4.6 * S
  for (let t = 0; t < ends / k; t++) {
    const mid = (TURN + t * k + k / 2) * S
    for (let e = 0; e < k; e++) {
      const x = (TURN + t * k + e + 0.5) * S, end = FRINGE * S * (0.82 + fr() * 0.17), splay = (e - (k - 1) / 2) * S * (0.42 + fr() * 0.16)
      for (const [w, f] of [[S * 0.8, 0.62], [S * 0.5, 0.86 + fr() * 0.18]] as const) {
        g.strokeStyle = css(RGB[0], f); g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y0 - 1); g.quadraticCurveTo(x, y0 + K * 0.6, mid + (e - 3.5) * S * 0.16, y0 + K)
        g.quadraticCurveTo(mid + splay * 0.5, y0 + K + (end - K) * 0.4, mid + splay, y0 + end); g.stroke()
      }
    }
    for (const [r, f] of [[1.5, 0.6], [1.15, 1]] as const) { g.fillStyle = css(RGB[0], f); g.beginPath(); g.ellipse(mid, y0 + K, S * r * 1.05, S * r * 0.8, 0, 0, 7); g.fill() }
    g.strokeStyle = css(RGB[0], 0.62); g.lineWidth = S * 0.28; g.beginPath(); g.moveTo(mid - S * 0.9, y0 + K + S * 0.35); g.lineTo(mid + S * 0.9, y0 + K - S * 0.35); g.stroke()
  }
  kept.set(bands, cv)
  return cv
}

/** Bare warp, one row high: what shows where no weft has gone yet. */
export function warpPicture(ends: number, S = 6): HTMLCanvasElement {
  const cv = document.createElement('canvas'); cv.width = (ends + TURN * 2) * S; cv.height = S
  const g = cv.getContext('2d')!
  for (let x = 0; x < ends; x++) { const side = Math.min(x, ends - 1 - x), c = RGB[side < EDGE.length ? no(EDGE[side]) : 0]; g.fillStyle = css(c, 0.66); g.fillRect((x + TURN) * S + 1, 0, S * 0.5, S); g.fillStyle = css(c, 0.95); g.fillRect((x + TURN) * S + 1.6, 0, S * 0.26, S) }
  return cv
}

export type DrawOpts = { width: number; height: number; /** 0 to 1, row by row */ progress?: number; x?: number; y?: number; /** show the bare warp where nothing is woven yet */ warp?: boolean }
/** Draws the cloth flat, as far as it has been woven. The row in hand goes across, and back on the next. */
export function drawCloth(ctx: CanvasRenderingContext2D, bands: Band[], { width, height, progress = 1, x = 0, y = 0, warp = false }: DrawOpts) {
  if (!bands.length) return
  const pic = clothPicture(bands), S = 6, n = rows(bands), k = width / pic.width, ky = height / pic.height, done = progress * n, full = Math.floor(done), part = done - full
  ctx.imageSmoothingQuality = 'high'
  if (warp && progress < 1) { const w = warpPicture(bands[0].ends); ctx.drawImage(w, 0, 0, w.width, 1, x, y, width, height) }
  if (progress >= 1) { ctx.drawImage(pic, x, y, width, height); return }
  if (full) ctx.drawImage(pic, 0, 0, pic.width, full * S, x, y, width, full * S * ky)
  if (part > 0) { const w = part * pic.width, sx = full % 2 ? pic.width - w : 0; ctx.drawImage(pic, sx, full * S, w, S, x + sx * k, y + full * S * ky, w * k, S * ky) }
}
