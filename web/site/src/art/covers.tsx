// Book covers as Indian textiles, painted thread by thread. Each cloth is drawn the way it is really made: woven ones on
// a loom (warp over, weft over), printed ones as a dye map the weave soaks up, stitched ones stitch by stitch on top.
// Everything comes from a seed, so the same book always wears the same cloth.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { seeded } from '../play/motion'
import './covers.css'

export type Cloth = 'kanjivaram' | 'kantha' | 'ajrakh' | 'phulkari' | 'ikat' | 'khadi' | 'jamdani' | 'blank'
type RGB = readonly [number, number, number]
const hex = (h: string): RGB => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255] }
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const css = (c: RGB, f = 1, a = 1) => `rgba(${Math.min(255, c[0] * f) | 0},${Math.min(255, c[1] * f) | 0},${Math.min(255, c[2] * f) | 0},${a})`

// The dyes, from tokens.css. Canvas can't read them cheaply, so they are repeated here once.
const INDIGO = hex('#14183a'), INDIGO2 = hex('#232a63'), COTTON = hex('#f5f3ec'), TURMERIC = hex('#f2b01e'), MADDER = hex('#b8323a'), LEAF = hex('#3f7a4e'), LAC = hex('#d2447a'), BLACK = hex('#1a1c2c')
const RAW = mix(COTTON, TURMERIC, 0.1)   // undyed cotton before washing
export const clothDye: Record<Cloth, string> = { kanjivaram: '#1b2050', kantha: '#a92e36', ajrakh: '#254a4a', phulkari: '#d2447a', ikat: '#4a5185', khadi: '#e9e2d2', jamdani: '#efeadf', blank: '#e2dac8' }

export const CW = 600, CH = 840           // every cover is painted at this size, then scaled down
/** Where the cotton label sits, in the same units. */
export const labelBox = (cloth: Cloth) => ({ x: 128, y: ({ kanjivaram: 176, kantha: 96, ajrakh: 236, phulkari: 236, ikat: 250, khadi: 150, jamdani: 150, blank: 206 } as const)[cloth], w: 376, h: 256 })

// ---------- the loom ----------
/** What one crossing of threads looks like: colour of the upright thread, colour of the sideways one, and which floats on top. */
type Cell = { warp: RGB; weft: RGB; float: 0 | 1 | 2 }   // 0 plain weave, 1 weft floats over (extra weft), 2 warp floats
type LoomOpts = { t: number; seed: string; slub?: number; gap?: number; x?: number; y?: number; w?: number; h?: number }

function loom(g: CanvasRenderingContext2D, cell: (i: number, j: number, c: Cell) => void, o: LoomOpts) {
  const { t, seed, slub = 0.05, gap = 0.74, x = 0, y = 0, w = g.canvas.width, h = g.canvas.height } = o
  const r = seeded(seed), ends = Math.ceil(w / t), picks = Math.ceil(h / t), img = g.createImageData(w, h), d = img.data
  const tone = (n: number) => Float32Array.from({ length: n }, () => 1 + (r() - 0.5) * 2 * slub)
  const eT = tone(ends), pT = tone(picks)
  // A thread is round: dark at its two sides, bright along its back, and it dives under at each crossing.
  const side = Float32Array.from({ length: t }, (_, k) => { const s = (k + 0.5) / t; return gap + (1.09 - gap) * Math.sin(Math.PI * s) ** 0.7 })
  const dive = Float32Array.from({ length: t }, (_, k) => { const s = (k + 0.5) / t; return 0.9 + 0.13 * Math.sin(Math.PI * s) })
  const c: Cell = { warp: COTTON, weft: COTTON, float: 0 }
  // slow thick-and-thin along each yarn
  const wob = Float32Array.from({ length: 512 }, () => (r() - 0.5) * 2)
  for (let j = 0; j < picks; j++) for (let i = 0; i < ends; i++) {
    c.float = 0; cell(i, j, c)
    const float = c.float as Cell['float']
    const up = float === 2 || (float === 0 && ((i + j) & 1) === 0), col = up ? c.warp : c.weft
    const along = up ? j : i, id = up ? i : j, a = (along / 9) | 0, f = along / 9 - a
    const w1 = wob[(id * 37 + a) & 511], w2 = wob[(id * 37 + a + 1) & 511], yarn = (up ? eT[i] : pT[j]) + (w1 + (w2 - w1) * f) * slub
    const tie = float ? (float === 1 ? (i + j * 2) % 4 === 0 : (j + i * 2) % 4 === 0) : false
    for (let b = 0; b < t; b++) {
      const py = j * t + b; if (py >= h) break
      for (let q = 0; q < t; q++) {
        const px = i * t + q; if (px >= w) break
        const s = up ? side[q] * (float && !tie ? 1.03 : dive[b]) : side[b] * (float ? (tie ? dive[q] : 1.04) : dive[q])
        const v = s * yarn, k = (py * w + px) * 4
        d[k] = col[0] * v; d[k + 1] = col[1] * v; d[k + 2] = col[2] * v; d[k + 3] = 255
      }
    }
  }
  g.putImageData(img, x, y)
}

/** Weave a cloth whose colour is already printed on `map`: each thread soaks up the colour under it. */
function loomPrint(g: CanvasRenderingContext2D, map: HTMLCanvasElement, t: number, seed: string, wander = 1) {
  const W = map.width, H = map.height, m = map.getContext('2d')!.getImageData(0, 0, W, H).data, r = seeded(seed + 'w')
  const jx = Float32Array.from({ length: 997 }, () => (r() - 0.5) * 2 * wander), fade = Float32Array.from({ length: 997 }, () => 1 + (r() - 0.5) * 0.13)
  loom(g, (i, j, c) => {
    const n = (i * 31 + j * 57) % 997, x = Math.max(0, Math.min(W - 1, Math.round(i * t + t / 2 + jx[n]))), y = Math.max(0, Math.min(H - 1, Math.round(j * t + t / 2 + jx[(n * 7) % 997])))
    const k = (y * W + x) * 4, f = fade[(n * 3) % 997]
    c.warp = c.weft = [m[k] * f, m[k + 1] * f, m[k + 2] * f]
  }, { t, seed, slub: 0.05 })
}

