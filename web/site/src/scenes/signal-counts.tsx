// The two counts, as pictures: 568 stitches, one for each translated line, and 218 hard answers as beads on threads.
import { memo } from 'react'
import { rand, on, go } from '../play/time'

const LINES = 568, SENT = 42, AGAIN = 41
/** Which 42 stitches were sent back: the same every time, spread over the cloth. */
const picked = new Set(Array.from({ length: LINES }, (_, i) => i).sort((a, b) => rand(a * 7 + 5) - rand(b * 7 + 5)).slice(0, SENT))
const order = [...picked].sort((a, b) => a - b)
const stitch = (i: number, cols: number, cw: number, ch: number) => { const x = (i % cols) * cw, y = Math.floor(i / cols) * ch; return `M${(x + cw * 0.22).toFixed(3)} ${(y + ch * 0.82).toFixed(3)}L${(x + cw * 0.78).toFixed(3)} ${(y + ch * 0.18).toFixed(3)}` }

const Good = memo(({ cols, cw, ch, wd }: { cols: number; cw: number; ch: number; wd: number }) => (
  <path d={Array.from({ length: LINES }, (_, i) => (picked.has(i) ? '' : stitch(i, cols, cw, ch))).join('')} stroke="#34407e" strokeWidth={wd} strokeLinecap="round" fill="none" />
))

/** t counts from the moment the cloth begins to be sewn. */
export function Stitches({ t, w, h }: { t: number; w: number; h: number }) {
  const cols = 71, rows = LINES / cols, cw = w / cols, ch = h / rows, wd = Math.min(cw, ch) * 0.42
  const sewn = go(t, 0, 1.4), red = on(t, 1.5, 0.5), out = go(t, 2.1, 0.8), back = (k: number) => on(t, 2.85 + k * 0.016, 0.3)
  return (
    <svg className="sg-cloth" viewBox={`-.6 -.6 ${w + 1.2} ${h + 1.2}`} style={{ width: `${w + 1.2}rem`, height: `${h + 1.2}rem` }} role="img" aria-label="568 stitches, one for each translated line. 42 were pulled out and 41 sewn again.">
      <rect x="-.6" y="-.6" width={w + 1.2} height={h + 1.2} rx=".2" fill="#efe8d6" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-.6 ${i * ch}H${w + 0.6}`} stroke="#cbbf9f" strokeWidth=".05" />)}
      <rect x="-.25" y="-.25" width={w + 0.5} height={h + 0.5} fill="none" stroke="#8c7f62" strokeWidth=".08" strokeDasharray=".45 .35" />
      <clipPath id="sg-sewn"><rect x="-.6" y="-.6" width={(w + 1.2) * sewn} height={h + 1.2} /></clipPath>
      <g clipPath="url(#sg-sewn)">
        <Good cols={cols} cw={cw} ch={ch} wd={wd} />
        {order.map((i, k) => {
          const d = stitch(i, cols, cw, ch), again = k < AGAIN ? back(k) : 0
          const up = k < AGAIN ? out * (1 - again) : 0
          return (
            <g key={i}>
              {/* the hole where it was */}
              {up > 0.05 && <path d={d} stroke="#c9bc9a" strokeWidth={wd * 0.55} strokeLinecap="round" strokeDasharray=".05 .2" />}
              <path d={d} stroke={red > 0 ? '#b8323a' : '#34407e'} strokeWidth={wd * (1 + 0.55 * red * (1 - out))} strokeLinecap="round" transform={up > 0 ? `translate(${(rand(i) - 0.5) * up * 1.4} ${-up * (0.7 + rand(i + 1) * 0.9)}) rotate(${(rand(i + 2) - 0.5) * 90 * up} ${(i % cols) * cw} ${Math.floor(i / cols) * ch})` : undefined} opacity={1 - up * 0.9} />
              {again > 0 && <path d={d} pathLength={1} strokeDasharray={`${again} 2`} stroke="#e39a00" strokeWidth={wd * 1.45} strokeLinecap="round" />}
              {k >= AGAIN && red > 0 && <path d={d} stroke="#b8323a" strokeWidth={wd * 1.5} strokeLinecap="round" opacity={red} />}
            </g>
          )
        })}
      </g>
    </svg>
  )
}

/** A thread of beads. `kind` says what each bead is. They slide in along the thread from the left. */
export function Beads({ n, t, w, size, kind }: { n: number; t: number; w: number; size: number; kind: (i: number) => 'wrong' | 'known' | 'right' | 'unsure' }) {
  const per = Math.floor(w / size), rows = Math.ceil(n / per), h = rows * size * 1.18
  return (
    <svg className="sg-beads" viewBox={`0 0 ${w} ${h}`} style={{ width: `${w}rem`, height: `${h}rem` }} aria-hidden="true">
      {Array.from({ length: rows }, (_, r) => {
        const y = (r + 0.5) * size * 1.18, count = Math.min(per, n - r * per), slide = go(t, r * 0.15, 0.9)
        return (
          <g key={r}>
            <path d={`M0 ${y}H${count * size}`} stroke="#d9b77c" strokeOpacity=".7" strokeWidth={size * 0.13} strokeDasharray={`${count * size * slide} 999`} />
            {Array.from({ length: count }, (_, i) => {
              const k = kind(r * per + i), x = (i + 0.5) * size, u = go(t, r * 0.15 + i * 0.006, 0.8)
              if (u <= 0.01) return null
              return <circle key={i} cx={x * u} cy={y} r={size * (k === 'right' || k === 'unsure' ? 0.33 : 0.42)} fill={k === 'wrong' ? '#d9505a' : k === 'known' ? '#f2b01e' : '#1a1d48'} stroke={k === 'right' ? '#f2b01e' : k === 'unsure' ? '#f5f3ec' : 'none'} strokeWidth={size * 0.17} />
            })}
          </g>
        )
      })}
    </svg>
  )
}
