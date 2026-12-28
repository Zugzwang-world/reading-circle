// The stall's covers: each book's cloth with a large cotton label sewn on, painted once, small, one book at a time.
// Six books wear cloths the shared set does not have; they are the shared cloths dipped in other dyes.
import { memo, useEffect, useState } from 'react'
import { CH, CW, clothPattern, labelBox } from '../art/covers'
import { cloth, inTurn } from '../art/more-cloth'

type V3 = [number, number, number]
const hex = (h: string): V3 => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255] }
const sheet = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }

/** Three of a cloth's colours are told what to become, and every shade between them follows. */
const dips: Record<string, [base: string, from: [string, string, string], to: [string, string, string]]> = {
  redmadras: ['madras', ['#3f7a4e', '#b8323a', '#f2b01e'], ['#a44a1d', '#5f1a22', '#f4a73c']],
  greenleheriya: ['leheriya', ['#f2b01e', '#b8323a', '#f5f3ec'], ['#4f8a45', '#1d4d3a', '#eef0d8']],
  nightbandhani: ['bandhani', ['#b9571f', '#f2b01e', '#f5f3ec'], ['#1d2450', '#a9bbe8', '#f5f3ec']],
  bluephulkari: ['phulkari', ['#d2447a', '#f2b01e', '#f5f3ec'], ['#1f6d8e', '#f5f3ec', '#f2b01e']],
  brasskanjivaram: ['kanjivaram', ['#232a63', '#f2b01e', '#b8323a'], ['#3a2a1c', '#d3a84c', '#1d5a58']],
  rosejamdani: ['jamdani', ['#f5f3ec', '#b8323a', '#232a63'], ['#f0d3cf', '#8a2449', '#2f5d3f']],
}
const mine = new Map<string, HTMLCanvasElement>()
function dipped(name: string) {
  let out = mine.get(name); if (out) return out
  const [base, from, to] = dips[name], [a, b, c] = from.map(hex), T = to.map(hex), src = cloth(base)
  const cross = (u: V3, v: V3): V3 => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  const bc = cross(b, c), ca = cross(c, a), ab = cross(a, b), det = a[0] * bc[0] + a[1] * bc[1] + a[2] * bc[2]
  const m = [0, 1, 2].map((k) => [0, 1, 2].map((j) => (T[0][k] * bc[j] + T[1][k] * ca[j] + T[2][k] * ab[j]) / det))
  out = sheet(CW, CH)
  const g = out.getContext('2d')!, img = src.getContext('2d')!.getImageData(0, 0, CW, CH), d = img.data
  for (let i = 0; i < d.length; i += 4) { const r = d[i], q = d[i + 1], u = d[i + 2]; d[i] = m[0][0] * r + m[0][1] * q + m[0][2] * u; d[i + 1] = m[1][0] * r + m[1][1] * q + m[1][2] * u; d[i + 2] = m[2][0] * r + m[2][1] * q + m[2][2] * u }
  g.putImageData(img, 0, 0); mine.set(name, out); return out
}
const bare = (name: string) => (dips[name] ? dipped(name) : cloth(name))

/** Where the label sits, in a 600 by 840 cover: large, so a title can be read on a small book. */
export const LABEL = { x: 76, y: 112, w: 466, h: 392 }

function front(name: string) {
  const out = sheet(CW, CH), g = out.getContext('2d')!
  g.drawImage(bare(name), 0, 0)
  const L = LABEL, from = labelBox('khadi'), k = 4
  g.save(); g.shadowColor = 'rgba(14,8,26,.55)'; g.shadowBlur = 14; g.shadowOffsetX = 2; g.shadowOffsetY = 7; g.fillStyle = '#f5f3ec'; g.fillRect(L.x + 2, L.y + 2, L.w - 4, L.h - 4); g.restore()
  g.drawImage(clothPattern('khadi'), from.x + k, from.y + k, from.w - k * 2, from.h - k * 2, L.x, L.y, L.w, L.h)
  const band = (x: number, w: number, stops: [number, string][]) => { const s = g.createLinearGradient(x, 0, x + w, 0); stops.forEach(([a, c]) => s.addColorStop(a, c)); g.fillStyle = s; g.fillRect(x, 0, w, CH) }
  band(0, 30, [[0, 'rgba(10,8,24,.34)'], [0.35, 'rgba(10,8,24,.04)'], [0.6, 'rgba(255,255,255,.1)'], [1, 'rgba(255,255,255,.02)']])
  band(30, 24, [[0, 'rgba(10,8,24,.06)'], [0.3, 'rgba(10,8,24,.5)'], [0.5, 'rgba(10,8,24,.42)'], [0.74, 'rgba(255,255,255,.16)'], [1, 'rgba(255,255,255,0)']])
  band(CW - 9, 9, [[0, 'rgba(10,8,24,0)'], [0.5, 'rgba(255,255,255,.12)'], [1, 'rgba(10,8,24,.3)']])
  return out
}