/** One stitch lying on the cloth: its shadow, the thread, and the light on its back. */
function stitch(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, col: RGB, w: number, sheen = 1) {
  g.lineCap = 'round'
  g.strokeStyle = 'rgba(16,10,24,.42)'; g.lineWidth = w + 0.8; g.beginPath(); g.moveTo(x1 + 0.9, y1 + 1.7); g.lineTo(x2 + 0.9, y2 + 1.7); g.stroke()
  g.strokeStyle = css(col, 0.86 * sheen); g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke()
  g.strokeStyle = css(col, 1.12 * sheen); g.lineWidth = w * 0.42; g.beginPath(); g.moveTo(x1 - 0.4, y1 - 0.6); g.lineTo(x2 - 0.4, y2 - 0.6); g.stroke()
}

/** Running stitch along any line: over, under, over, under. */
function run(g: CanvasRenderingContext2D, p: [number, number][], col: RGB, w: number, on: number, off: number, phase = 0, wob?: () => number) {
  let d = -phase * (on + off), sx = 0, sy = 0, down = false, need = 0
  for (let i = 1; i < p.length; i++) {
    const [ax, ay] = p[i - 1], [bx, by] = p[i], L = Math.hypot(bx - ax, by - ay); let at = 0
    while (at < L) {
      const step = Math.min(L - at, need || 0.0001); at += step; need -= step; d += step
      if (need <= 0) {
        const x = ax + (bx - ax) * (at / L), y = ay + (by - ay) * (at / L)
        if (down) { stitch(g, sx, sy, x, y, col, w); need = off * (wob ? 1 + wob() * 0.3 : 1) } else { sx = x; sy = y; need = on * (wob ? 1 + wob() * 0.22 : 1) }
        down = !down
      }
    }
  }
}

// ---------- motifs, drawn on squared paper the way a weaver plans them ----------
// Only the left half and the middle column are written; the right half is its mirror.
const half = (rows: string[]) => { const w = rows[0].length; return { w: w * 2 - 1, h: rows.length, at: (x: number, y: number) => { const row = rows[y]; if (!row) return '.'; const k = x < w ? x : w * 2 - 2 - x; return row[k] ?? '.' } } }
const SPRIG = half([
  '..........a', '.........aa', '........a.a', '.......a..a', '......a..ba', '.......a..a', '....a...a.a', '...aba...aa', '..ab.ba...a', '...aba.a..a', '....a...a.a', '.a.......aa', 'aba.......a', '.a.aa.....a', '.....aa...a', '...a...aa.a', '..aba....aa', '...a......a', '..........a', '........a.a', '.......aaaa', '........a.a',
])
const BUD = half(['....a', '...aa', '..a.b', '.a.bb', 'a.bbb', '.a.bb', '..a.b', '...aa', '....a', '..a.a', '...aa', '....a'])
const KALKA = half([
  '..............a', '.............aa', '............a.a', '...........a.ba', '..........a.bba', '.........a.bb.a', '........a.bb.ba', '.......a.bb.bba', '......a.bb.bb.a', '.....a.bb.bb.ba', '....a.bb.bb.bba', '....a.bb.bb.bba', '.....a.bb.bb.ba', '......a.bb.bb.a', '.......a.bb.bba', '........a.bb.ba', '.a.......a.bb.a', 'a.a.......a.b.a', '.a.a.......a..a', '..a.aaa.....a.a', '...a...aaa...aa', '....aa....aaa.a', '......aaa....aa', '.........aaa..a', '............aaa',
])
const COIN = half(['...z', '..z.', '.z.z', 'z.zz', '.z.z', '..z.', '...z'])
// a hamsa, the bird of Kanchipuram borders
const HAMSA = [
  '..........zzz.........', '.........zzzzz........', '........zz.zzzz.......', '......zzzzzzzzz.......', '.....zz...zzzzz.......', '...........zzzz.....z.', '...........zzz....zz.z', '..........zzz...zzz.zz', '.........zzz..zzz.zzz.', '........zzzz.zz.zzz.zz', '.......zzzzzzz.zz.zzz.', '......zzzz.zzzzz.zz.z.', '......zzz.zz.zzzzzzz..', '......zzzz.zz.zzzzz...', '.......zzzzz.zzzz.....', '........zzzzzzzz......', '..........zzzz........', '..........z..z........', '.........zz.zz........',
]
const DHARI = [0, 1, 4, 5]   // zari lines, in picks

