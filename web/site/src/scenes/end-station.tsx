// The last station in the morning: a tiled roof on iron pillars with a clock, a platform, bunting cut from book
// cloths, a bench, and on it one book left half open. Drawn in stage units (1 unit = 1rem).
import { memo } from 'react'
import { useCloth } from '../art/cloth-url'
import { wave } from '../play/time'

const C = { ink: '#191b2e', cotton: '#f5f3ec', cream: '#f3ecd8', tile: '#bd5136', tile2: '#d0673f', tile3: '#a5432f', ridge: '#7c2f24', teal: '#1f7f86', deep: '#155a60', turmeric: '#f2b01e', madder: '#b8323a', wood: '#b98a55', wood2: '#8a6038', wood3: '#5e3d22', stone: '#d8c8a6', stone2: '#c2af8a', face: '#2c5059' }

/** The platform along the track: stone to stand on, a painted edge, and its dark face down to the bottom. */
export const Platform = memo(({ W, top, edge, bottom }: { W: number; top: number; edge: number; bottom: number }) => (
  <g>
    <rect x={-1} y={top} width={W + 2} height={edge - top} fill={C.stone} />
    <rect x={-1} y={top} width={W + 2} height={0.24} fill="#efe3c6" />
    {Array.from({ length: Math.ceil(W / 7) + 1 }, (_, i) => <path key={i} d={`M${i * 7 + 2} ${top + 0.3}L${i * 7 + 0.6} ${edge}`} stroke={C.stone2} strokeWidth=".12" />)}
    <path d={`M-1 ${edge - 0.55}H${W + 1}`} stroke={C.turmeric} strokeWidth=".34" strokeDasharray="1.5 .5" />
    <rect x={-1} y={edge} width={W + 2} height={0.55} fill={C.stone2} />
    <rect x={-1} y={edge + 0.55} width={W + 2} height={Math.max(0, bottom - edge)} fill={C.face} />
  </g>
))

const Pillar = ({ x, top, foot }: { x: number; top: number; foot: number }) => (
  <g>
    <path d={`M${x} ${top + 3.6}Q${x - 0.2} ${top + 1.4} ${x - 3} ${top + 0.9}M${x} ${top + 3.6}Q${x + 0.2} ${top + 1.4} ${x + 3} ${top + 0.9}`} fill="none" stroke={C.deep} strokeWidth=".35" strokeLinecap="round" />
    <circle cx={x - 1.3} cy={top + 1.9} r={0.5} fill="none" stroke={C.deep} strokeWidth=".2" /><circle cx={x + 1.3} cy={top + 1.9} r={0.5} fill="none" stroke={C.deep} strokeWidth=".2" />
    <rect x={x - 0.42} y={top} width={0.84} height={foot - top} fill={C.teal} />
    <rect x={x - 0.42} y={top} width={0.26} height={foot - top} fill="#4aa3a6" />
    {[top + 3.7, foot - 3.2].map((y) => <rect key={y} x={x - 0.65} y={y} width={1.3} height={0.5} rx={0.2} fill={C.cream} />)}
    <path d={`M${x - 1.1} ${foot}L${x - 0.55} ${foot - 1.7}H${x + 0.55}L${x + 1.1} ${foot}Z`} fill={C.deep} />
  </g>
)

