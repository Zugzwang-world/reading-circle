// The wooden handloom, the bamboo poles the finished cloth hangs from, and the small tools: shuttle, beater, scissors,
// marigolds. All drawn in stage units (1 unit = 1rem).
import { memo } from 'react'
import { rand, wave } from '../play/time'

const C = { wood: '#b98a55', wood2: '#8a6038', wood3: '#5e3d22', pale: '#d9b07c', cotton: '#f5f3ec', ink: '#191b2e', turmeric: '#f2b01e', deep: '#c98a0b', madder: '#b8323a', leaf: '#3f7a4e', indigo: '#232a63', lac: '#d2447a', steel: '#cdd3df' }

/** A round post of turned wood, standing. */
const Post = ({ x, top, foot, w = 1.5 }: { x: number; top: number; foot: number; w?: number }) => (
  <g>
    <rect x={x - w / 2} y={top} width={w} height={foot - top} rx={0.3} fill={C.wood} />
    <rect x={x - w / 2} y={top} width={w * 0.34} height={foot - top} rx={0.2} fill={C.pale} opacity=".6" />
    <rect x={x + w * 0.18} y={top} width={w * 0.32} height={foot - top} rx={0.2} fill={C.wood2} />
    <path d={`M${x - w * 0.1} ${top + 2}V${foot - 3}M${x + w * 0.04} ${top + 6}V${foot - 8}`} stroke={C.wood3} strokeWidth=".07" strokeDasharray="3 1.4 1.2 2.2" opacity=".6" />
    {[top + 1.2, top + (foot - top) * 0.5, foot - 1.6].map((y) => <g key={y}><rect x={x - w / 2 - 0.18} y={y} width={w + 0.36} height={0.55} rx={0.27} fill={C.wood2} /><rect x={x - w / 2 - 0.18} y={y} width={w + 0.36} height={0.2} rx={0.1} fill={C.pale} opacity=".55" /></g>)}
    <circle cx={x} cy={top - 0.45} r={w * 0.55} fill={C.turmeric} /><circle cx={x - 0.22} cy={top - 0.7} r={w * 0.16} fill="#ffe3a0" />
    <path d={`M${x - w * 1.15} ${foot + 0.35}L${x - w / 2} ${foot - 1.5}H${x + w / 2}L${x + w * 1.15} ${foot + 0.35}Z`} fill={C.wood3} />
  </g>
)
/** A toothed wheel at the end of a beam, with its pawl. */
const Ratchet = ({ x, y, r, turn = 0 }: { x: number; y: number; r: number; turn?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <g transform={`rotate(${turn})`}>
      {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M0 ${-r - 0.34}L0.3 ${-r + 0.12}H-0.34Z`} fill={C.wood3} transform={`rotate(${i * 36})`} />)}
      <circle r={r} fill={C.wood2} /><circle r={r * 0.68} fill={C.wood} />
      <path d={`M${-r * 0.68} 0H${r * 0.68}M0 ${-r * 0.68}V${r * 0.68}`} stroke={C.wood3} strokeWidth=".18" />
      <circle r={r * 0.22} fill={C.ink} />
    </g>
  </g>
)
/** A spool of dyed thread on its peg, the same kind of spool as the engine's. */
const Spool = ({ x, y, color, dark, from }: { x: number; y: number; color: string; dark: string; from: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={Math.min(0, from)} y={-0.16} width={Math.abs(from)} height={0.32} rx={0.16} fill={C.wood3} />
    <path d={`M0.9 0.3q.5 1 -.1 2.1t.2 1.7`} fill="none" stroke={color} strokeWidth=".14" strokeLinecap="round" />
    <rect x={-1.05} y={-1.2} width={2.1} height={2.4} rx={0.3} fill={color} />
    {[-0.82, -0.46, -0.1, 0.26, 0.62, 0.98].map((k) => <path key={k} d={`M${k} -1.2q-.28 1.2 0 2.4`} fill="none" stroke={dark} strokeWidth=".11" opacity=".75" />)}
    <rect x={-1.05} y={-1.2} width={0.55} height={2.4} rx={0.27} fill="#fff" opacity=".2" />
    {[-1.62, 1.14].map((k) => <g key={k}><rect x={-1.38} y={k} width={2.76} height={0.48} rx={0.2} fill={C.wood} /><rect x={-1.38} y={k} width={2.76} height={0.16} rx={0.08} fill={C.pale} /></g>)}
  </g>
)

/** The loom's frame: everything that stands still. `left` and `right` are the posts. */
export const Loom = memo(({ left, right, top, beam, ground, warpX, warpW, turn, skeins }: { left: number; right: number; top: number; beam: number; ground: number; warpX: number; warpW: number; turn: number; skeins: boolean }) => (
  <g>
    {/* braces, behind the posts */}
    <path d={`M${left} ${beam - 7}L${left + 5.6} ${ground}M${right} ${beam - 7}L${right - 5.6} ${ground}`} stroke={C.wood2} strokeWidth=".7" strokeLinecap="round" />
    <path d={`M${left} ${top + 4.6}L${left + 3.6} ${top - 0.4}M${right} ${top + 4.6}L${right - 3.6} ${top - 0.4}`} stroke={C.wood2} strokeWidth=".55" strokeLinecap="round" />
    <Post x={left} top={top - 2.6} foot={ground} />
    <Post x={right} top={top - 2.6} foot={ground} />
    {/* the upper beam, the warp wound round it */}
    <rect x={left - 1.3} y={top - 1.75} width={right - left + 2.6} height={1.75} rx={0.87} fill={C.wood} />
    <rect x={left - 1.3} y={top - 1.62} width={right - left + 2.6} height={0.42} rx={0.21} fill={C.pale} opacity=".65" />
    <rect x={left - 1.3} y={top - 0.5} width={right - left + 2.6} height={0.45} rx={0.22} fill={C.wood2} opacity=".8" />
    <rect x={warpX} y={top - 1.95} width={warpW} height={2.1} rx={0.35} fill="#e6e0cd" />
    {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M${warpX + 0.25 + (i * (warpW - 0.5)) / 39} ${top - 1.9}l0.16 2`} stroke={i < 2 || i > 37 ? C.ink : i === 2 || i === 37 ? C.madder : '#c4bb9f'} strokeWidth=".12" />)}
    <rect x={warpX} y={top - 1.95} width={warpW} height={0.55} rx={0.27} fill="#fff" opacity=".45" />
    <Ratchet x={left - 1.7} y={top - 0.87} r={1.15} turn={turn} /><Ratchet x={right + 1.7} y={top - 0.87} r={1.15} turn={-turn} />
    {/* the lower beam, where the warp is tied */}
    <rect x={left - 0.9} y={beam} width={right - left + 1.8} height={1.5} rx={0.75} fill={C.wood} />
    <rect x={left - 0.9} y={beam + 0.14} width={right - left + 1.8} height={0.34} rx={0.17} fill={C.pale} opacity=".65" />
    <rect x={left - 0.9} y={beam + 1} width={right - left + 1.8} height={0.4} rx={0.2} fill={C.wood2} />
    <Ratchet x={left - 1.3} y={beam + 0.75} r={0.85} turn={-turn} /><Ratchet x={right + 1.3} y={beam + 0.75} r={0.85} turn={turn} />
    {skeins && <g>
      {([[C.madder, '#7d1f28'], [C.indigo, '#121643'], [C.leaf, '#25522f'], [C.lac, '#96285a']] as const).map(([c, d], i) => <Spool key={c} x={right - 2.5} y={top + 4 + i * 4.3} color={c} dark={d} from={2.5} />)}
    </g>}
  </g>
))