const weaves: Record<Cloth, (g: CanvasRenderingContext2D) => void> = {
  // Kanchipuram silk: a heavy border in another colour, locked into the body along a row of temple towers.
  kanjivaram(g) {
    const t = 3, foot = 194, zari = mix(TURMERIC, COTTON, 0.1), zari2 = mix(TURMERIC, MADDER, 0.22), body = mix(INDIGO, INDIGO2, 0.45), deep = mix(MADDER, BLACK, 0.12)
    const tooth = (x: number, up: number, base: number, tall: number) => { const u = Math.abs(((x % base) + base) % base - (base - 1) / 2); return up < tall * (1 - Math.floor(u / 1.5) * 1.5 / (base / 2)) }
    loom(g, (i, j, c) => {
      const z = (on: boolean, col = zari) => { if (on) { c.weft = col; c.float = 1 } }
      // body: shot silk, indigo one way and a lighter indigo the other, with a fine check and gold coins
      c.warp = body; c.weft = INDIGO2
      if (i % 20 === 0 || j % 20 === 0) { c.warp = c.weft = mix(INDIGO2, LAC, 0.16) }
      const row = Math.floor((j + 6) / 40), cx = ((i + (row % 2 ? 20 : 0)) % 40 + 40) % 40 - 17, cy = (j + 6) % 40 - 17
      if (cx >= 0 && cx < 7 && cy >= 0 && cy < 7) z(COIN.at(cx, cy) === 'z')
      // the top border, narrow
      if (j < 16) { c.warp = deep; c.weft = MADDER; z(j > 11 && j < 14); z(j === 2 || j === 3 || j === 9); z(j > 4 && j < 8 && (i + j) % 6 < 3) }
      else if (tooth(i, j - 16, 14, 14)) { c.warp = deep; c.weft = MADDER }
      // the bottom border, wide
      const up = foot - 1 - j
      if (up >= 0 && tooth(i + 1, up, 20, 32)) { c.warp = deep; c.weft = MADDER; const u = Math.abs((i + 1) % 20 - 9.5); z(up < 3 && u < 2 || (up > 6 && up < 11 && u < 2.6 - Math.abs(up - 8.5))) }
      if (j >= foot) {
        c.warp = deep; c.weft = MADDER
        const k = j - foot
        if (k < 7) z(DHARI.includes(k))
        else if (k >= 9 && k < 17) { const u = i % 8, v = k - 9; z(Math.abs(u - 3.5) + Math.abs(v - 3.5) < 4.2 && Math.abs(u - 3.5) + Math.abs(v - 3.5) > 1.4) }
        else if (k >= 19 && k < 24) z((k - 19) % 4 < 1 || k === 23)
        else if (k >= 27 && k < 46) { const u = i % 25, flip = Math.floor(i / 25) % 2 === 0; z(HAMSA[k - 27][flip ? u : 21 - u] === 'z') }
        else if (k >= 49 && k < 53) z((k - 49) % 3 < 1)
        else if (k >= 55 && k < 78) { const v = k - 55, chev = (i + Math.abs((v % 12) - 6)) % 12; z(chev > 1, chev > 6 ? zari2 : zari) }
        else if (k >= 80) z(k % 3 !== 0 && k < 85)
      }
    }, { t, seed: 'kanchi', slub: 0.028, gap: 0.8 })
  },

  // Dhaka jamdani: cotton so fine it shows light, with little flowers put in by hand on a slant.
  jamdani(g) {
    const t = 3, sheer = mix(COTTON, RAW, 0.4), under = mix(sheer, BLACK, 0.07)
    loom(g, (i, j, c) => {
      c.warp = sheer; c.weft = COTTON
      if ((i * 7 + j) % 23 === 0) c.weft = under
      const put = (ch: string, a: RGB, b: RGB) => { if (ch === 'a') { c.weft = a; c.float = 1 } else if (ch === 'b') { c.weft = b; c.float = 1 } }
      if (j < 214) {
        // Rows of sprigs climb to the right; a thin line of buds runs between them.
        const s = i + j * 0.5, lane = Math.floor(s / 62), a = ((s % 62) + 62) % 62, b = (((j - lane * 13) % 40) + 40) % 40
        const jy = Math.floor(b) - 9, ox = Math.floor(a - (jy - 11) * 0.5) - 24
        if (jy >= 0 && jy < SPRIG.h && ox >= 0 && ox < SPRIG.w) put(SPRIG.at(ox, jy), lane % 2 ? INDIGO2 : MADDER, lane % 2 ? MADDER : INDIGO2)
        const e = Math.floor(a), f = (((j + lane * 7) % 13) + 13) % 13
        if ((e === 0 || e === 6) && f % 3 !== 2) put('a', MADDER, MADDER)
        if (e > 0 && e < 6 && Math.abs(e - 3) + Math.abs(f - 6) < 3) put('a', INDIGO2, MADDER)
      } else {
        // the paar: a row of tall buds between lines
        const k = j - 214, line = k < 2 || k === 4 || (k > 8 && k < 11) || (k > 45 && k < 48) || k === 50
        if (line) put('a', k === 4 || k === 50 ? INDIGO2 : MADDER, MADDER)
        else if (k > 4 && k < 9) put((i + k) % 6 < 2 ? 'a' : '.', INDIGO2, MADDER)
        else if (k >= 15 && k < 15 + KALKA.h) { const u = i % 34, x = u - 2; if (x >= 0 && x < KALKA.w) put(KALKA.at(x, k - 15), MADDER, INDIGO2) }
        else if (k > 52) { const v = k - 53, u = i % 14; if (v < 12 && u < 9) put(BUD.at(u, v), INDIGO2, MADDER) }
        if (k >= 13 && k < 25) { const u = (i + 17) % 34 - 12; if (u >= 0 && u < 9) put(BUD.at(u, k - 13), INDIGO2, TURMERIC) }
      }
    }, { t, seed: 'dhaka', slub: 0.035, gap: 0.83 })
  },

  // Ikat: the yarn is tied and dyed before it is woven, so every edge is feathered along the thread.
  ikat(g) {
    const t = 4, r = seeded('pochampally'), picks = Math.ceil(CH / t), mid = mix(INDIGO2, COTTON, 0.1)
    // Yarns are tied in small bundles: neighbours slip together, and each one slips a little on its own.
    const slip = Float32Array.from({ length: picks }, () => 0); let b = 0
    for (let j = 0; j < picks; j++) { if (j % 3 === 0) b = (r() - 0.5) * 3.4; slip[j] = b + (r() - 0.5) * 2.6 }
    const bleed = Float32Array.from({ length: 1009 }, () => r())
    const ring = [COTTON, INDIGO2, COTTON, COTTON, INDIGO, INDIGO2, COTTON, INDIGO2, INDIGO2] as RGB[]
    const P = 75, Q = 78
    const dye = (x: number, j: number, n: number): RGB => {
      const q = Math.floor(j / 3) * 3 + 1.5, cx = ((x % P) + P) % P - P / 2, cy = ((q % Q) + Q) % Q - Q / 2, d = Math.abs(cx) / (P / 2) + Math.abs(cy) / (Q / 2)
      const e = (d > 1 ? 2 - d : d) * 9.4 + (bleed[n % 1009] - 0.5) * 0.5
      return d > 1 ? ring[Math.max(0, Math.min(8, Math.floor(e)))] === COTTON ? COTTON : e < 3.2 ? INDIGO : INDIGO2 : ring[Math.max(0, Math.min(8, Math.floor(e)))]
    }
    loom(g, (i, j, c) => {
      const n = i * 13 + j * 71, x = i + slip[j], edge = j < 9 || j > picks - 22
      if (edge) { const k = j < 9 ? 8 - j : j - (picks - 21); c.warp = INDIGO; c.weft = k === 0 || k === 1 || k === 4 ? COTTON : INDIGO; if (j > picks - 14 && j < picks - 6) { c.weft = ((i + Math.round(slip[j])) % 10) < 5 ? COTTON : INDIGO2 } return }
      const col = dye(x, j, n), near = dye(x + (bleed[(n * 3) % 1009] - 0.5) * 3.4, j, n + 5)
      c.weft = mix(col, near, 0.42); c.warp = mix(c.weft, mid, 0.34)
    }, { t, seed: 'ikat', slub: 0.05, gap: 0.8 })
  },

  khadi(g) { homespun(g, true) },
  blank(g) { homespun(g, false) },

  // Ajrakh: pressed on with carved blocks. The white lines are bare cloth, kept from the dye by a paste.
  ajrakh(g) {
    const map = sheet(CW, CH), m = map.getContext('2d')!, r = seeded('ajrakhpur'), P = 200, foot = CH - 96
    m.fillStyle = css(INDIGO); m.fillRect(0, 0, CW, CH)
    const star = (R: number, turn = 0) => { m.beginPath(); for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8 + turn, q = k % 2 ? R * 0.765 : R; m.lineTo(Math.cos(a) * q, Math.sin(a) * q) } m.closePath() }
    const petals = (n: number, r0: number, r1: number, w: number, col: string) => { m.fillStyle = col; for (let k = 0; k < n; k++) { m.save(); m.rotate((k * 2 * Math.PI) / n); m.beginPath(); m.moveTo(r0, 0); m.quadraticCurveTo((r0 + r1) / 2, -w, r1, 0); m.quadraticCurveTo((r0 + r1) / 2, w, r0, 0); m.fill(); m.restore() } }
    const dots = (n: number, rad: number, s: number, col: string, turn = 0) => { m.fillStyle = col; for (let k = 0; k < n; k++) { const a = (k * 2 * Math.PI) / n + turn; m.beginPath(); m.arc(Math.cos(a) * rad, Math.sin(a) * rad, s, 0, 7); m.fill() } }
    const cotton = css(mix(COTTON, RAW, 0.5)), leaf = css(LEAF), indigo = css(INDIGO2), black = css(BLACK)
    const place = (x: number, y: number, draw: () => void, big = 1) => { m.save(); m.translate(x + (r() - 0.5) * 2.4, y + (r() - 0.5) * 2.4); m.rotate((r() - 0.5) * 0.012); m.scale(big, big); draw(); m.restore() }
    for (let y = -1; y < 5; y++) for (let x = -1; x < 4; x++) {
      place(x * P + P / 2, y * P + P * 0.35, () => {       // the eight-point star
        m.lineJoin = 'miter'
        star(76); m.fillStyle = cotton; m.fill(); star(70.5); m.fillStyle = black; m.fill(); star(66); m.fillStyle = cotton; m.fill(); star(62.5); m.fillStyle = leaf; m.fill()
        dots(16, 48, 2.6, cotton, Math.PI / 16)
        m.beginPath(); m.arc(0, 0, 39, 0, 7); m.fillStyle = cotton; m.fill(); m.beginPath(); m.arc(0, 0, 35.5, 0, 7); m.fillStyle = indigo; m.fill()
        petals(8, 7, 34, 11, cotton); petals(8, 11, 28, 6, leaf); petals(8, 20, 34, 3.4, black)
        m.save(); m.rotate(Math.PI / 8); dots(8, 28.5, 2.5, cotton); m.restore()
        m.beginPath(); m.arc(0, 0, 9, 0, 7); m.fillStyle = cotton; m.fill(); m.beginPath(); m.arc(0, 0, 5, 0, 7); m.fillStyle = black; m.fill()
      }, P / 150)
      place(x * P + P, y * P + P * 0.85, () => {                  // the cross left between four stars
        petals(4, 6, 50, 17, cotton); petals(4, 10, 44, 11, indigo); petals(4, 15, 37, 5, cotton)
        m.save(); m.rotate(Math.PI / 4); petals(4, 5, 25, 9, cotton); petals(4, 9, 21, 4.6, leaf); m.restore()
        m.beginPath(); m.arc(0, 0, 8, 0, 7); m.fillStyle = cotton; m.fill(); m.beginPath(); m.arc(0, 0, 4.4, 0, 7); m.fillStyle = leaf; m.fill()
      }, P / 150)
    }
    // the border: pipes and beads
    m.fillStyle = cotton; m.fillRect(0, foot, CW, 5); m.fillStyle = black; m.fillRect(0, foot + 5, CW, 100); m.fillStyle = cotton; m.fillRect(0, foot + 12, CW, 3)
    for (let x = 0; x < CW; x += 20) { place(x + 10, foot + 27, () => { m.fillStyle = cotton; m.beginPath(); m.arc(0, 0, 7, 0, 7); m.fill(); m.fillStyle = leaf; m.beginPath(); m.arc(0, 0, 4, 0, 7); m.fill() }) }
    m.fillStyle = cotton; m.fillRect(0, foot + 39, CW, 3); m.fillStyle = leaf; m.fillRect(0, foot + 45, CW, 38)
    for (let x = 0; x < CW; x += 50) place(x + 25, foot + 64, () => { petals(2, 2, 22, 13, cotton); petals(2, 6, 17, 7, indigo); m.save(); m.rotate(Math.PI / 2); petals(2, 2, 17, 8, cotton); m.restore() })
    m.fillStyle = cotton; m.fillRect(0, foot + 84, CW, 4)
    // blocks never take the dye evenly
    for (let k = 0; k < 130; k++) { m.fillStyle = `rgba(${k % 2 ? '245,243,236' : '12,12,30'},${0.02 + r() * 0.035})`; m.beginPath(); m.ellipse(r() * CW, r() * CH, 20 + r() * 70, 14 + r() * 50, r() * 3, 0, 7); m.fill() }
    loomPrint(g, map, 3, 'ajrakh', 0.7)
  },

  // Phulkari: silk floss darned from the back in long flat stitches. Turn the stitch and the light turns with it.
  phulkari(g) {
    const r = seeded('patiala'), pink = mix(LAC, MADDER, 0.16)
    loom(g, (_i, _j, c) => { c.warp = pink; c.weft = LAC }, { t: 4, seed: 'khaddar', slub: 0.08 })
    const P = 150, gold2 = mix(TURMERIC, MADDER, 0.2), foot = CH - 92
    type Patch = { id: number; h: boolean; col: RGB } | null
    const at = (x: number, y: number): Patch => {
      if (y > foot) {
        const k = y - foot
        if (k < 6 || (k > 78)) return null
        if (k < 16 || k > 68) return { id: 9000 + Math.floor(x / 24), h: false, col: Math.floor(x / 24) % 2 ? COTTON : TURMERIC }
        if (k < 21 || k > 63) return null
        const u = ((x % 50) + 50) % 50 - 25, v = k - 42, d = Math.abs(u) / 25 + Math.abs(v) / 21
        if (Math.abs(d - 1) < 0.07) return null
        return d < 1 ? (d < 0.42 ? { id: 7000 + Math.floor(x / 50), h: false, col: INDIGO2 } : { id: 8000 + Math.floor(x / 25) * 2 + (v > 0 ? 1 : 0), h: u * v > 0, col: COTTON }) : { id: 6000 + Math.floor((x + 25) / 50) * 2 + (v > 0 ? 1 : 0), h: true, col: TURMERIC }
      }
      // two sets of diamonds that fill the cloth between them
      const ax = Math.round(x / P), ay = Math.round(y / P); let dx = x - ax * P, dy = y - ay * P, set = 0, m = ax, n = ay
      if (Math.abs(dx) + Math.abs(dy) > P / 2) { m = Math.floor(x / P); n = Math.floor(y / P); dx = x - (m + 0.5) * P; dy = y - (n + 0.5) * P; set = 1 }
      const d = Math.abs(dx) + Math.abs(dy), k = Math.floor((P / 2 - d) / 14.6), inR = (P / 2 - d) % 14.6
      if (inR < 3.4 || Math.abs(dx) < 1.7 || Math.abs(dy) < 1.7) return null
      const quad = (dx > 0 ? 1 : 0) + (dy > 0 ? 2 : 0), flip = (k + set) % 2 === 0
      // one patch in another colour, left on purpose: the maker's guard against a perfect, enviable cloth
      const odd = set === 1 && m === 3 && n === 3 && k === 1 && quad === 1
      const col = odd ? LEAF : set ? [TURMERIC, gold2, COTTON, TURMERIC, MADDER][k] : [COTTON, TURMERIC, TURMERIC, COTTON, INDIGO2][k]
      return { id: (m + 9) * 4000 + (n + 9) * 80 + set * 40 + k * 4 + quad, h: (quad === 0 || quad === 3) === flip, col: col ?? TURMERIC }
    }
    const step = 3.1
    for (const across of [true, false]) {
      const A = across ? CH : CW, B = across ? CW : CH
      for (let a = 1; a < A; a += step) {
        let from = 0, was = null as Patch
        for (let b = 0; b <= B; b += 1.5) {
          const p = b >= B ? null : across ? at(b, a) : at(a, b), now = p && p.h === across ? p : null
          if (now?.id === was?.id) continue
          if (was && b - from > 3) {
            const col = mix(was.col, r() < 0.5 ? COTTON : MADDER, r() * 0.09), s = (across ? 0.84 : 1.07) + (r() - 0.5) * 0.08, w = 3
            if (across) stitch(g, from + 1.4, a, b - 1.6, a, col, w, s); else stitch(g, a, from + 1.4, a, b - 1.6, col, w, s)
          }
          was = now; from = b
        }
      }
    }
  },

  // Kantha: old cloth layered and held together by nothing but running stitch, ripples of it round a lotus.
  kantha(g) {
    const r = seeded('birbhum'), wob = () => (r() - 0.5) * 2, base = mix(MADDER, BLACK, 0.06), cx = 316, cy = 566, R = 142
    loom(g, (_i, _j, c) => { c.warp = base; c.weft = mix(MADDER, base, 0.5) }, { t: 4, seed: 'sari', slub: 0.05, gap: 0.82 })
    const lotus = (rad: number, n: number, deep: number, turn = 0): [number, number][] => { const p: [number, number][] = []; for (let k = 0; k <= 360; k += 1.5) { const a = (k * Math.PI) / 180, s = Math.abs(Math.sin((n * (a + turn)) / 2)), q = rad * (1 - deep + deep * s ** 0.62); p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]) } return p }
    const inset = 30
    // the ripples: each one repeats the lotus a little more softly
    g.save(); g.beginPath(); g.rect(inset + 16, inset, CW - inset * 2 - 16, CH - inset * 2); g.clip()
    for (let k = 0, q = R + 13; q < 720; k++, q += 9.4) {
      const p = lotus(q, 12, Math.max(0.012, 0.16 - k * 0.011))
      g.strokeStyle = 'rgba(40,4,14,.2)'; g.lineWidth = 3.4; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x + 0.5, y + 1.6) : g.moveTo(x, y))); g.stroke()   // the pucker each row leaves
      run(g, p, k % 9 === 4 ? TURMERIC : k % 9 === 8 ? INDIGO2 : mix(COTTON, MADDER, 0.05), 2.5, 9.5, 7, (k % 2) * 0.5, wob)
    }
    g.restore()
    // the lotus: petals filled with rows that follow their own outline
    const petal = (a: number, r0: number, r1: number, w: number, cols: RGB[], gap: number) => {
      const ux = Math.cos(a), uy = Math.sin(a)
      const line = (sh: number): [number, number][] => { const p: [number, number][] = []; const A = r0 + sh * 1.1, B = r1 - sh * 1.7, W = w - sh; if (B - A < 8 || W < 1.5) return p; for (let s = 0; s <= 40; s++) { const f = s / 20, side = f <= 1 ? 1 : -1, u = f <= 1 ? f : 2 - f, l = A + (B - A) * u, h = W * Math.sin(Math.PI * u ** 1.25) ** 0.8 * side; p.push([cx + ux * l - uy * h, cy + uy * l + ux * h]) } return p }
      const o = line(-2); g.fillStyle = css(cols[0], 1, 0.94); g.beginPath(); o.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill()
      for (let s = 0, k = 1; s < w; s += gap, k++) run(g, line(s), cols[1 + (k % (cols.length - 1))], 2.4, 7.4, 4, (k % 2) * 0.5, wob)
    }
    const skin = mix(MADDER, BLACK, 0.3), pale = mix(COTTON, LAC, 0.12)
    for (let k = 0; k < 12; k++) petal(((k + 0.5) * Math.PI) / 6, 62, R + 2, 34, [skin, COTTON, pale], 6)
    for (let k = 0; k < 12; k++) petal((k * Math.PI) / 6, 40, R - 26, 26, [mix(INDIGO2, BLACK, 0.2), TURMERIC, COTTON], 5.6)
    for (let k = 0; k < 8; k++) petal((k * Math.PI) / 4, 16, 66, 17, [mix(MADDER, LAC, 0.3), COTTON, TURMERIC], 5)
    for (let q = 4; q < 20; q += 4.6) run(g, lotus(q, 1, 0), q > 14 ? INDIGO2 : TURMERIC, 2.6, 5, 2.6, 0, wob)
    // the edge: straight rows and a line of small peaks
    for (const [k, col] of [[0, COTTON], [8, TURMERIC], [30, COTTON]] as const) { const a = 10 + k, l = 52 + k * 0.6; run(g, [[l, a], [CW - a, a], [CW - a, CH - a], [l, CH - a], [l, a]], col, 2.7, 10, 6, 0, wob) }
    for (let x = 72; x < CW - 40; x += 22) for (const y of [33, CH - 33]) { const s = y < 100 ? 1 : -1; stitch(g, x, y - 7 * s, x + 9, y + 4 * s, INDIGO2, 2.6); stitch(g, x + 11, y + 4 * s, x + 20, y - 7 * s, COTTON, 2.6) }
    for (let y = 52; y < CH - 40; y += 22) { stitch(g, CW - 26, y, CW - 37, y + 9, INDIGO2, 2.6); stitch(g, CW - 37, y + 11, CW - 26, y + 20, COTTON, 2.6) }
  },
}