/** The shelter: clock gable, tiled roof, its fretted wooden edge, pillars and a lamp. */
export const Station = memo(({ left, right, eave, ridge, p1, p2, foot, small }: { left: number; right: number; eave: number; ridge: number; p1: number; p2: number; foot: number; small: boolean }) => {
  const rise = eave - ridge, lean = rise * 0.7, rows = 5, rh = rise / rows, cx = (left + right) / 2 + (small ? 1 : 0), g = small ? 0.56 : 1
  return (
    <g>
      <Pillar x={p1} top={eave} foot={foot} /><Pillar x={p2} top={eave} foot={foot} />
      {/* the gable and its clock */}
      <g transform={`translate(${cx} ${ridge}) scale(${g})`}>
        <path d="M-7 .3L0 -6.6L7 .3Z" fill={C.cream} />
        <path d="M-7.8 .2L0 -7.5L7.8 .2" fill="none" stroke={C.ridge} strokeWidth=".8" strokeLinecap="round" strokeLinejoin="round" />
        <circle cy={-7.9} r={0.55} fill={C.turmeric} />
        <circle cy={-2.5} r={2.3} fill={C.cotton} stroke={C.deep} strokeWidth=".45" />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -4.45v.35" stroke={C.ink} strokeWidth={i % 3 ? 0.08 : 0.18} transform={`rotate(${i * 30} 0 -2.5)`} />)}
        <path d="M0 -2.5L-.62 -1.6M0 -2.5L1.3 -3.75" stroke={C.ink} strokeWidth=".24" strokeLinecap="round" fill="none" /><circle cy={-2.5} r={0.2} fill={C.madder} />
      </g>
      {/* rows of curved tiles, the lowest drawn first */}
      <path d={`M${left} ${eave}L${left + lean} ${ridge}H${right}V${eave}Z`} fill={C.tile3} />
      {Array.from({ length: rows }, (_, r) => {
        const y = eave - (r + 1) * rh, x0 = left + (lean * (r + 1)) / rows, w = small ? 1 : 1.55, n = Math.ceil((right - x0) / w)
        return <path key={r} d={`M${x0} ${y}H${x0 + n * w}V${y + rh * 0.72}${Array.from({ length: n }, () => `q${-w / 2} ${rh * 0.62} ${-w} 0`).join('')}Z`} fill={r % 2 ? C.tile2 : C.tile} stroke={C.ridge} strokeWidth=".09" />
      })}
      <path d={`M${left} ${eave}L${left + lean} ${ridge}`} stroke={C.ridge} strokeWidth=".6" strokeLinecap="round" />
      <rect x={left + lean - 0.6} y={ridge - 0.45} width={right - left - lean + 0.6} height={0.8} rx={0.35} fill={C.ridge} />
      <path d={`M${left + lean} ${ridge - 0.2}H${right}`} stroke="#c9684c" strokeWidth=".18" strokeDasharray=".9 .5" />
      {/* the edge board and its pointed slats */}
      <rect x={left - 0.3} y={eave - 0.1} width={right - left + 0.3} height={0.55} fill={C.wood3} />
      {Array.from({ length: Math.ceil((right - left) / 1) }, (_, i) => <path key={i} d={`M${left + i} ${eave + 0.45}h.82v.85l-.41 .55l-.41 -.55Z`} fill={i % 2 ? C.cream : '#e2d6b4'} />)}
      {/* a brass lamp */}
      <g transform={`translate(${p1 + (p2 - p1) * 0.24} ${eave + 0.5}) scale(${g})`}><path d="M0 0V2.4" stroke={C.ink} strokeWidth=".16" /><path d="M-.9 2.4H.9L.6 4H-.6Z" fill="#ffd98a" stroke="#a97a1f" strokeWidth=".2" /><path d="M-1.2 2.5Q0 1.4 1.2 2.5Z" fill="#a97a1f" /><circle cy="4.35" r=".28" fill="#a97a1f" /></g>
    </g>
  )
})

