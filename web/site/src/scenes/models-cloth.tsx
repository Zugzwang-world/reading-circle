// Things the junction and the signal are both sewn from: the size of the stage, a piece of cloth with a hem,
// a line of thread with sleepers under it, a path a wagon can be placed on, and a signal house. All in rem.
import { memo, useLayoutEffect, useRef, useState } from 'react'
import { rand } from '../play/time'
import './models.css'

/** The scene's own width and height in rem, and where the track runs. */
export function useStage() {
  const ref = useRef<HTMLDivElement>(null)
  const read = (el?: HTMLElement | null) => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
    const w = (el?.clientWidth || innerWidth) / rem, h = (el?.clientHeight || innerHeight) / rem
    return { w, h, seam: h * 0.88 }
  }
  const [s, set] = useState(() => read())
  useLayoutEffect(() => {
    const el = ref.current!, f = () => set((o) => { const n = read(el); return Math.abs(n.w - o.w) + Math.abs(n.h - o.h) < 0.05 ? o : n })
    f(); const watch = new ResizeObserver(f); watch.observe(el); addEventListener('resize', f)
    return () => { watch.disconnect(); removeEventListener('resize', f) }
  }, [])
  return { ref, ...s }
}

export type P = [number, number]
/** A straight run to a point, or a bend: two handles and the end. */
export type Seg = [P] | [P, P, P]
export interface Route { d: string; total: number; at: (s: number) => { x: number; y: number; a: number }; near: (p: P) => number }
export function route(from: P, segs: Seg[]): Route {
  let d = `M${from[0]} ${from[1]}`, cur = from
  const pts: P[] = [from], len = [0]
  const push = (p: P) => { const q = pts[pts.length - 1]; len.push(len[len.length - 1] + Math.hypot(p[0] - q[0], p[1] - q[1])); pts.push(p) }
  for (const s of segs) {
    if (s.length === 1) { d += `L${s[0][0]} ${s[0][1]}`; push(s[0]); cur = s[0] }
    else {
      const [b, c, e] = s, a = cur; d += `C${b} ${c} ${e}`
      for (let i = 1; i <= 16; i++) { const u = i / 16, v = 1 - u; push([0, 1].map((k) => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * e[k]) as P) }
      cur = e
    }
  }
  const total = len[len.length - 1]
  const at = (s: number) => {
    const q = Math.max(0, Math.min(total, s)); let i = 1
    while (i < len.length - 1 && len[i] < q) i++
    const a = pts[i - 1], b = pts[i], u = (q - len[i - 1]) / (len[i] - len[i - 1] || 1)
    return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, a: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI }
  }
  const near = (p: P) => {
    let best = 1e9, s = 0
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)))
      const far = Math.hypot(a[0] + dx * u - p[0], a[1] + dy * u - p[1])
      if (far < best - 1e-6) { best = far; s = len[i - 1] + (len[i] - len[i - 1]) * u }
    }
    return s
  }
  return { d, total, at, near }
}

/** A line of the junction: sleepers stitched underneath, a twisted thread for the rail. `p` is how much is sewn in. */
export const Yarn = ({ d, dye, p = 1, w = 0.46, bed = true, dim = 1 }: { d: string; dye: string; p?: number; w?: number; bed?: boolean; dim?: number }) => {
  // Once it is all sewn the thread is drawn whole: a dash "as long as the path" can stop a hair short of a loop's end.
  const dash = p >= 0.999 ? undefined : `${p} 2`
  return p <= 0.002 ? null : (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={dim}>
      {bed && <path d={d} stroke="#d9b77c" strokeOpacity={0.5 * Math.min(1, p * 1.4)} strokeWidth={w * 2.9} strokeDasharray=".2 .72" strokeLinecap="butt" />}
      <path d={d} pathLength={1} strokeDasharray={dash} stroke="rgb(4 4 20 / .45)" strokeWidth={w * 1.55} />
      <path d={d} pathLength={1} strokeDasharray={dash} stroke={dye} strokeWidth={w} />
      <path d={d} stroke="#fff" strokeOpacity={0.5 * Math.max(0, p * 3 - 2)} strokeWidth={w * 0.24} strokeDasharray=".22 .42" />
    </g>
  )
}

/** A switch is a knot in the thread. */
export const Knot = ({ x, y, s = 1, dye = '#f2b01e' }: { x: number; y: number; s?: number; dye?: string }) =>
  s <= 0.01 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-.55" y="-.48" width="1.1" height=".96" rx=".36" fill={dye} stroke="rgb(30 16 0 / .45)" strokeWidth=".1" />
      <path d="M-.34 -.3L.12 .4M-.06 -.42L.4 .3" stroke="rgb(30 16 0 / .4)" strokeWidth=".13" />
    </g>
  )