/** Khadi: yarn spun by hand, so no two threads are the same thickness. */
function homespun(g: CanvasRenderingContext2D, stripe: boolean) {
  const t = 5, r = seeded(stripe ? 'wardha' : 'undyed'), base = stripe ? mix(COTTON, RAW, 0.75) : mix(RAW, BLACK, 0.075), dusk = mix(base, hex('#8a7a5a'), 0.2)
  const tint = Float32Array.from({ length: 700 }, () => r() ** 2)
  loom(g, (i, j, c) => {
    c.warp = mix(base, dusk, tint[i % 350]); c.weft = mix(base, dusk, tint[350 + (j % 350)])
    if (stripe) { const k = i - 90; if (k >= 0 && k < 9) c.warp = MADDER; else if (k === 11 || k === 12) c.warp = INDIGO2; else if (k === -3) c.warp = MADDER }
  }, { t, seed: stripe ? 'khadi' : 'blank', slub: 0.1, gap: 0.7 })
  // slubs: places where the spinner's hand let the yarn run thick
  for (let k = 0; k < 150; k++) {
    const flat = r() < 0.62, x = r() * CW, y = r() * CH, L = 26 + r() * 90, w = 3 + r() * 3.4, snap = (v: number) => Math.round(v / t) * t + t / 2
    const x1 = flat ? x : snap(x), y1 = flat ? snap(y) : y, x2 = flat ? x + L : x1, y2 = flat ? y1 : y + L
    if (stripe && !flat && x1 > 430 && x1 < 530) continue
    if (stripe && flat && x2 > 430 && x1 < 530) continue
    const n = Math.round(L / 5); g.lineCap = 'round'
    for (let s = 0; s < n; s++) { const u = s / n, th = w * Math.sin(Math.PI * u) ** 0.6; if (th < 0.6) continue; const ax = x1 + (x2 - x1) * u, ay = y1 + (y2 - y1) * u, f = 5; g.strokeStyle = css(dusk, 0.82, 0.5); g.lineWidth = th + 1.6; g.beginPath(); g.moveTo(ax, ay + 1); g.lineTo(ax + (flat ? f : 0), ay + 1 + (flat ? 0 : f)); g.stroke(); g.strokeStyle = css(base, s % 2 ? 1.05 : 0.99); g.lineWidth = th; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + (flat ? f : 0), ay + (flat ? 0 : f)); g.stroke() }
  }
  // flecks of seed left in the cotton
  for (let k = 0; k < 70; k++) { g.fillStyle = css(hex('#7a6440'), 1, 0.25 + r() * 0.4); g.beginPath(); g.ellipse(r() * CW, r() * CH, 0.8 + r() * 1.5, 0.7 + r() * 0.7, r() * 3, 0, 7); g.fill() }
}

