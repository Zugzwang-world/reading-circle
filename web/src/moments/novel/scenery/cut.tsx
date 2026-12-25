// The pieces every backdrop is cut from: leather shapes with holes punched along their edges, so the lamp shows through.
// The floor the puppets stand on is at y = 510, and the cloth shows x from 0 to 600, or a little more on some screens.
export type Tone = 'far' | 'mid' | 'near' | 'leaf' | 'moss' | 'water' | 'brick' | 'cloth' | 'gold' | 'glow' | 'dusk' | 'page'

export const Cut = ({ tone, d }: { tone: Tone; d: string }) => <path className={`novel-cut novel-cut-${tone}`} fillRule="evenodd" d={d} />
export const Punch = ({ d, gap = 9, size = 3.2 }: { d: string; gap?: number; size?: number }) => (
  <path className="novel-punch" d={d} strokeDasharray={`0 ${gap}`} strokeWidth={size} />
)
export const Line = ({ d, w = 3, tone = 'mid' }: { d: string; w?: number; tone?: 'mid' | 'near' | 'gold' }) => <path className={`novel-rule novel-rule-${tone}`} strokeWidth={w} d={d} />

export const range = (n: number) => Array.from({ length: n }, (_, i) => i)
export const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`
export const ring = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`

// A circle with a scalloped edge: a tree's crown, a flower, a bush.
export function scallop(x: number, y: number, r: number, n: number): string {
  const at = (i: number) => `${(x + r * Math.cos((2 * Math.PI * i) / n)).toFixed(1)} ${(y + r * Math.sin((2 * Math.PI * i) / n)).toFixed(1)}`
  const bump = ((Math.PI * r) / n) * 1.12
  return `M${at(0)}${range(n).map((i) => `A${bump.toFixed(1)} ${bump.toFixed(1)} 0 0 1 ${at(i + 1)}`).join('')}Z`
}

// An opening with a cusped arch over it, standing on a base line.
export function arch(x: number, base: number, w: number, h: number, cusps = 7): string {
  const rise = Math.min(h * 0.5, w * 0.62)
  const at = (i: number) => {
    const turn = Math.PI - (Math.PI * i) / cusps
    return `${(x + w / 2 + (w / 2) * Math.cos(turn)).toFixed(1)} ${(base - h + rise - rise * Math.sin(turn)).toFixed(1)}`
  }
  const r = (w * 0.95) / cusps
  return `M${x} ${base}V${(base - h + rise).toFixed(1)}${range(cusps).map((i) => `A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${at(i + 1)}`).join('')}V${base}Z`
}

export function Palm({ x, y, h, lean = 0 }: { x: number; y: number; h: number; lean?: number }) {
  const top = `translate(${x + lean} ${y - h})`
  const long = h * 0.44
  const frond = `M0 0Q${long * 0.5} ${-long * 0.4} ${long} ${long * 0.2}Q${long * 0.5} ${-long * 0.08} 0 0Z`
  return (
    <>
      <Cut tone="mid" d={`M${x - 8} ${y}Q${x + lean * 0.1} ${y - h * 0.5} ${x + lean - 4} ${y - h}h8Q${x + lean * 0.1 + 12} ${y - h * 0.5} ${x + 9} ${y}Z`} />
      <g transform={top}>
        {[1, -1].flatMap((side) => [-66, -34, -4, 30].map((turn) => (
          <g key={`${side}${turn}`} transform={`scale(${side} 1) rotate(${turn})`}>
            <Cut tone="leaf" d={frond} />
            <Punch d={`M${long * 0.2} ${-long * 0.1}Q${long * 0.55} ${-long * 0.2} ${long * 0.86} ${long * 0.1}`} gap={8} size={2.6} />
          </g>
        )))}
        <circle className="novel-cut novel-cut-brick" r="6" cx="-6" cy="5" /><circle className="novel-cut novel-cut-brick" r="6" cx="7" cy="6" />
      </g>
    </>
  )
}