const CLOTHS = ['kanjivaram', 'ajrakh', 'phulkari', 'kantha', 'madras', 'ikat']
/** The six cloths as SVG patterns, for the bunting. */
export function BuntingCloths() {
  const u = [useCloth(CLOTHS[0], 160), useCloth(CLOTHS[1], 160), useCloth(CLOTHS[2], 160), useCloth(CLOTHS[3], 160), useCloth(CLOTHS[4], 160), useCloth(CLOTHS[5], 160)]
  return (
    <defs>
      {CLOTHS.map((c, i) => <pattern key={c} id={`en-cl${i}`} width="1" height="1" patternContentUnits="objectBoundingBox"><rect width="1" height="1" fill={['#1b2050', '#254a4a', '#d2447a', '#a92e36', '#3f7a4e', '#4a5185'][i]} />{u[i] && <image href={u[i]} width="1" height="1" preserveAspectRatio="xMidYMid slice" />}</pattern>)}
    </defs>
  )
}
/** A sagging string of little flags cut from those cloths. */
export function Bunting({ a, b, sag, size, t, from = 0 }: { a: [number, number]; b: [number, number]; sag: number; size: number; t: number; from?: number }) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.floor(len / (size * 1.22)))
  const at = (u: number): [number, number] => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 4 * sag * u * (1 - u)]
  return (
    <g>
      <path d={`M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + sag * 2} ${b[0]} ${b[1]}`} fill="none" stroke={C.wood3} strokeWidth=".13" />
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = at((i + 0.5) / n), [x2, y2] = at((i + 0.55) / n), tilt = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${tilt * (x2 < x ? 0 : 1) + wave(t, 2.6, i * 0.19) * 3})`}>
            <path d={`M${-size / 2} 0H${size / 2}L0 ${size * 1.28}Z`} fill={`url(#en-cl${(i + from) % CLOTHS.length})`} stroke="#fff6dd" strokeWidth=".1" />
            <path d={`M${-size / 2} 0H${size / 2}`} stroke={C.turmeric} strokeWidth=".24" strokeLinecap="round" />
          </g>
        )
      })}
    </g>
  )
}

export const LampPost = memo(({ x, top, foot }: { x: number; top: number; foot: number }) => (
  <g>
    <rect x={x - 0.28} y={top} width={0.56} height={foot - top} fill={C.deep} />
    <rect x={x - 0.28} y={top} width={0.18} height={foot - top} fill={C.teal} />
    {[top + 1.2, foot - 4].map((y) => <rect key={y} x={x - 0.55} y={y} width={1.1} height={0.4} rx={0.2} fill={C.cream} />)}
    <path d={`M${x - 1} ${foot}L${x - 0.4} ${foot - 1.8}H${x + 0.4}L${x + 1} ${foot}Z`} fill={C.deep} />
    <path d={`M${x - 0.9} ${top - 1.9}H${x + 0.9}L${x + 0.55} ${top}H${x - 0.55}Z`} fill="#ffe7ae" stroke={C.deep} strokeWidth=".22" />
    <path d={`M${x - 1.25} ${top - 1.8}Q${x} ${top - 3.4} ${x + 1.25} ${top - 1.8}Z`} fill={C.deep} /><circle cx={x} cy={top - 2.9} r={0.28} fill={C.turmeric} />
  </g>
))

/** A station bench: slats, and iron legs curled at the feet. */
export const Bench = memo(({ x, w, seat, foot }: { x: number; w: number; seat: number; foot: number }) => (
  <g>
    <ellipse cx={x + w / 2} cy={foot + 0.15} rx={w / 2 + 0.6} ry={0.5} fill="rgb(40 30 10 / .22)" />
    {[x + 1, x + w - 1].map((l) => <path key={l} d={`M${l} ${seat - 4.6}V${seat}M${l} ${seat}Q${l} ${foot - 0.9} ${l - 0.9} ${foot}M${l} ${seat + 0.4}Q${l + 0.2} ${foot - 0.9} ${l + 1.1} ${foot}M${l - 0.4} ${seat + 2}H${l + 0.5}`} fill="none" stroke={C.deep} strokeWidth=".45" strokeLinecap="round" />)}
    {[seat - 4.4, seat - 2.9].map((y) => <g key={y}><rect x={x + 0.2} y={y} width={w - 0.4} height={1.05} rx={0.3} fill={C.wood} /><rect x={x + 0.2} y={y + 0.1} width={w - 0.4} height={0.24} rx={0.12} fill="#dcb47e" /></g>)}
    <rect x={x - 0.2} y={seat} width={w + 0.4} height={0.85} rx={0.3} fill={C.wood} /><rect x={x - 0.2} y={seat + 0.1} width={w + 0.4} height={0.24} rx={0.12} fill="#dcb47e" /><rect x={x - 0.2} y={seat + 0.6} width={w + 0.4} height={0.3} rx={0.12} fill={C.wood2} />
  </g>
))

/** The visitor's own book, left lying half open: a plain cover with nothing written on it, two pages of small print, one
    leaf standing half turned, and a turmeric marker. Its foot is at (0, 0); it is 120 units wide. `open` 0 to 1. */