function sheet(w: number, h: number) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }

/** The cotton label, sewn on with a running stitch. */
function sewLabel(g: CanvasRenderingContext2D, cloth: Cloth) {
  const b = labelBox(cloth), r = seeded('label' + cloth), lab = sheet(b.w, b.h), l = lab.getContext('2d')!
  loom(l, (_i, _j, c) => { c.warp = c.weft = mix(COTTON, RAW, 0.5) }, { t: 2, seed: 'label' + cloth, slub: 0.02, gap: 0.86 })
  // cut a hair off square, with a few loose ends
  const j = () => (r() - 0.5) * 3, pts: [number, number][] = [[2 + j(), 2 + j()], [b.w / 2, 2 + j()], [b.w - 2 + j(), 2 + j()], [b.w - 2 + j(), b.h / 2], [b.w - 2 + j(), b.h - 2 + j()], [b.w / 2, b.h - 2 + j()], [2 + j(), b.h - 2 + j()], [2 + j(), b.h / 2]]
  const path = () => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(b.x + x, b.y + y) : g.moveTo(b.x + x, b.y + y))); g.closePath() }
  g.save(); g.shadowColor = 'rgba(14,8,26,.5)'; g.shadowBlur = 9; g.shadowOffsetX = 1.5; g.shadowOffsetY = 4.5; g.fillStyle = css(COTTON); path(); g.fill(); g.restore()
  g.save(); path(); g.clip(); g.drawImage(lab, b.x, b.y); g.restore()
  const sew = { kanjivaram: MADDER, kantha: INDIGO2, ajrakh: LEAF, phulkari: LAC, ikat: INDIGO2, khadi: MADDER, jamdani: MADDER, blank: BLACK }[cloth], q = 12, wob = () => (r() - 0.5) * 1.6
  const edge: [number, number][] = [[b.x + q, b.y + q], [b.x + b.w - q, b.y + q], [b.x + b.w - q, b.y + b.h - q], [b.x + q, b.y + b.h - q], [b.x + q, b.y + q]]
  g.strokeStyle = 'rgba(60,50,60,.12)'; g.lineWidth = 5; g.strokeRect(b.x + q, b.y + q + 1, b.w - q * 2, b.h - q * 2)
  run(g, edge, sew, 3, 11, 7.5, 0, wob)
}