/** The boat of wood that carries the thread across. Its thread leaves the left end. */
export const Shuttle = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-2.9 0C-1.8 -0.85 1.8 -0.85 2.9 0C1.8 0.85 -1.8 0.85 -2.9 0Z" fill="rgb(20 20 50 / .28)" transform="translate(.18 .28)" />
    <path d="M-2.9 0C-1.8 -0.85 1.8 -0.85 2.9 0C1.8 0.85 -1.8 0.85 -2.9 0Z" fill={C.wood2} />
    <path d="M-2.6 -0.1C-1.6 -0.72 1.6 -0.72 2.6 -0.1C1.6 0.2 -1.6 0.2 -2.6 -0.1Z" fill={C.wood} />
    <rect x={-1.35} y={-0.34} width={2.7} height={0.68} rx={0.34} fill={C.wood3} />
    <rect x={-1.15} y={-0.3} width={2.3} height={0.6} rx={0.3} fill={C.turmeric} />
    {[-0.8, -0.35, 0.1, 0.55].map((k) => <path key={k} d={`M${k} -0.3q.3 .3 .1 .6`} stroke={C.deep} strokeWidth=".1" fill="none" />)}
    <circle cx={-2.35} cy={0} r={0.16} fill={C.steel} /><circle cx={2.35} cy={0} r={0.16} fill={C.steel} />
  </g>
)