export function HalfBook({ open }: { open: number }) {
  const page = (a: 1 | -1) => `M0 -5C${a * 12} -15 ${a * 33} -16 ${a * 52} -8L${a * 58} -34C${a * 38} -43 ${a * 15} -41 0 -31Z`
  // lines of print that follow the curve of a page
  const print = (a: 1 | -1, k: number) => {
    const u = (k + 1) / 7, mix = (p: number, q: number) => p + (q - p) * u
    return `M${a * mix(50, 46)} ${mix(-33, -8) - 1}C${a * mix(36, 31)} ${mix(-41, -15)} ${a * mix(16, 13)} ${mix(-39, -14)} ${a * 5} ${mix(-32, -7)}`
  }
  // the leaf in the air: from flat on the right to standing over the fold
  const turn = open * 0.36, x = Math.cos(Math.PI * turn), lift = Math.sin(Math.PI * turn)
  const leaf = `M0 -31C${18 * x} ${-41 - lift * 14} ${40 * x} ${-43 - lift * 30} ${56 * x} ${-34 - lift * 30}L${51 * x} ${-8 - lift * 28}C${33 * x} ${-16 - lift * 24} ${12 * x} ${-15 - lift * 8} 0 -5Z`
  return (
    <g strokeLinejoin="round">
      <ellipse cx="0" cy="2" rx="66" ry="6" fill="rgb(30 20 0 / .3)" />
      {/* the cover, khadi with a stitched edge */}
      {([-1, 1] as const).map((a) => <g key={a}>
        <path d={`M0 2C${a * 14} -8 ${a * 37} -9 ${a * 60} 0L${a * 66} -36C${a * 43} -46 ${a * 17} -44 0 -33Z`} fill="#d9c9a0" stroke="#8a7a50" strokeWidth="1.6" />
        <path d={`M${a * 5} -2C${a * 18} -9 ${a * 36} -9 ${a * 57} -2.5L${a * 62.5} -34C${a * 43} -42.5 ${a * 20} -41 ${a * 6} -33`} fill="none" stroke={C.madder} strokeWidth="1.1" strokeDasharray="3.5 2.6" />
        {/* the thickness of the pages */}
        <path d={`M0 -5C${a * 12} -15 ${a * 33} -16 ${a * 52} -8L${a * 53} -3C${a * 33} -11 ${a * 12} -10 0 0Z`} fill="#ddd2b4" />
        <path d={`M0 -2.6C${a * 12} -12.6 ${a * 33} -13.6 ${a * 52.5} -5.6`} fill="none" stroke="#b7aa88" strokeWidth=".8" />
        <path d={page(a)} fill={a < 0 ? '#fdf9ea' : '#f4eeda'} stroke="#c3b694" strokeWidth=".9" />
        {[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={print(a, k)} fill="none" stroke="#857d68" strokeWidth="1.5" strokeDasharray={k % 2 ? '8 2.4 5 2.4 11 2.4' : '5 2.4 10 2.4 4 2.4'} />)}
      </g>)}
      <path d="M0 -31V-5" stroke="#b0a27e" strokeWidth="1.6" />
      <path d={leaf} fill="#fffdf3" stroke="#b3a57f" strokeWidth="1.2" />
      {[0.3, 0.5, 0.7].map((v) => <path key={v} d={`M${6 * x} ${-31 + v * 24 - lift * 4}C${20 * x} ${-40 + v * 24 - lift * 16} ${36 * x} ${-42 + v * 24 - lift * 29} ${48 * x} ${-35 + v * 24 - lift * 29}`} fill="none" stroke="#a79e86" strokeWidth="1.3" strokeDasharray="7 2.4 4 2.4" />)}
      {/* the marker: down the fold, over the front edge */}
      <path d="M-1 -31C-5 -22 -3 -12 -2 -4C-1 4 2 10 6 14" fill="none" stroke="#8a5a06" strokeWidth="4.6" strokeLinecap="round" opacity=".45" />
      <path d="M-1 -31C-5 -22 -3 -12 -2 -4C-1 4 2 10 6 14" fill="none" stroke={C.turmeric} strokeWidth="3.4" strokeLinecap="round" />
    </g>
  )
}