/** The board under the cloth: a pressed groove beside the spine, and edges that turn away from the light. */
function board(g: CanvasRenderingContext2D) {
  const band = (x: number, w: number, stops: [number, string][]) => { const k = g.createLinearGradient(x, 0, x + w, 0); stops.forEach(([s, c]) => k.addColorStop(s, c)); g.fillStyle = k; g.fillRect(x, 0, w, CH) }
  band(0, 30, [[0, 'rgba(10,8,24,.34)'], [0.35, 'rgba(10,8,24,.04)'], [0.6, 'rgba(255,255,255,.1)'], [1, 'rgba(255,255,255,.02)']])
  band(30, 24, [[0, 'rgba(10,8,24,.06)'], [0.3, 'rgba(10,8,24,.5)'], [0.5, 'rgba(10,8,24,.42)'], [0.74, 'rgba(255,255,255,.16)'], [1, 'rgba(255,255,255,0)']])
  band(CW - 9, 9, [[0, 'rgba(10,8,24,0)'], [0.5, 'rgba(255,255,255,.12)'], [1, 'rgba(10,8,24,.3)']])
  const v = g.createLinearGradient(0, 0, 0, CH); v.addColorStop(0, 'rgba(255,255,255,.2)'); v.addColorStop(0.012, 'rgba(255,255,255,0)'); v.addColorStop(0.985, 'rgba(10,8,24,0)'); v.addColorStop(1, 'rgba(10,8,24,.32)'); g.fillStyle = v; g.fillRect(0, 0, CW, CH)
}