/** The comb that packs each new row, and the two rods that lift the threads. */
export const Beater = ({ x, w, y, rods }: { x: number; w: number; y: number; rods: number }) => (
  <g>
    {rods > y + 2.6 && [rods - 1.4, rods].map((r, i) => <g key={i}><rect x={x - 2.4} y={r} width={w + 4.8} height={0.36} rx={0.18} fill={i ? C.wood2 : C.wood} /><circle cx={x - 2.4} cy={r + 0.18} r={0.36} fill={C.wood3} /><circle cx={x + w + 2.4} cy={r + 0.18} r={0.36} fill={C.wood3} /></g>)}
    <g transform={`translate(0 ${y})`}>
      <rect x={x - 1.7} y={1} width={w + 3.4} height={0.75} rx={0.3} fill={C.wood} /><rect x={x - 1.7} y={1.06} width={w + 3.4} height={0.2} rx={0.1} fill={C.pale} opacity=".7" />
      <rect x={x - 0.4} y={0} width={w + 0.8} height={0.3} rx={0.15} fill={C.wood2} />
      {Array.from({ length: 34 }, (_, i) => <path key={i} d={`M${x + 0.1 + (i * (w - 0.2)) / 33} 0.25V1.05`} stroke={C.wood3} strokeWidth=".09" />)}
      <circle cx={x - 1.3} cy={1.38} r={0.2} fill={C.turmeric} /><circle cx={x + w + 1.3} cy={1.38} r={0.2} fill={C.turmeric} />
    </g>
  </g>
)

export const Scissors = ({ x, y, open }: { x: number; y: number; open: number }) => (
  <g transform={`translate(${x} ${y})`}>
    {[1, -1].map((a) => (
      <g key={a} transform={`rotate(${a * (4 + open * 20)})`}>
        <path d="M-.2 -0.18L3.2 -0.05L3.3 0.06L-.2 0.42Z" fill={C.steel} stroke="#8b93a8" strokeWidth=".08" />
        <path d={`M-.2 ${a * 0.1}L-1.6 ${a * 0.75}`} stroke={C.madder} strokeWidth=".42" strokeLinecap="round" />
        <ellipse cx={-2.35} cy={a * 1.05} rx={0.95} ry={0.66} fill="none" stroke={C.madder} strokeWidth=".4" />
      </g>
    ))}
    <circle r={0.24} fill={C.ink} />
  </g>
)

/** A pole of bamboo, standing or lying, with its knots. */
function Bamboo({ x, y, len, flat = false }: { x: number; y: number; len: number; flat?: boolean }) {
  const knots = Array.from({ length: Math.floor(len / 5.4) }, (_, i) => 3 + i * 5.4)
  return (
    <g transform={`translate(${x} ${y})${flat ? ' rotate(-90)' : ''}`}>
      <rect x={-0.55} y={0} width={1.1} height={len} rx={0.45} fill="#b7a24f" />
      <rect x={-0.55} y={0} width={0.36} height={len} rx={0.18} fill="#dcca78" />
      <rect x={0.2} y={0} width={0.35} height={len} rx={0.18} fill="#877433" />
      {knots.map((k) => <g key={k}><rect x={-0.66} y={k} width={1.32} height={0.24} rx={0.12} fill="#6f5f28" /><rect x={-0.62} y={k + 0.27} width={1.24} height={0.14} rx={0.07} fill="#e8d98e" /></g>)}
      <ellipse cx={0} cy={0.14} rx={0.5} ry={0.2} fill="#6f5f28" />
    </g>
  )
}
const Lash = ({ x, y }: { x: number; y: number }) => <g stroke={C.madder} strokeWidth=".24" strokeLinecap="round"><path d={`M${x - 0.75} ${y - 0.65}l1.5 1.3M${x + 0.75} ${y - 0.65}l-1.5 1.3M${x - 0.75} ${y - 0.3}l1.5 1.3M${x + 0.75} ${y - 0.3}l-1.5 1.3`} /><path d={`M${x + 0.1} ${y + 0.8}q.5 .9 .1 1.7`} fill="none" /></g>

/** Two bamboo poles and a crossbar, lashed with red cord: where a finished cloth is hung. */
export const Poles = memo(({ left, right, bar, ground }: { left: number; right: number; bar: number; ground: number }) => (
  <g>
    <Bamboo x={left} y={bar - 1.7} len={ground - bar + 1.7} />
    <Bamboo x={right} y={bar - 1.7} len={ground - bar + 1.7} />
    <Bamboo x={left - 1.4} y={bar} len={right - left + 2.8} flat />
    <Lash x={left} y={bar} /><Lash x={right} y={bar} />
    {[left, right].map((x) => <path key={x} d={`M${x - 1.5} ${ground + 0.3}L${x - 0.6} ${ground - 1.2}H${x + 0.6}L${x + 1.5} ${ground + 0.3}Z`} fill={C.wood3} />)}
  </g>
))