/** A piece of dyed cloth, cut by hand and hemmed: what keeps thread readable over the land. */
export const ClothPiece = memo(({ x, y, w, h, id, fill = '#1a1d48' }: { x: number; y: number; w: number; h: number; id: string; fill?: string }) => {
  const edge = (in_: number, loose: number) => {
    const out: string[] = [], run = (a: P, b: P, seed: number) => { const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3.4)); for (let i = 0; i < n; i++) { const u = i / n, j = i ? (rand(seed + i) - 0.5) * loose : 0, flat = Math.abs(b[1] - a[1]) < 0.01; out.push(`${(a[0] + (b[0] - a[0]) * u + (flat ? 0 : j)).toFixed(2)} ${(a[1] + (b[1] - a[1]) * u + (flat ? j : 0)).toFixed(2)}`) } }
    const l = x + in_, r = x + w - in_, t = y + in_, b = y + h - in_
    run([l, t], [r, t], 1); run([r, t], [r, b], 40); run([r, b], [l, b], 80); run([l, b], [l, t], 120)
    return `M${out.join('L')}Z`
  }
  return (
    <g>
      <defs><pattern id={id} patternUnits="userSpaceOnUse" width=".44" height=".44"><path d="M0 .11H.44" stroke="#fff" strokeOpacity=".055" strokeWidth=".11" /><path d="M.11 0V.44M.33 0V.22" stroke="#000" strokeOpacity=".17" strokeWidth=".11" /></pattern></defs>
      <path d={edge(0, 0.34)} fill="rgb(5 4 22 / .32)" transform="translate(0 .65)" />
      <path d={edge(0, 0.34)} fill={fill} /><path d={edge(0, 0.34)} fill={`url(#${id})`} />
      <path d={edge(0.62, 0.12)} fill="none" stroke="#f5f3ec" strokeOpacity=".42" strokeWidth=".11" strokeDasharray=".55 .42" />
    </g>
  )
})

/** A signal house of cloth: a roof, a yellow station board with the model's name, and what it does on its wall. */
export function House({ x, y, w, h, wall, roof, name, job, lit, onClick, pressed, label, steps }: { x: number; y: number; w: number; h: number; wall: string; roof: string; name: string; job?: string; lit: number; onClick?: () => void; pressed?: boolean; label?: string; steps?: number[] }) {
  const Tag = onClick ? 'button' : 'div', eave = 1.15
  return (
    <Tag className="md-house" onClick={onClick} aria-expanded={onClick ? pressed : undefined} aria-label={label} data-on={pressed || undefined}
      style={{ left: `${x}rem`, top: `${y}rem`, width: `${w}rem`, height: `${h}rem` }}>
      <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ filter: lit < 0.999 ? `brightness(${0.72 + 0.28 * lit}) saturate(${0.5 + 0.5 * lit})` : undefined }}>
        <path d={`M.5 ${eave}H${w - 0.5}V${h}H.5Z`} fill={wall} />
        <path d={`M.5 ${eave + 0.1}H${w - 0.5}V${eave + 0.6}H.5Z`} fill="rgb(0 0 0 / .24)" />
        <path d={`M.95 ${eave + 0.75}H${w - 0.95}V${h - 0.42}H.95Z`} fill="none" stroke="#ffe9c4" strokeOpacity=".55" strokeWidth=".09" strokeDasharray=".42 .3" />
        <path d={`M0 ${eave + 0.12}L1.5 .12H${w - 1.5}L${w} ${eave + 0.12}Z`} fill={roof} />
        <path d={`M1.75 .48H${w - 1.75}`} stroke="#f2b01e" strokeOpacity={0.35 + 0.65 * lit} strokeWidth=".12" strokeDasharray=".5 .34" />
        {/* the lamp on the roof comes on when the wagon has called */}
        <circle cx={w - 1.5} cy=".38" r=".36" fill={lit > 0.5 ? '#f2b01e' : '#4b4f78'} /><circle cx={w - 1.61} cy=".27" r=".1" fill="#fff3cf" opacity={lit} />
      </svg>
      {steps && <span className="md-steps" aria-hidden="true">{steps.map((n) => <i key={n}>{n}</i>)}</span>}
      <span className="md-name" style={{ opacity: 0.82 + 0.18 * lit }}>{name}</span>
      {job && <span className="md-job" style={{ opacity: 0.74 + 0.26 * lit }}>{job}</span>}
    </Tag>
  )
}
