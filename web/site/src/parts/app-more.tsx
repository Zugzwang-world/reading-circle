// Further screens of the app, drawn to move like the ones in app.tsx: the shadow theatre, the line you keep and the next section.
// Each is a function of its own seconds, for a screen that is 390 wide and 780 or 560 high.
// The theatre is the app's own (moments/novel): the same leather, joints and places, without its motion library.
import { useId, type ReactNode } from 'react'
import { Cover } from '../art/covers'
import { useCloth } from '../art/cloth-url'
import { clamp, glide, go, lerp, on, settle, wave } from '../play/time'
import { Tassel } from './app'
import { useHigh } from './Phone'
import './app-more.css'

const em = (u: number) => `${u / 16}em`
/** A row placed `y` screen units down. The words inside may be any size without moving it. */
const At16 = ({ y, o = 1, rise = 0, children }: { y: number; o?: number; rise?: number; children: ReactNode }) => <div className="am-at" style={{ top: em(y), opacity: o, translate: rise ? `0 ${em(rise)}` : undefined }}>{children}</div>
const Mic = () => <svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 3.500a2.800 2.800 0 0 0-2.800 2.800v5a2.800 2.800 0 0 0 5.600 0v-5A2.800 2.800 0 0 0 12 3.500ZM6.500 11a5.500 5.500 0 0 0 11 0M12 16.500V20M9.500 20h5" fill="none" stroke="#1a1c2c" strokeWidth="1.900" strokeLinecap="round" strokeLinejoin="round" /></svg>
/** A knot of turmeric, tied (1) or still an open ring on its bar (0). */
const Tie = ({ x, y, s = 1, tied = 1 }: { x: number; y: number; s?: number; tied?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {tied < 1 && <g opacity={1 - tied}><ellipse rx="19" ry="4.500" fill="none" stroke="#c98a0b" strokeWidth="3.200" /><circle cy="-6" r="8" fill="none" stroke="#f2b01e" strokeWidth="3.400" /></g>}
    {tied > 0 && <g transform={`scale(${tied})`}><rect x="-11" y="-10" width="22" height="20" rx="8" fill="#f2b01e" stroke="#b97a00" strokeWidth="1.600" /><path d="M-8 -6L2 9M-2 -9L8 6M-10 1L-5 8" stroke="#b97a00" strokeWidth="2.200" strokeLinecap="round" /></g>}
  </g>
)

// ---------------- the leather ----------------
type Dress = 'dhoti' | 'kurta'
type Look = { dress: Dress; head: 'tuft' | 'topknot'; leather: 'amber' | 'umber'; cloth: string; sash: string; size: number; stout?: boolean }
const phatik: Look = { dress: 'dhoti', head: 'tuft', leather: 'amber', cloth: '#b8323a', sash: '#d2447a', size: 0.97 }
const makhan: Look = { dress: 'kurta', head: 'topknot', leather: 'umber', cloth: '#1f7f86', sash: '#4a55a8', size: 0.76, stout: true }
type Pose = { front: [number, number]; back: [number, number]; head: number; lean: number; legs: number; lift: number }
const P = {
  hang: { front: [4, -6], back: [-4, -6], head: 16, lean: 6, legs: 3, lift: -26 },
  rest: { front: [10, -42], back: [-16, -30], head: 0, lean: 0, legs: 7, lift: 0 },
  tug: { front: [-64, -46], back: [-104, -30], head: -10, lean: -3, legs: 15, lift: 26 },
  proud: { front: [38, -112], back: [-128, -34], head: -7, lean: -3, legs: 11, lift: 14 },
  bow: { front: [2, -12], back: [-6, -14], head: 15, lean: 5, legs: 4, lift: 0 },
} satisfies Record<string, Pose>
const between = (a: Pose, b: Pose, k: number): Pose => ({ front: [lerp(a.front[0], b.front[0], k), lerp(a.front[1], b.front[1], k)], back: [lerp(a.back[0], b.back[0], k), lerp(a.back[1], b.back[1], k)], head: lerp(a.head, b.head, k), lean: lerp(a.lean, b.lean, k), legs: lerp(a.legs, b.legs, k), lift: lerp(a.lift, b.lift, k) })
/** A limb swings past its mark and settles, as leather on a string does. */
const loose = (x: number) => { const t = clamp(x); return 1 - Math.exp(-5.2 * t) * Math.cos(9 * t) * (1 - t) }

const Holes = ({ d, gap = 8, size = 3 }: { d: string; gap?: number; size?: number }) => <path className="am-holes" d={d} strokeDasharray={`0 ${gap}`} strokeWidth={size} />
const Rivet = () => <circle className="am-rivet" r="2.600" />
const At = ({ x, y, angle, children }: { x: number; y: number; angle: number; children: ReactNode }) => <g transform={`translate(${x} ${y}) rotate(${angle.toFixed(2)})`}>{children}</g>

function Arm({ x, y, angles, look, skin }: { x: number; y: number; angles: [number, number]; look: Look; skin: string }) {
  const bare = look.dress === 'dhoti'
  return (
    <At x={x} y={y} angle={angles[0]}>
      <path className="am-skin" fill={skin} d="M-9 0C-12 20-9 44-7 60L7 60C10 42 12 20 10 0Q0-11-9 0Z" />
      {!bare && <path className="am-dress" fill={look.cloth} d="M-12-4C-15 12-14 26-13 36L13 36C14 24 15 10 12-4Q0-14-12-4Z" />}
      {bare ? <Holes d="M-9 24H9" gap={5} size={2.6} /> : <Holes d="M-10 31H11" gap={6} size={2.6} />}
      <At x={0} y={57} angle={angles[1]}>
        <path className="am-skin" fill={skin} d="M-7 0C-9 18-6 34-5 46C-10 54-7 64-1 67L4 82L9 70L15 77L14 65L21 62L9 48C9 34 9 16 7 0Q0-9-7 0Z" />
        <Holes d="M-4 38H8" gap={4} size={2.4} />
        <Rivet />
      </At>
      <Rivet />
    </At>
  )
}
const Leg = ({ x, angle, skin }: { x: number; angle: number; skin: string }) => (
  <At x={x} y={4} angle={angle}>
    <path className="am-skin" fill={skin} d="M-12 0C-14 50-9 98-9 136L-11 148L27 149Q30 140 15 136L8 128C12 88 15 40 12 0Z" />
    <Holes d="M-6 122H7" gap={4} size={2.6} />
  </At>
)
const skirts: Record<Dress, { shape: string; hem: string }> = {
  dhoti: { shape: 'M-27-14C-38 22-42 58-34 84L-6 90L2 62L12 92L38 82C42 50 34 16 25-14Z', hem: 'M-31 76L-8 82M14 84L35 75' },
  kurta: { shape: 'M-29-14C-38 16-46 52-47 92L-6 94L-1 46L6 94L42 90C41 52 36 18 27-14Z', hem: 'M-42 84L-10 86M10 86L38 82' },
}
function Body({ look, skin }: { look: Look; skin: string }) {
  const bare = look.dress === 'dhoti'
  const shape = look.stout ? 'M-29 4C-36-30-46-82-36-110Q-8-128 26-114C46-88 50-34 30 4Z' : 'M-26 4C-30-32-42-80-34-110Q-8-128 24-114C36-94 28-40 24 4Z'
  return (
    <>
      <path className={bare ? 'am-skin' : 'am-dress'} d={shape} fill={bare ? skin : look.cloth} />
      {bare && <><path className="am-dress" d="M-34-110L-16-122C-4-90-14-50-22-26L-40-30C-32-60-30-90-34-110Z" fill={look.sash} /><Holes d="M-37-35L-24-32" gap={5} size={2.8} /></>}
      <path className="am-dress" d="M-28-6H26L25 8H-27Z" fill={bare ? look.cloth : look.sash} />
      <Holes d={bare ? 'M-4-106Q10-88 20-106M-23 1H22' : 'M-14-110Q4-88 19-108M-23 1H22'} gap={6} size={2.8} />
    </>
  )
}
function Head({ look, skin }: { look: Look; skin: string }) {
  return (
    <g transform="scale(1.160)">
      <path className="am-skin" fill={skin} d="M-12 8L-13-12C-38-18-42-48-34-66C-26-88 6-94 22-78C28-72 28-66 28-60Q35-54 38-46Q38-39 31-38Q39-35 34-31Q39-27 33-23C35-11 20-8 10-10L10 8Z" />
      <path className="am-eye" d="M-3-55Q12-70 29-57Q12-45-3-55Z" />
      <circle className="am-hair" cx="15" cy="-57" r="4.600" />
      <path className="am-brow" d="M-3-67Q12-79 27-70" />
      {look.head === 'tuft'
        ? <path className="am-hair" d="M-13-12C-42-18-48-54-34-74L-42-84L-26-82L-24-96L-10-88L-2-101L8-88L20-94L22-80C30-74 29-68 28-64C10-74-8-66-12-44Z" />
        : <><path className="am-hair" d="M-13-10C-42-16-46-56-32-74C-18-92 14-92 28-68C8-75-8-64-11-42Z" /><ellipse className="am-hair" cx="-10" cy="-98" rx="13" ry="15" /><path d="M-20-86H2" stroke={look.sash} strokeWidth="6" /></>}
      <circle className="am-earring" cx="-15" cy="-26" r="6" />
    </g>
  )
}
/** One puppet on its stick of string. `sit` swings the legs forward for whoever sits on the log. */
function Puppet({ look, pose: p, facing, x, size, sit = 0, drop = 0, skin, dim = 0 }: { look: Look; pose: Pose; facing: 1 | -1; x: number; size: number; sit?: number; drop?: number; skin: string; dim?: number }) {
  const scale = size * look.size, y = 510 - 150 * scale * (1 - drop) - p.lift, skirt = skirts[look.dress]
  return (
    <g transform={`translate(${x} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`} style={{ opacity: 1 - dim * 0.62, filter: dim > 0.6 ? 'blur(2.600px)' : undefined }}>
      <line className="am-string" x1="0" y1="50" x2="0" y2="900" />
      <g transform={`scale(${facing} 1)`}>
        <At x={0} y={0} angle={p.lean}><Arm x={10} y={-106} angles={p.back} look={look} skin={skin} /></At>
        <Leg x={-9} angle={p.legs - sit} skin={skin} />
        <Leg x={9} angle={-p.legs - sit} skin={skin} />
        <path className="am-dress" d={skirt.shape} fill={look.cloth} />
        <Holes d={skirt.hem} gap={7} size={3.4} />
        <Holes d="M-17 30a8 8 0 1 0 .1 0M17 34a8 8 0 1 0 .1 0M0 6a7 7 0 1 0 .1 0" gap={5} size={2.6} />
        <At x={0} y={0} angle={p.lean}>
          <At x={0} y={-120} angle={p.head}><Head look={look} skin={skin} /></At>
          <Body look={look} skin={skin} />
          <Arm x={-6} y={-104} angles={p.front} look={look} skin={skin} />
        </At>
      </g>
    </g>
  )
}

// ---------------- the river bank, cut from thinner leather ----------------
type Tone = 'far' | 'mid' | 'near' | 'leaf' | 'water' | 'brick' | 'cloth' | 'gold' | 'glow'
const Cut = ({ tone, d }: { tone: Tone; d: string }) => <path className={`am-cut am-cut-${tone}`} fillRule="evenodd" d={d} />
const Punch = ({ d, gap = 9, size = 3.2 }: { d: string; gap?: number; size?: number }) => <path className="am-punch" d={d} strokeDasharray={`0 ${gap}`} strokeWidth={size} />
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const ring = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`
function scallop(x: number, y: number, r: number, n: number) {
  const at = (i: number) => `${(x + r * Math.cos((2 * Math.PI * i) / n)).toFixed(1)} ${(y + r * Math.sin((2 * Math.PI * i) / n)).toFixed(1)}`, bump = ((Math.PI * r) / n) * 1.12
  return `M${at(0)}${range(n).map((i) => `A${bump.toFixed(1)} ${bump.toFixed(1)} 0 0 1 ${at(i + 1)}`).join('')}Z`
}
function Palm({ x, y, h, lean = 0, sway = 0 }: { x: number; y: number; h: number; lean?: number; sway?: number }) {
  const long = h * 0.44, frond = `M0 0Q${long * 0.5} ${-long * 0.4} ${long} ${long * 0.2}Q${long * 0.5} ${-long * 0.08} 0 0Z`
  return (
    <>
      <Cut tone="mid" d={`M${x - 8} ${y}Q${x + lean * 0.1} ${y - h * 0.5} ${x + lean - 4} ${y - h}h8Q${x + lean * 0.1 + 12} ${y - h * 0.5} ${x + 9} ${y}Z`} />
      <g transform={`translate(${x + lean} ${y - h}) rotate(${sway.toFixed(2)})`}>
        {[1, -1].flatMap((side) => [-66, -34, -4, 30].map((turn) => (
          <g key={`${side}${turn}`} transform={`scale(${side} 1) rotate(${turn})`}><Cut tone="leaf" d={frond} /><Punch d={`M${long * 0.2} ${-long * 0.1}Q${long * 0.55} ${-long * 0.2} ${long * 0.86} ${long * 0.1}`} gap={8} size={2.6} /></g>
        )))}
        <circle className="am-cut am-cut-brick" r="6" cx="-6" cy="5" /><circle className="am-cut am-cut-brick" r="6" cx="7" cy="6" />
      </g>
    </>
  )
}
const Hut = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><Cut tone="brick" d="M-44 0V-46H44V0ZM-10 0H12V-32H-10Z" /><Cut tone="mid" d="M-62-40Q-30-92 0-96Q30-92 62-40Q0-56-62-40Z" /><Punch d="M-50-50Q0-66 50-50M-30-68Q0-80 30-68" gap={8} size={3} /></g>
)
const blades = (x: number, way: number) => range(8).map((i) => { const tip = way * (i * 9 - 18), h = 74 + ((i * 37) % 60); return `M${x + way * i * 11} 540Q${x + way * i * 11 + tip * 0.2} ${520 - h * 0.6} ${x + way * i * 11 + tip} ${520 - h}Q${x + way * i * 11 + 8 + tip * 0.2} ${524 - h * 0.5} ${x + way * i * 11 + 8} 540Z` }).join('')
function RiverBank({ t }: { t: number }) {
  return (
    <>
      <circle className="am-cut am-cut-glow" cx="300" cy="128" r="65" /><Cut tone="gold" d={scallop(300, 128, 34, 16)} /><Punch d={ring(300, 128, 24)} gap={9} size={3} /><Punch d={ring(300, 128, 51)} gap={20} size={5} />
      <Cut tone="far" d="M-900 344Q-300 296-60 324Q120 340 260 326T560 318T1500 330V360H-900Z" />
      <Palm x={36} y={334} h={176} lean={26} sway={wave(t, 4.2) * 2.4} /><Palm x={92} y={336} h={128} lean={-16} sway={wave(t, 3.6, 0.3) * 2} /><Palm x={556} y={332} h={196} lean={-30} sway={wave(t, 4.8, 0.6) * 2.2} />
      <Hut x={488} y={334} s={0.72} /><Hut x={146} y={336} s={0.56} />
      <Cut tone="water" d="M-900 344H1500V620H-900Z" />
      <g transform={`translate(${(-t * 9) % 56} 0)`}>{range(4).map((row) => <Punch key={row} d={range(28).map((i) => `M${-420 + i * 56 + (row % 2) * 28} ${358 + row * 17}q14-9 28 0`).join('')} gap={7} size={2.4 + row * 0.3} />)}</g>
      <g transform={`translate(${300 + wave(t, 7) * 6} ${352 + wave(t, 2.6) * 1.6}) scale(.620)`}><Cut tone="cloth" d="M-4-26V-132Q62-104 58-34Z" /><Punch d="M8-104Q46-84 46-46M8-78Q30-66 32-44" gap={9} size={3} /><path className="am-rule" strokeWidth="4" d="M-6 0V-140" /><Cut tone="mid" d="M-78-24Q-58-6-40-6H46Q70-8 88-34Q80 22 40 24H-36Q-68 20-78-24Z" /><Punch d="M-58-2Q0 10 70-6" gap={10} size={3} /></g>
      <Cut tone="mid" d="M-900 446Q-200 428 60 448T420 442T760 430T1500 440V620H-900Z" /><Punch d="M-200 452Q0 440 90 460T430 454T780 444" gap={13} size={3.4} /><Punch d="M-40 480Q160 470 330 484T700 476" gap={22} size={4} />
    </>
  )
}
const Log = () => (
  <g transform="translate(402 492)">
    <Cut tone="brick" d="M-150-34H128Q146-34 146-8Q146 18 128 18H-150Q-134-8-150-34Z" /><Punch d="M-126-20H112M-128-8H118M-126 5H112" gap={15} size={3.8} />
    <Cut tone="gold" d={ring(-150, -8, 26)} /><Punch d={ring(-150, -8, 17)} gap={8} size={3} /><Punch d={ring(-150, -8, 8)} gap={6} size={2.6} /><Cut tone="mid" d="M20-32q8-24 26-30l8 8q-16 8-18 22Z" />
  </g>
)
const Gradients = ({ id }: { id: string }) => (
  <defs>{([['amber', '#b96a0d', '#8f6020'], ['umber', '#896547', '#5e4130']] as const).map(([n, a, b]) => <radialGradient key={n} id={`${id}${n}`} cx="46%" cy="42%" r="66%"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></radialGradient>)}</defs>
)

/** "Whose side are you on?" The lit cloth, two leather puppets and a string under each. One string is pulled at `pull` seconds. */
export function AppTheatre({ t, pull = 1.45 }: { t: number; pull?: number }) {
  const h = useHigh(), short = h < 640, id = 'am' + useId().replace(/\W/g, ''), curtain = useCloth('ajrakh', 390)
  const top = short ? 22 : 26, ch = short ? 262 : 366, cb = top + ch
  const vy = short ? 30 : 0, s = Math.min(390 / 600, ch / (520 - vy)), sx = (x: number) => 195 + (x - 300) * s
  const rise = loose((t - 0.45) / 1.1), tug = on(t, pull, 0.22) * (1 - on(t, pull + 0.3, 0.35)), chosen = loose((t - pull - 0.3) / 1), k = on(t, pull + 0.35, 0.5)
  const sway = (n: number) => wave(t, 2.9, n) * 4 * rise
  const base = between(P.hang, P.rest, rise)
  let a = between(base, P.tug, tug); a = between(a, P.proud, chosen)
  const b = between(base, P.bow, chosen)
  a = { ...a, front: [a.front[0] + sway(0), a.front[1] + sway(0.2)], back: [a.back[0] - sway(0.1), a.back[1]] }
  const bb: Pose = { ...b, front: [b.front[0] + sway(0.5), b.front[1] + sway(0.7) * 1.3], head: b.head + wave(t, 3.4) * 2.5 }
  const xa = sx(186), xb = sx(414), knot = short ? 326 : 446, down = tug * 22
  const q = short ? 408 : 576, hint = short ? 448 : 628
  return (
    <div className="am-theatre">
      <div className="am-cloth" style={{ top: em(top), height: em(ch) }}>
        <svg className="am-stage" viewBox={`0 ${vy} 600 ${520 - vy}`} preserveAspectRatio="xMidYMax meet">
          <Gradients id={id} />
          <RiverBank t={t} />
          <Log />
          <Puppet look={makhan} pose={bb} facing={-1} x={414} size={1.2} sit={58} drop={0.36} skin={`url(#${id}umber)`} dim={k} />
          <Puppet look={phatik} pose={a} facing={1} x={186} size={1.2} skin={`url(#${id}amber)`} />
          <Cut tone="near" d={blades(-34, 1)} /><Cut tone="near" d={blades(634, -1)} />
        </svg>
        <i className="am-light" /><i className="am-weave" />
        <div className="am-curtain" style={{ translate: `0 ${(-101 * go(t, 0.1, 0.95)).toFixed(2)}%`, backgroundImage: curtain ? `url(${curtain})` : undefined }} />
      </div>
      <div className="am-pelmet" style={{ height: em(top + 8) }}>
        <svg viewBox={`0 0 390 ${top + 8}`} width="100%" height="100%" preserveAspectRatio="none">
          <rect width="390" height={top} fill="#1c2150" />
          {range(20).map((i) => <g key={i} transform={`translate(${i * 20} ${top - 22})`}><path d="M2 2H18V9Q18 18 10 22Q2 18 2 9Z" fill="#f5f3ec" /><path d="M5 5H15V9Q15 15 10 18Q5 15 5 9Z" fill="#b8323a" /><circle cx="10" cy="10" r="2.400" fill="#f5f3ec" /></g>)}
          <path d={`M0 ${top - 24}H390`} stroke="#b8323a" strokeWidth="3" /><path d={`M0 ${top + 3}H390`} stroke="#f5f3ec" strokeWidth="1.600" strokeDasharray="6 5" opacity=".75" />
        </svg>
      </div>
      <Tassel />
      <svg className="ap-svg" viewBox={`0 0 390 ${h}`}>
        <path d={`M${xa} ${cb - 2}V${knot + down - 8}`} stroke="#f2b01e" strokeWidth="3" fill="none" />
        <path d={`M${xb} ${cb - 2}V${knot - 8}`} stroke="#c98a0b" strokeWidth="3" fill="none" opacity={1 - k * 0.45} />
        <Tie x={xa} y={knot + down} tied={k} s={1 + k * 0.1} />
        <g opacity={1 - k * 0.45}><Tie x={xb} y={knot} tied={0} /></g>
      </svg>
      <div className="am-name" style={{ left: em(xa - 80), top: em(knot + 16 + down * 0.4) }}><b>Phatik</b>{!short && <span style={{ opacity: 1 - k }}>Ringleader among the boys of the village</span>}</div>
      <div className="am-name" style={{ left: em(xb - 80), top: em(knot + 16), opacity: 1 - k * 0.4 }}><b>Makhan</b>{!short && <span style={{ opacity: 1 - k }}>His younger brother, who will not move</span>}</div>
      <At16 y={q} o={on(t, 0.5) * (1 - on(t, pull + 0.35, 0.25))}><p className="am-q">Whose side are you on?</p></At16>
      <At16 y={hint} o={on(t, 0.7) * (1 - on(t, pull + 0.35, 0.25))}><p className="am-hint">Pull a string.</p></At16>
      <At16 y={q} o={on(t, pull + 0.55, 0.4)} rise={(1 - on(t, pull + 0.55, 0.5)) * 14}><p className="am-q">You are with Phatik</p></At16>
      <At16 y={hint} o={on(t, pull + 0.75, 0.4)}><p className="am-hint">Say why. One line is enough.</p></At16>
      <At16 y={short ? 506 : 724} o={on(t, 1)}><p className="am-on">Keep a line, then read on&ensp;→</p></At16>
    </div>
  )
}