/** Under the finished cloth: the book, read and shut with its marker at the last page, and the spools that are left. */
export function Foot({ x, y, show }: { x: number; y: number; show: number }) {
  if (show <= 0.01) return null
  const spool = (dx: number, c: string, d: string, lean: number) => (
    <g transform={`translate(${dx} 0) rotate(${lean})`}>
      <rect x={-0.75} y={-2} width={1.5} height={1.7} rx={0.2} fill={c} />{[-0.45, -0.1, 0.25, 0.6].map((k) => <path key={k} d={`M${k} -2q-.2 .85 0 1.7`} fill="none" stroke={d} strokeWidth=".1" />)}
      {[-2.3, -0.36].map((k) => <rect key={k} x={-1} y={k} width={2} height={0.36} rx={0.15} fill={C.wood} />)}
    </g>
  )
  return (
    <g transform={`translate(${x} ${y})`} opacity={show}>
      <ellipse cx={0} cy={0.1} rx={9.2} ry={0.55} fill="rgb(20 20 50 / .25)" />
      {spool(-7.4, C.madder, '#7d1f28', 0)}{spool(-5.3, C.leaf, '#25522f', 0)}
      <g transform="translate(-0.6 0)">
        <rect x={-3} y={-1.15} width={7.4} height={1.15} rx={0.22} fill={C.indigo} /><rect x={-2.6} y={-0.95} width={6.8} height={0.75} rx={0.1} fill="#efe8d6" /><path d="M-2.4 -.7H4M-2.4 -.45H4" stroke="#b9ad8c" strokeWidth=".07" />
        <rect x={-3} y={-1.45} width={7.4} height={0.4} rx={0.18} fill={C.indigo} /><path d="M-2.4 -1.26H3.8" stroke="#f5f3ec" strokeWidth=".09" strokeDasharray=".4 .28" />
        <path d="M4 -.6q1 .1 1.2 1" fill="none" stroke={C.turmeric} strokeWidth=".26" strokeLinecap="round" />
      </g>
      {spool(6, C.indigo, '#121643', 0)}{spool(8, C.lac, '#96285a', 0)}
    </g>
  )
}
/** A string of marigolds and mango leaves over the hung cloth. */
export function Toran({ left, right, y, t, drop }: { left: number; right: number; y: number; t: number; drop: number }) {
  if (drop <= 0.01) return null
  const n = 5, span = (right - left) / n
  return (
    <g opacity={drop} transform={`translate(0 ${(1 - drop) * -2.2})`}>
      {Array.from({ length: n }, (_, i) => {
        const x = left + i * span, dip = 1.25 + wave(t, 3.4, i * 0.17) * 0.09
        return <g key={i}>{Array.from({ length: 11 }, (_, k) => { const u = (k + 0.5) / 11; return <g key={k} transform={`translate(${x + u * span} ${y + 4 * dip * u * (1 - u)})`}><circle r={0.36} fill={k % 2 ? '#f7c331' : '#ee7d1d'} /><circle r={0.17} fill={k % 2 ? '#e0a10c' : '#c65c0c'} /></g> })}</g>
      })}
      {Array.from({ length: n + 1 }, (_, i) => {
        const x = left + i * span, lean = wave(t, 2.9, i * 0.23) * 4
        return <g key={i} transform={`translate(${x} ${y}) rotate(${lean})`}>{[-24, 24, 0].map((a) => <g key={a} transform={`rotate(${a})`}><path d={`M0 0C.7 .8 .55 2 0 ${a ? 2.3 : 2.9}C-.55 2 -.7 .8 0 0Z`} fill={a ? '#3f7a4e' : '#4f9159'} /><path d="M0 .2V2.2" stroke="#2c5a39" strokeWidth=".07" /></g>)}<circle r={0.5} fill="#ee7d1d" /><circle r={0.22} fill="#f7c331" /></g>
      })}
    </g>
  )
}
/** Marigold petals coming down beside the finished cloth. */
export function Petals({ x, w, top, bottom, t, show }: { x: number; w: number; top: number; bottom: number; t: number; show: number }) {
  if (show <= 0.01) return null
  return (
    <g opacity={show}>
      {Array.from({ length: 12 }, (_, i) => {
        const fall = 1.3 + rand(i) * 1.1, run = bottom - top, u = ((t * fall + rand(i + 7) * run) % run) / run
        const side = i % 2 ? x + w + 0.2 + rand(i + 3) * 3 : x - 1.6 + rand(i + 3) * 2.6
        const px = side + Math.sin(t * 0.8 + i * 1.7) * 0.7, py = top + u * run
        return <path key={i} d="M0 -.6C.48 -.28 .48 .3 0 .6C-.48 .3 -.48 -.28 0 -.6Z" fill={i % 3 ? '#ee7d1d' : '#f7c331'} opacity={Math.min(1, u * 8, (1 - u) * 6)} transform={`translate(${px} ${py}) rotate(${t * 40 * (i % 3 ? 1 : -1) + i * 37}) scale(${0.75 + rand(i + 11) * 0.45} 1)`} />
      })}
    </g>
  )
}