const done = new Map<string, HTMLCanvasElement>()
/** The finished cloth as a canvas, 600 by 840. Same cloth in, same cloth out; painted once and kept.
 *  `bare` leaves off the label and the book's board, for using the cloth anywhere else. */
export function clothPattern(cloth: Cloth, bare = false): HTMLCanvasElement {
  const key = cloth + (bare ? '-bare' : ''), had = done.get(key); if (had) return had
  const c = sheet(CW, CH), g = c.getContext('2d', { willReadFrequently: true })!
  if (bare) weaves[cloth](g); else { g.drawImage(clothPattern(cloth, true), 0, 0); sewLabel(g, cloth); board(g) }
  done.set(key, c)
  return c
}

// Painting a cloth takes a few hundredths of a second, so covers queue up: whoever is asked for first goes first.
const queue: (() => void)[] = []; let busy = false
const next = () => { const job = queue.shift(); if (!job) { busy = false; return } job(); setTimeout(next, 12) }
const later = (job: () => void) => { queue.push(job); if (!busy) { busy = true; setTimeout(next, 0) } }

/** Cloth copied into a canvas at the size it is shown, so the weave stays crisp. from/to pick a slice across, 0 to 1. */
export function ClothCanvas({ cloth, bare, from = 0, to = 1, className, now }: { cloth: Cloth; bare?: boolean; from?: number; to?: number; className?: string; now?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const cv = ref.current!; let gone = false, w0 = 0
    if (now) cv.style.transition = 'none'
    const paint = () => {
      if (gone) return
      const w = Math.min(CW * (to - from), Math.round(cv.offsetWidth * Math.min(2.5, devicePixelRatio || 1))), h = Math.min(CH, Math.round(cv.offsetHeight * Math.min(2.5, devicePixelRatio || 1)))
      if (!w || !h || w === w0) return
      w0 = w; cv.width = w; cv.height = h
      const g = cv.getContext('2d')!; g.imageSmoothingQuality = 'high'
      g.drawImage(clothPattern(cloth, bare), from * CW, 0, (to - from) * CW, CH, 0, 0, w, h); cv.dataset.ready = ''
    }
    if (now) paint(); else later(paint)
    const ro = new ResizeObserver(paint); ro.observe(cv)
    return () => { gone = true; ro.disconnect() }
  }, [cloth, bare, from, to, now])
  return <canvas ref={ref} className={className} aria-hidden="true" />
}