/** The words that stayed: they are heard, then tied into the thread as a knot. The book's own words, never invented ones. */
export function AppKeep({ t, kept = 'Makhan heard the order, and made it a point of honour to stick on.' }: { t: number; kept?: string }) {
  const h = useHigh(), short = h < 640, words = kept.split(' ')
  const speak = 0.6, talk = clamp((t - speak) / 0.2) * (1 - clamp((t - 1.65) / 0.25))
  const tie = settle((t - 2.05) / 0.45), lift = glide((t - 1.7) / 0.55)
  const line = short ? 362 : 486, mic = short ? 410 : 596, y0 = short ? 262 : 362, y1 = short ? 270 : 372
  const hum = (x: number) => Math.sin(x * 0.075 + t * 26) * Math.sin(Math.PI * x / 390) * 12 * talk * (0.55 + 0.45 * Math.sin(t * 9 + x * 0.01))
  const pts = Array.from({ length: 53 }, (_, i) => i * 7.5)
  const sag = (x: number) => mic - 34 + 34 * Math.sin((Math.PI * x) / 390) * (1 - talk * 0.6)
  const pulled = on(t, 1.75, 0.45), dip = 16 * (1 - tie * 0.45)
  const knotY = line + dip * 0.98
  return (
    <div className="am-keep">
      <Tassel />
      <svg className="ap-svg" viewBox={`0 0 390 ${h}`}>
        <path className="ap-cord" d="M16 46Q70 58 124 46" style={{ strokeWidth: 2.4 }} /><circle cx="70" cy="52" r="10" fill="#f2b01e" /><ellipse cx="66.500" cy="48.500" rx="3.500" ry="2" fill="#fff3cf" />
        <g opacity={1 - on(t, 2, 0.35)}><path className="ap-cord" d={'M' + pts.map((x) => `${x} ${(sag(x) + hum(x)).toFixed(1)}`).join('L')} /></g>
        {pulled > 0 && <><path className="ap-cord" d={`M0 ${line}Q195 ${line + dip * 2} 390 ${line}`} pathLength={1} strokeDasharray={`${pulled} 2`} />{t > 2.05 && <><Tie x={195} y={knotY} s={tie * 1.25} /><path d={`M192 ${knotY + 10}q-4 16-12 24M199 ${knotY + 10}q4 18 14 22`} stroke="#f2b01e" strokeWidth="2.600" fill="none" strokeLinecap="round" opacity={tie} /></>}</>}
      </svg>
      <At16 y={short ? 72 : 88} o={on(t, 0.05, 0.5)} rise={(1 - on(t, 0.05, 0.7)) * 18}><h4>What will<br />you keep<br />from this?</h4></At16>
      <At16 y={short ? 222 : 276} o={on(t, 0.3) * (short ? 1 - on(t, 0.5, 0.3) : 1)}><p className="am-sub">One line is enough. It is tied into your thread, on this device only.</p></At16>
      <At16 y={lerp(y1, y0, lift)}><p className="am-kept">{words.map((w, i) => <span key={i} style={{ opacity: on(t, speak + 0.1 + (words.slice(0, i).join(' ').length / kept.length) * 0.95, 0.18) }}>{w} </span>)}</p></At16>
      <div className="ap-bead" style={{ top: em(mic - 4), opacity: 1 - on(t, 1.95, 0.35), scale: String(1 + talk * 0.07 * (1 + wave(t, 0.32))) }}><svg viewBox="0 0 92 92" width="100%" height="100%"><circle cx="46" cy="46" r="45" fill="#f2b01e" /><path d="M8 62A42 42 0 0 0 84 62A45 45 0 0 1 8 62Z" fill="#c98a0b" opacity=".550" /><ellipse cx="32" cy="22" rx="13" ry="7" fill="#fff3cf" opacity=".850" transform="rotate(-28 32 22)" /></svg><span style={{ position: 'absolute', inset: '1.700em' }}><Mic /></span></div>
      <At16 y={mic + 56} o={1 - on(t, 1.95, 0.3)}><p className="am-center">{talk > 0.4 ? 'Listening' : 'Tap and speak'}</p></At16>
      <At16 y={mic + (short ? 88 : 100)} o={1 - on(t, 1.95, 0.3)}><p className="am-center am-link">Type instead</p></At16>
      {!short && <At16 y={mic + 138} o={1 - on(t, 1.95, 0.3)}><p className="am-center am-link">Nothing this time</p></At16>}
      <At16 y={line + (short ? 60 : 82)} o={on(t, 2.35, 0.4)}><p className="am-center am-tied">Your line is tied in.</p></At16>
      <span className="ap-btn" style={{ top: em(short ? 472 : 640), opacity: on(t, 2.55, 0.4), translate: `0 ${em((1 - on(t, 2.55, 0.5)) * 14)}` }}>Finish this part&ensp;→</span>
    </div>
  )
}

