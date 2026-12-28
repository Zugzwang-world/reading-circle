// A railway semaphore of cloth and beads. The arm lies level to stop a wagon and lifts to let it by, and the lamp's
// glass turns from madder to leaf with it. Drawn in rem: the foot of the post at (x, foot), the pivot above it at (x, top).
import { lerp } from '../play/time'

const mix = (a: string, b: string, u: number) => { const f = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const x = f(a), y = f(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], u))).join(' ')})` }

export function Semaphore({ x, top, foot, clear, arm }: { x: number; top: number; foot: number; /** 0 stop, 1 pass */ clear: number; arm: number }) {
  const h = foot - top, lamp = mix('#d8323c', '#46a35c', clear), band = Math.max(1, Math.floor(h / 1.5))
  return (
    <g>
      {/* the post, wrapped in black and cotton, with its ladder */}
      <path d={`M${x + 0.85} ${top + 2}V${foot}M${x + 2} ${top + 2}V${foot}`} stroke="#2a2440" strokeWidth=".16" />
      {Array.from({ length: Math.floor((h - 2.6) / 0.85) }, (_, i) => <path key={i} d={`M${x + 0.85} ${top + 2.5 + i * 0.85}h1.15`} stroke="#2a2440" strokeWidth=".13" />)}
      <rect x={x - 0.55} y={top - 0.6} width="1.1" height={h + 0.6} rx=".2" fill="#efe8d6" />
      {Array.from({ length: band }, (_, i) => i % 2 ? null : <rect key={i} x={x - 0.55} y={foot - (i + 1) * (h / band)} width="1.1" height={h / band} fill="#262140" />)}
      <path d={`M${x - 0.2} ${top}V${foot}`} stroke="#fff" strokeOpacity=".35" strokeWidth=".14" />
      <path d={`M${x - 1.5} ${foot}Q${x} ${foot - 1.6} ${x + 1.5} ${foot}Z`} fill="#7a5230" /><path d={`M${x - 0.9} ${foot - 0.35}H${x + 0.9}`} stroke="#f5d9b0" strokeWidth=".09" strokeDasharray=".35 .25" />
      {/* a bead for a finial */}
      <circle cx={x} cy={top - 1.15} r=".62" fill="#f2b01e" stroke="#b97a00" strokeWidth=".1" /><circle cx={x - 0.2} cy={top - 1.35} r=".18" fill="#fff3cf" />
      <rect x={x - 0.75} y={top - 0.75} width="1.5" height=".3" rx=".1" fill="#262140" />
      {/* the arm, turning on the pivot: madder cloth with a white band near its end */}
      <g transform={`translate(${x} ${top + 0.9}) rotate(${clear * 43})`}>
        <path d={`M.9 -.75H${-arm}V1.05H.9Z`} fill="rgb(4 4 20 / .3)" transform="translate(.2 .35)" />
        <path d={`M.9 -.9H${-arm}V.9H.9Z`} fill={mix('#c0353f', '#3f8f56', clear)} />
        <path d={`M${-arm + 1.5} -.9h1.5v1.8h-1.5Z`} fill="#f5f3ec" />
        <path d={`M.4 -.55H${-arm + 0.35}V.55H.4`} fill="none" stroke="#ffe9c4" strokeOpacity=".75" strokeWidth=".1" strokeDasharray=".5 .36" />
      </g>
      {/* the lamp: a bead of coloured glass in a ring of small ones */}
      <circle cx={x} cy={top + 0.9} r="1.4" fill="#262140" />
      {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={x + Math.cos((i * Math.PI) / 6) * 1.17} cy={top + 0.9 + Math.sin((i * Math.PI) / 6) * 1.17} r=".17" fill="#f2b01e" />)}
      <circle cx={x} cy={top + 0.9} r=".86" fill={lamp} /><ellipse cx={x - 0.28} cy={top + 0.6} rx=".26" ry=".18" fill="#fff" opacity=".7" />
    </g>
  )
}