const kept = new Map<string, Promise<string>>(), ready = new Map<string, string>()
/** `now` paints at once, for the book in the reader's hand; the shelf's covers take their turns. */
function coverUrl(name: string, w: number, now: boolean): Promise<string> {
  const key = name + w; let p = kept.get(key)
  if (!p) kept.set(key, (p = new Promise((done) => (now ? (job: () => void) => void setTimeout(job, 30) : inTurn)(() => {
    const c = sheet(w, Math.round(w * 1.4)), g = c.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.drawImage(front(name), 0, 0, c.width, c.height)
    c.toBlob((b) => { const u = b ? URL.createObjectURL(b) : ''; ready.set(key, u); done(u) }, 'image/webp', 0.92)
  }))))
  return p
}
function useCover(name: string, w: number, now: boolean) {
  const key = name + w, [got, set] = useState({ key, u: ready.get(key) })
  useEffect(() => { let on = true; coverUrl(name, w, now).then((u) => on && set({ key: name + w, u })); return () => { on = false } }, [name, w, now])
  return got.key === key && got.u ? got.u : ready.get(key)
}

// ---------- the title on the label ----------
let ruler: HTMLSpanElement | null = null
const measured = new Map<string, number>()
function widthOf(s: string) {
  const had = measured.get(s); if (had !== undefined) return had
  if (!ruler) { ruler = document.createElement('span'); ruler.className = 'bs-ruler'; document.body.append(ruler) }
  ruler.textContent = s; const w = ruler.getBoundingClientRect().width; measured.set(s, w); return w
}
/** Breaks a title so it can be set as large as the label allows. */
function setTitle(text: string) {
  const hindi = /[\u0900-\u097f]/.test(text), lead = hindi ? 1.18 : 0.92, words = text.trim().split(/\s+|(?<=-)/).filter(Boolean)
  const W = LABEL.w - 64, H = LABEL.h - 60
  let best = { size: 0, lines: [text], lead }
  for (let m = 0; m < 1 << (words.length - 1); m++) {
    const lines = [words[0]]
    for (let i = 1; i < words.length; i++) if (m & (1 << (i - 1))) lines.push(words[i]); else { const a = lines[lines.length - 1]; lines[lines.length - 1] = a + (a.endsWith('-') ? '' : ' ') + words[i] }
    if (lines.length > 5) continue
    const size = Math.min((W / Math.max(...lines.map(widthOf), 1)) * 100, H / (lines.length * lead), 138)
    if (size > best.size + 0.5) best = { size, lines, lead }
  }
  return best
}
let typed = false
function useType() {
  const [ok, set] = useState(typed)
  useEffect(() => { if (typed) { set(true); return } let on = true; Promise.all([document.fonts.load('800 40px Anek', 'Aa'), document.fonts.load('800 40px Anek', 'अ')]).then(() => { if (!typed) measured.clear(); typed = true; if (on) set(true) }); return () => { on = false } }, [])
  return ok
}
const Title = ({ text }: { text: string }) => {
  const ok = useType(); if (!ok) return null
  const t = setTitle(text), H = t.lines.length * t.lead * t.size, y0 = LABEL.y + LABEL.h / 2 - H / 2 + t.size * (t.lead > 1 ? 0.86 : 0.78)
  return <svg className="bs-title" viewBox={`0 0 ${CW} ${CH}`} aria-hidden="true">{t.lines.map((l, i) => <text key={i} x={LABEL.x + LABEL.w / 2} y={y0 + i * t.lead * t.size} textAnchor="middle" style={{ fontSize: t.size }}>{l}</text>)}</svg>
}

const label = { left: `${(LABEL.x / CW) * 100}%`, top: `${(LABEL.y / CH) * 100}%`, width: `${(LABEL.w / CW) * 100}%`, height: `${(LABEL.h / CH) * 100}%` }
const SHELF = 260
/** The front of a book. The label and title are there at once; the cloth comes in behind them when it is painted. */
export const Face = memo(({ name, title, dye, big }: { name: string; title: string; dye: string; big?: boolean }) => {
  const u = useCover(name, big ? 520 : SHELF, !!big), shown = u ?? (big ? ready.get(name + SHELF) : undefined)
  return (
    <span className="bs-face" style={{ background: dye }}>
      {shown ? <img src={shown} alt="" draggable={false} /> : <i className="bs-blank" style={label} />}
      <Title text={title} />
    </span>
  )
})