const homeBook = { title: 'The Home-Coming', titleHi: 'घर वापसी', cloth: 'jamdani' as const }
/** The next section's door: the book hangs from the thread, with one reason to go on. */
export function AppNext({ t }: { t: number }) {
  const h = useHigh(), short = h < 640
  const cw = short ? 112 : 180, ch = cw * 1.4, drop = short ? 88 : 138
  const swing = wave(t, 3.8) * 1.6 + 7 * (1 - on(t, 0.2, 1.3))
  const beam = short ? 58 : 86
  const y = drop + ch + (short ? 30 : 52)
  return (
    <div className="am-next">
      <Tassel />
      <span className="am-back">‹&ensp;All books</span>
      <svg className="ap-svg" viewBox={`0 0 390 ${h}`}><path className="ap-cord" d={`M-10 ${beam - 8}Q195 ${beam + 18} 400 ${beam - 8}`} pathLength={1} strokeDasharray={`${on(t, 0.05, 0.6)} 2`} /></svg>
      <div className="am-hang" style={{ left: em(195 - cw / 2 - 16), top: em(beam + 4), width: em(cw + 32), height: em(drop - beam - 4 + ch), rotate: `${swing.toFixed(2)}deg`, opacity: on(t, 0.15, 0.4) }}>
        <svg viewBox={`0 0 ${cw + 32} ${drop - beam - 4 + 6}`} width="100%" height={em(drop - beam - 4 + 6)}><path d={`M${cw / 2 + 16} 2L${24} ${drop - beam - 2}M${cw / 2 + 16} 2L${cw + 8} ${drop - beam - 2}`} stroke="#f2b01e" strokeWidth="2.800" fill="none" /><g transform={`translate(${cw / 2 + 16} 3)`}><Tie x={0} y={0} s={0.8} /></g></svg>
        <div className="am-cover" style={{ left: em(16), top: em(drop - beam - 4), width: em(cw), ['--cw' as string]: em(cw) }}><Cover book={homeBook} size="small" now /></div>
      </div>
      <At16 y={y} o={on(t, 0.5)}><p className="am-center am-of">Section 2 of 7 · 3 minutes</p></At16>
      <At16 y={y + 24} o={on(t, 0.65)} rise={(1 - on(t, 0.65, 0.8)) * 16}><h4 className="am-center">Next: The stranger</h4></At16>
      <At16 y={y + (short ? 70 : 92)} o={on(t, 1.05, 0.6)}><p className="am-center am-why">Phatik wiped his face, and sat down on the edge of a sunken barge on the river bank, and began to chew a piece of grass.</p></At16>
      <span className="ap-btn am-go" style={{ top: em(short ? 462 : 650), opacity: on(t, 1.6, 0.5) }}>Read The stranger&ensp;→</span>
      <At16 y={short ? 522 : 722} o={on(t, 1.8, 0.5)}><p className="am-center am-link">Stop here for today</p></At16>
    </div>
  )
}