export function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const crowns = [[-46, -178, 44], [44, -184, 46], [0, -236, 50], [0, -168, 40]]
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Cut tone="mid" d="M-13 0Q-5-60-10-104L-46-150L-36-156L-4-122L2-160L12-160L10-120L40-154L48-146L14-100Q9-56 18 0Z" />
      {crowns.map(([cx, cy, r]) => (
        <g key={cy + cx}>
          <Cut tone="leaf" d={scallop(cx, cy, r, 11)} />
          <Punch d={ring(cx, cy, r * 0.74)} gap={10} size={3.4} /><Punch d={ring(cx, cy, r * 0.42)} gap={9} size={2.8} />
        </g>
      ))}
    </g>
  )
}

export function Flower({ x, y, r, stem = 0, tone = 'cloth' }: { x: number; y: number; r: number; stem?: number; tone?: Tone }) {
  return (
    <>
      {stem > 0 && <><Line d={`M${x} ${y}Q${x + 5} ${y + stem / 2} ${x} ${y + stem}`} w={3} /><Cut tone="leaf" d={`M${x + 2} ${y + stem * 0.62}q${r * 1.2} ${-r} ${r * 1.7} ${-r * 0.2}q${-r * 0.7} ${r * 0.7} ${-r * 1.7} ${r * 0.2}Z`} /></>}
      <Cut tone={tone} d={scallop(x, y, r * 0.74, 8)} />
      <Punch d={ring(x, y, r * 0.5)} gap={r * 0.4} size={r * 0.18} />
      <circle className="novel-cut novel-cut-gold" cx={x} cy={y} r={r * 0.24} />
    </>
  )
}

// A brass lamp on a chain, with its flame.
export function HangingLamp({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Line d="M0-500V-34" w={2.4} />
      <circle className="novel-cut novel-cut-glow" r="42" cy="-12" />
      <Cut tone="gold" d="M-26 0Q0 30 26 0L18-5H-18Z" /><Cut tone="gold" d="M-5 14H5L3 28H-3Z" />
      <path className="novel-flame" d="M0-34Q13-14 0-5Q-13-14 0-34Z" />
      <Line d="M-22-2L0-36L22-2" w={2} />
    </g>
  )
}

// A window with bars, cut right through whatever wall it is in. The wall leaves the hole; this draws the frame.
export function Bars({ x, y, w, h, n = 4 }: { x: number; y: number; w: number; h: number; n?: number }) {
  return (
    <>
      <path className="novel-rule novel-rule-mid" strokeWidth="6" d={box(x, y, w, h)} />
      <Line d={range(n).map((i) => `M${x + (w * (i + 1)) / (n + 1)} ${y}v${h}`).join('') + `M${x} ${y + h / 2}h${w}`} w={2.6} />
    </>
  )
}

// Roofs and walls of a crowded city, far off.
export function Roofs({ y, tone = 'far' }: { y: number; tone?: Tone }) {
  const tall = [70, 118, 92, 150, 104, 134, 80, 126, 98, 144, 88, 116, 72]
  return (
    <>
      <Cut tone={tone} d={`M-320 ${y}${tall.map((h, i) => `V${y - h}H${-320 + (i + 1) * 96 - 14}V${y - h + 12}H${-320 + (i + 1) * 96}`).join('')}V${y}Z`} />
      <Punch d={tall.map((h, i) => `M${-306 + i * 96} ${y - h + 24}h58M${-306 + i * 96} ${y - h + 44}h58`).join('')} gap={19} size={6} />
    </>
  )
}

export const Ground = ({ y, tone = 'mid' }: { y: number; tone?: Tone }) => (
  <><Cut tone={tone} d={`M-900 ${y}H1500V620H-900Z`} /><Punch d={`M-900 ${y + 9}H1500`} gap={12} size={3} /></>
)