// ---------- the title on the label ----------
const measured = new Map<string, number>()
let ruler: HTMLSpanElement | null = null
/** Width of some text in the label's type at 100px. */
function widthOf(s: string) {
  const had = measured.get(s); if (had !== undefined) return had
  if (!ruler) { ruler = document.createElement('span'); ruler.className = 'cv-ruler'; document.body.append(ruler) }
  ruler.textContent = s; const w = ruler.getBoundingClientRect().width; measured.set(s, w); return w
}
/** Breaks a title so it can be set as large as the label allows. */
function setTitle(text: string, w: number, h: number) {
  const hindi = /[\u0900-\u097f]/.test(text), lead = hindi ? 1.16 : 0.9, words = text.trim().split(/\s+|(?<=-)/).filter(Boolean)
  let best = { size: 0, lines: [text], lead }
  const cuts = Math.min(1 << Math.max(0, words.length - 1), 2048)
  for (let m = 0; m < cuts; m++) {
    const lines: string[] = [words[0] ?? '']
    for (let i = 1; i < words.length; i++) if (m & (1 << (i - 1))) lines.push(words[i]); else { const a = lines[lines.length - 1]; lines[lines.length - 1] = a + (a.endsWith('-') ? '' : ' ') + words[i] }
    if (lines.length > 5) continue
    const size = Math.min((w / Math.max(...lines.map(widthOf), 1)) * 100, h / (lines.length * lead), 118)
    if (size > best.size + 0.5) best = { size, lines, lead }
  }
  return best
}
const letters = (s: string) => { const S = (Intl as unknown as { Segmenter?: new (l: string, o: object) => { segment(s: string): Iterable<{ segment: string }> } }).Segmenter; return S ? [...new S('hi', { granularity: 'grapheme' }).segment(s)].map((x) => x.segment) : [...s] }

let typeIn = false   // the label's type has loaded once
/** The title, stitched on. When it changes, the old one is unpicked and the new one is sewn in. `live` sews letter by letter. */
export function StitchedTitle({ text, cloth, live }: { text: string; cloth: Cloth; live?: boolean }) {
  const b = labelBox(cloth), [ready, setReady] = useState(typeIn), [sew, setSew] = useState(!typeIn), [old, setOld] = useState<string | null>(null), last = useRef(text)
  useEffect(() => { if (typeIn) return; let on = true; Promise.all([document.fonts.load('800 40px Anek', 'Aa'), document.fonts.load('800 40px Anek', 'अ')]).then(() => { if (!typeIn) measured.clear(); typeIn = true; if (on) setReady(true) }); return () => { on = false } }, [])
  useEffect(() => { if (last.current === text) return; const was = last.current; last.current = text; if (live) return; setSew(true); setOld(was); const t = setTimeout(() => setOld(null), 420); return () => clearTimeout(t) }, [text, live])
  const set = (s: string) => setTitle(s, b.w - 56, b.h - 50)
  const now = useMemo(() => set(text || ' '), [text, cloth, ready]), was = useMemo(() => (old ? set(old) : null), [old, ready])
  const draw = (t: ReturnType<typeof setTitle>, cls: string, split?: boolean) => {
    const H = t.lines.length * t.lead * t.size, y0 = b.y + b.h / 2 - H / 2 + t.size * (t.lead > 1 ? 0.86 : 0.8)
    let n = 0
    return <g className={cls} key={cls + (split ? '' : t.lines.join('|'))} style={{ fontSize: t.size }}>{t.lines.map((l, i) => <text key={i} x={b.x + b.w / 2} y={y0 + i * t.lead * t.size} textAnchor="middle">{split ? letters(l).map((ch) => <tspan key={n++ + ch} className="cv-letter">{ch}</tspan>) : l}</text>)}</g>
  }
  return <svg className="cv-title" viewBox={`0 0 ${CW} ${CH}`} aria-hidden="true">{was && draw(was, 'cv-unpick')}{text.trim() && draw(now, live ? 'cv-live' : !ready ? 'cv-wait' : sew ? 'cv-sewn' : 'cv-set', live)}</svg>
}

/** A cloth-bound book. Give it --cw (its width) from outside; everything else follows from that.
 *  shelf: a solid book with a spine, pages and a front board that can swing open (put .is-open on a parent, then turn .cv-board on its left edge). small: just the front. */
export function Cover({ book, size = 'shelf', lang = 'en', title, now, className = '' }: { book: { title: string; titleHi: string; cloth: Cloth }; size?: 'shelf' | 'small'; lang?: 'en' | 'hi'; title?: string; now?: boolean; className?: string }) {
  const text = title ?? (lang === 'hi' ? book.titleHi : book.title), style = { '--dye': clothDye[book.cloth] } as CSSProperties
  if (size === 'small') return <span className={`cv cv-small ${className}`} style={style}><ClothCanvas cloth={book.cloth} className="cv-cloth" now={now} /><StitchedTitle text={text} cloth={book.cloth} /></span>
  return (
    <div className={`cv ${className}`} style={style}>
      <i className="cv-shade" />
      <i className="cv-back" />
      <i className="cv-fore" />
      <div className="cv-spine"><ClothCanvas cloth={book.cloth} bare from={0.02} to={0.14} /></div>
      <i className="cv-page" />
      <div className="cv-board">
        <div className="cv-front"><ClothCanvas cloth={book.cloth} className="cv-cloth" now={now} /><StitchedTitle text={text} cloth={book.cloth} live={title !== undefined} /></div>
        <i className="cv-inside" />
      </div>
    </div>
  )
}
