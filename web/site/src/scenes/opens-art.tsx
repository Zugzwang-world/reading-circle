// The drawings behind the six windows: cloth-cut readers and a lamp, leather shadow puppets on strings, a stitched leaf,
// a crayon creature and a cotton hand. The small windows and the large views are made of the same pieces.
import { memo } from 'react'
import { clamp, wave } from '../play/time'

export const INK = '#191b2e', COTTON = '#f5f3ec', TURMERIC = '#f2b01e', MADDER = '#b8323a', LEAF = '#3f7a4e', LAC = '#d2447a', TEAL = '#1f7f86', INDIGO = '#232a63'

// ---------- readers ----------
export type Who = 'child' | 'girl' | 'woman' | 'man' | 'grandfather' | 'grandmother'
const look: Record<Who, { skin: string; top: string; low: string; hair: string; s: number }> = {
  child: { skin: '#a9744f', top: TURMERIC, low: '#3b4a9a', hair: '#17131f', s: 0.76 },
  girl: { skin: '#c08a62', top: '#27949c', low: '#7a2456', hair: '#221a26', s: 0.9 },
  woman: { skin: '#8a5a3c', top: LAC, low: '#8f2458', hair: '#17131f', s: 1 },
  man: { skin: '#6f4630', top: '#4f9a63', low: '#e9e4d5', hair: '#1c161c', s: 1.02 },
  grandfather: { skin: '#a9744f', top: '#ece7d8', low: '#b9b19b', hair: '#f1eee6', s: 1 },
  grandmother: { skin: '#c08a62', top: '#c4404a', low: '#8f1f29', hair: '#dcd8d0', s: 0.95 },
}
/** Where a reader's hands are, from the middle of where they sit: the thread starts here. */
export const hands = (who: Who, f: number): [number, number] => [f * 18 * look[who].s, -19 * look[who].s]
export const Person = memo(({ who, f = 1 }: { who: Who; f?: number }) => {
  const c = look[who]
  return (
    <g transform={`scale(${f * c.s} ${c.s})`}>
      <ellipse cx="0" cy="1" rx="28" ry="4.500" fill="rgb(10 4 20 / .35)" />
      {who === 'grandfather' && <path d="M-22 2L-28 -46Q-28 -53 -20 -51" fill="none" stroke="#b98a55" strokeWidth="3.500" strokeLinecap="round" />}
      <path d="M-26 0C-27 -13 -12 -17 -1 -12C10 -18 27 -13 26 0Z" fill={c.low} /><path d="M-21 -3C-13 -9 -6 -7 -1 -5C6 -9 16 -9 22 -4" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="1" strokeDasharray="2.400 2" />
      <path d="M-15 -8C-16 -30 -11 -40 0 -40S16 -30 15 -8C8 -4 -8 -4 -15 -8Z" fill={c.top} />
      {(who === 'woman' || who === 'grandmother') && <><path d="M-12 -34C-2 -28 8 -18 14 -8L7 -6C0 -18 -9 -26 -15 -26Z" fill={who === 'woman' ? '#f5c6da' : '#f2d9a0'} /><path d="M-11 -31C-1 -25 6 -17 11 -8" fill="none" stroke={c.low} strokeWidth="1" strokeDasharray="2 1.600" /></>}
      {(who === 'man' || who === 'grandfather' || who === 'child') && <path d="M0 -38V-13" stroke={c.low} strokeOpacity=".8" strokeWidth="1.300" strokeDasharray="2 2.400" />}
      <rect x="-3.500" y="-43" width="7" height="7" fill={c.skin} />
      {who === 'girl' && <path d="M-8 -53C-19 -44 -14 -34 -19 -22" fill="none" stroke={c.hair} strokeWidth="6" strokeLinecap="round" />}
      {who === 'child' && <><circle cx="-10" cy="-60" r="5" fill={c.hair} /><circle cx="9" cy="-61" r="5" fill={c.hair} /></>}
      <circle cx="0" cy="-51" r="11.500" fill={c.skin} />
      <path d="M10.500 -53Q15 -49 10.500 -47Z" fill={c.skin} />
      {who === 'grandfather' ? <><path d="M-11 -48C-17 -58 -8 -64 -4 -62C-9 -58 -9 -53 -8 -48Z" fill={c.hair} /><path d="M-3 -46C3 -48 11 -47 11 -44C11 -35 3 -33 -1 -37C-4 -39 -5 -44 -3 -46Z" fill={c.hair} /></>
        : <path d={who === 'man' ? 'M-11 -52C-13 -67 12 -68 12 -57C6 -60 0 -59 -4 -56C-6 -53 -7 -49 -8 -48Z' : 'M-11.500 -47C-16 -66 11 -69 12.500 -55C5 -60 -2 -59 -4 -54C-5 -50 -6 -46 -8 -45Z'} fill={c.hair} />}
      {(who === 'woman' || who === 'grandmother') && <><circle cx="-13" cy="-53" r="6.500" fill={c.hair} /><circle cx="-13" cy="-53" r="6.500" fill="none" stroke={who === 'woman' ? '#f5f3ec' : '#8f1f29'} strokeWidth="1.400" strokeDasharray="1.600 2.200" /></>}
      <circle cx="5.500" cy="-52" r="1.500" fill={INK} />
      {who === 'man' && <path d="M5 -45.500Q9 -48 13 -45" fill="none" stroke={c.hair} strokeWidth="2.400" strokeLinecap="round" />}
      {who === 'grandmother' && <><circle cx="6" cy="-51.500" r="4.200" fill="none" stroke={INK} strokeWidth="1.100" /><path d="M2 -52L-8 -53" stroke={INK} strokeWidth="1" /></>}
      {who !== 'man' && who !== 'grandfather' && <path d="M5 -45Q7.500 -43.500 9.500 -45.500" fill="none" stroke={INK} strokeOpacity=".7" strokeWidth="1" strokeLinecap="round" />}
      <path d="M-5 -31Q4 -19 15 -19" fill="none" stroke={c.top} strokeWidth="7.500" strokeLinecap="round" /><path d="M-5 -31Q4 -19 15 -19" fill="none" stroke="rgb(10 4 20 / .25)" strokeWidth="1" />
      <circle cx="18" cy="-19" r="3.800" fill={c.skin} />
    </g>
  )
})

/** A brass lamp on its stand, origin at its foot. lit is 0 to 1. */
export function Diya({ t, lit }: { t: number; lit: number }) {
  const f = 1 + wave(t, 1.3) * 0.06 + wave(t, 0.47, 0.3) * 0.035
  return (
    <g>
      <ellipse cx="0" cy="0" rx="24" ry="5" fill="#8a6a2a" /><path d="M-14 -2C-8 -8 -5 -12 -5 -20H5C5 -12 8 -8 14 -2Z" fill="#c9a24a" /><rect x="-4" y="-38" width="8" height="20" fill="#b08a38" /><ellipse cx="0" cy="-26" rx="8" ry="3" fill="#c9a24a" />
      <path d="M-30 -48C-26 -34 26 -34 30 -48L36 -52L-30 -50Z" fill="#c9a24a" /><path d="M-30 -49.500H34" stroke="#f0d58a" strokeWidth="2.400" strokeLinecap="round" /><path d="M-22 -43C-10 -37 10 -37 22 -43" fill="none" stroke="#8a6a2a" strokeWidth="1.400" strokeDasharray="3 2.400" />
      {lit > 0.01 && <g transform={`translate(0 -52) scale(${lit} ${lit * f})`}><path d="M0 0C-11 0 -12 -13 0 -34C12 -13 11 0 0 0Z" fill="#f29a1e" /><path d="M0 -1C-7 -2 -7 -10 0 -23C7 -10 7 -2 0 -1Z" fill={TURMERIC} /><path d="M0 -2C-3 -3 -3 -7 0 -13C3 -7 3 -3 0 -2Z" fill="#fff6d6" /></g>}
    </g>
  )
}

// ---------- shadow puppets ----------
export interface Pose { lean: number; a1: number; a2: number }
export const REST: Pose = { lean: 3, a1: 22, a2: 34 }
export const BOW: Pose = { lean: 46, a1: 44, a2: 26 }
export const RAISE: Pose = { lean: -7, a1: 148, a2: 24 }
export const mixPose = (a: Pose, b: Pose, k: number): Pose => ({ lean: a.lean + (b.lean - a.lean) * k, a1: a.a1 + (b.a1 - a.a1) * k, a2: a.a2 + (b.a2 - a.a2) * k })
const rad = Math.PI / 180
/** Where the joints are. The puppet's hip is at (x, y); angles run from hanging down towards the way it faces. */
export function joints(x: number, y: number, f: number, s: number, p: Pose) {
  const up = (len: number, fwd = 0): [number, number] => { const b = p.lean * rad; return [x + f * s * (Math.sin(b) * len + Math.cos(b) * fwd), y - s * (Math.cos(b) * len - Math.sin(b) * fwd)] }
  const shoulder = up(48), head = up(78, 2), crown = up(96, 0)
  const bend = (from: [number, number], a: number, len: number): [number, number] => [from[0] + f * s * Math.sin(a * rad) * len, from[1] + s * Math.cos(a * rad) * len]
  const elbow = bend(shoulder, p.a1, 27), hand = bend(elbow, p.a1 + p.a2, 27)
  return { shoulder, head, crown, elbow, hand }
}
const Limb = ({ a, b, w, fill }: { a: [number, number]; b: [number, number]; w: number; fill: string }) => <><path d={`M${a}L${b}`} stroke="#2a130a" strokeWidth={w + 2.6} strokeLinecap="round" /><path d={`M${a}L${b}`} stroke={fill} strokeWidth={w} strokeLinecap="round" /><path d={`M${a}L${b}`} stroke="#fde9b0" strokeWidth={w * 0.2} strokeLinecap="round" strokeDasharray={`0 ${w * 0.62}`} /></>
const Rivet = ({ at, r }: { at: [number, number]; r: number }) => <><circle cx={at[0]} cy={at[1]} r={r} fill="#2a130a" /><circle cx={at[0]} cy={at[1]} r={r * 0.38} fill="#fde9b0" /></>
/** One leather puppet. kind 0 wears a red kurta and a tuft, kind 1 a green one and a turban. */
export function Puppet({ x, y, f, s, pose, kind }: { x: number; y: number; f: number; s: number; pose: Pose; kind: 0 | 1 }) {
  const j = joints(x, y, f, s, pose)
  const coat = kind ? '#2f7a55' : '#b5342f', low = kind ? '#7a2456' : '#2d3b8a', skin = '#c67a3a'
  const leg = (dx: number) => { const knee: [number, number] = [x + f * s * (dx + 4), y + s * 30], foot: [number, number] = [x + f * s * dx, y + s * 60]; return <><Limb a={[x + f * s * dx * 0.5, y + s * 2]} b={knee} w={11 * s} fill={skin} /><Limb a={knee} b={foot} w={9 * s} fill={skin} /><path d={`M${foot[0] - f * s * 4} ${foot[1] + s * 2}h${f * s * 17}`} stroke="#2a130a" strokeWidth={6 * s} strokeLinecap="round" /></> }
  return (
    <g>
      {leg(-10)}{leg(10)}
      <g transform={`translate(${x} ${y}) scale(${f * s} ${s})`}>
        <path d="M-17 -6L17 -6L27 34Q12 40 3 30L-3 30Q-12 40 -27 34Z" fill={low} stroke="#2a130a" strokeWidth="2" strokeLinejoin="round" />
        <path d="M-20 29Q-10 34 -3 24M3 24Q10 34 20 29" fill="none" stroke="#fde9b0" strokeWidth="2.600" strokeLinecap="round" strokeDasharray="0 6" />
      </g>
      <g transform={`translate(${x} ${y}) rotate(${f * pose.lean}) scale(${f * s} ${s})`}>
        <path d="M-14 0C-18 -18 -23 -40 -17 -52Q0 -62 15 -52C22 -40 17 -18 13 0Z" fill={coat} stroke="#2a130a" strokeWidth="2.200" />
        <path d="M-15 -3H14" stroke={TURMERIC} strokeWidth="5.500" /><path d="M0 -52L1 -8" stroke="#fde9b0" strokeWidth="2.800" strokeLinecap="round" strokeDasharray="0 7" /><path d="M-13 -40Q0 -30 13 -42" fill="none" stroke="#fde9b0" strokeWidth="2.400" strokeLinecap="round" strokeDasharray="0 5.500" />
        <rect x="-4" y="-64" width="9" height="10" fill={skin} />
        {/* the head in side view, nose forward */}
        <path d="M-10 -62C-20 -68 -20 -88 -4 -92C8 -95 17 -87 16 -80L22 -72L16 -70Q19 -67 15 -65Q15 -58 6 -59L2 -62Z" fill={skin} stroke="#2a130a" strokeWidth="2" strokeLinejoin="round" />
        {kind
          ? <><path d="M-18 -80C-24 -100 0 -108 14 -98C19 -94 18 -88 14 -87C2 -93 -8 -89 -18 -80Z" fill={MADDER} stroke="#2a130a" strokeWidth="2" /><path d="M-17 -82L-26 -68L-18 -70L-17 -60L-11 -76Z" fill={MADDER} stroke="#2a130a" strokeWidth="1.600" /><path d="M-14 -90C-4 -99 6 -99 13 -94" fill="none" stroke="#fde9b0" strokeWidth="2.400" strokeLinecap="round" strokeDasharray="0 5" /></>
          : <><path d="M-12 -63C-24 -72 -21 -95 -4 -95C2 -102 12 -99 13 -92C16 -90 17 -86 15 -84C6 -90 -4 -88 -8 -82C-11 -76 -8 -68 -12 -63Z" fill="#1f1512" /></>}
        <path d="M2 -79Q8 -85 14 -79Q8 -75 2 -79Z" fill="#fde9b0" stroke="#2a130a" strokeWidth="1.200" /><circle cx="9" cy="-79.500" r="2.200" fill="#2a130a" />
        <circle cx="-4" cy="-68" r="3.200" fill={TURMERIC} stroke="#2a130a" strokeWidth="1" />
      </g>
      <Limb a={j.shoulder} b={j.elbow} w={11 * s} fill={coat} /><Limb a={j.elbow} b={j.hand} w={8.500 * s} fill={skin} />
      <circle cx={j.hand[0]} cy={j.hand[1]} r={6 * s} fill={skin} stroke="#2a130a" strokeWidth="1.600" />
      <Rivet at={j.shoulder} r={4 * s} /><Rivet at={j.elbow} r={3.400 * s} /><Rivet at={[x, y]} r={3.600 * s} />
    </g>
  )
}

// ---------- the leaf ----------
export const LEAF_D = 'M66 332C48 214 126 124 236 130C300 133 346 156 392 128C392 232 342 314 256 338C190 356 108 358 66 332Z'
/** A stitched leaf, drawn in a 400 by 500 space: its middle is (222, 243), its stalk end (66, 334). */
export const Leaf = memo(() => (
  <g>
    <path d={LEAF_D} fill="#1c4a2c" transform="translate(5 9)" opacity=".55" />
    <path d={LEAF_D} fill="#4f9a5a" />
    <path d={LEAF_D} fill="#3f8450" transform="translate(222 243) scale(.88 .86) translate(-222 -243)" />
    <path d={LEAF_D} fill="none" stroke="#dcefc8" strokeWidth="3" strokeDasharray="10 8" transform="translate(222 243) scale(.945 .935) translate(-222 -243)" />
    <path d="M70 334C130 312 188 270 234 236S330 176 374 146" fill="none" stroke="#cfe7b4" strokeWidth="7" strokeLinecap="round" />
    <path d="M140 296C142 252 132 224 112 204M200 260C206 220 200 188 184 164M270 212C276 190 278 172 272 154M150 291C190 300 228 300 262 286M214 250C254 254 296 244 328 222" fill="none" stroke="#cfe7b4" strokeWidth="4" strokeLinecap="round" strokeDasharray="11 8" />
  </g>
))
/** Points along a polyline-ish cubic, for beads that travel. */
export const bez = (p: number[][], u: number): [number, number] => { const v = 1 - u; return [0, 1].map((i) => v * v * v * p[0][i] + 3 * v * v * u * p[1][i] + 3 * v * u * u * p[2][i] + u * u * u * p[3][i]) as [number, number] }

/** The sun: a turmeric patch with stitched rays. */
export const Sun = ({ x, y, r, rays = 1 }: { x: number; y: number; r: number; rays?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), l = r * (i % 2 ? 1.62 : 1.9); return <path key={i} d={`M${c * r * 1.24} ${s * r * 1.24}L${c * l} ${s * l}`} stroke={TURMERIC} strokeWidth={r * 0.11} strokeLinecap="round" opacity={rays} /> })}
    <circle r={r} fill={TURMERIC} /><circle r={r * 0.78} fill="none" stroke="#a86f00" strokeWidth={r * 0.07} strokeDasharray={`${r * 0.2} ${r * 0.16}`} /><circle cx={-r * 0.3} cy={-r * 0.32} r={r * 0.22} fill="#ffe49a" />
  </g>
)

// ---------- the crayon creature: ours, not from any book ----------
type Crayon = { d: string; c: string; w?: number; leg?: number }
export const CREATURE: Crayon[] = [
  { d: 'M-40 -45C-42 -64 -20 -75 2 -73C28 -72 43 -60 40 -43C38 -25 18 -16 -4 -18C-30 -20 -42 -30 -40 -45', c: '#c8323c', w: 6 },
  { d: 'M24 -68C20 -86 34 -97 49 -93C64 -88 65 -66 50 -59C38 -54 27 -57 24 -68', c: '#c8323c', w: 6 },
  { d: 'M34 -92C27 -110 16 -106 19 -99M50 -93C54 -112 68 -108 64 -98', c: '#2f3a96', w: 4.5 },
  { d: 'M39 -79l1 1.500M53 -77l1 1.500', c: INK, w: 7 },
  { d: 'M38 -67C43 -61 50 -61 55 -68', c: INK, w: 3.5 },
  { d: 'M-39 -50C-58 -52 -66 -70 -54 -76C-44 -80 -40 -66 -50 -65', c: '#2f7a46', w: 6 },
  { d: 'M-22 -54c8 -9 15 2 5 7c-6 2 -9 -3 -5 -7M2 -38c9 -8 15 4 4 8c-7 1 -8 -4 -4 -8M8 -61c7 -5 11 3 3 6', c: '#e59a00', w: 5 },
  { d: 'M-27 -23L-31 0l10 0', c: '#2f3a96', w: 5.500, leg: 0 },
  { d: 'M-9 -19L-9 0l10 0', c: '#2f3a96', w: 5.500, leg: 1 },
  { d: 'M13 -19L13 0l10 0', c: '#2f3a96', w: 5.500, leg: 2 },
  { d: 'M29 -25L32 0l10 0', c: '#2f3a96', w: 5.500, leg: 3 },
]
/** Drawn line by line as `drawn` goes 0 to 1; `walk` swings its legs (0 stands still). */
export function Creature({ drawn, walk, stride }: { drawn: number; walk: number; stride: number }) {
  const n = CREATURE.length
  return (
    <g transform={`translate(0 ${-Math.abs(Math.sin(stride * Math.PI)) * 5 * walk}) rotate(${Math.sin(stride * Math.PI) * 3 * walk})`}>
      {CREATURE.map((s, i) => {
        const p = clamp(drawn * n - i); if (p <= 0) return null
        const sw = s.leg === undefined ? 0 : Math.sin(stride * Math.PI + (s.leg % 2) * Math.PI) * 24 * walk
        const x0 = s.leg === undefined ? 0 : [-27, -9, 13, 29][s.leg]
        return (
          <g key={i} transform={sw ? `rotate(${sw} ${x0} -21)` : undefined} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={s.d} stroke={s.c} strokeWidth={s.w} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - p} opacity=".92" />
            <path d={s.d} stroke={s.c} strokeWidth={(s.w ?? 5) * 0.45} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - p} opacity=".55" transform="translate(1.800 -1.600)" />
          </g>
        )
      })}
    </g>
  )
}

// ---------- a hand cut from undyed cotton, one finger up ----------
const cloth = { fill: '#efe8d6', stroke: '#8f7f5c', strokeWidth: 2 }, seam = { fill: 'none', stroke: '#8f7f5c', strokeWidth: 1.6, strokeDasharray: '5 4', strokeLinecap: 'round' as const }
/** In a 220 by 330 space: the raised finger runs from y 14 to 180 about x 86. */
export const Hand = memo(() => (
  <g strokeLinejoin="round">
    <path d="M62 270L166 266L186 330H44Z" fill={MADDER} /><path d="M58 262L170 258L173 280L56 284Z" fill="#8f2430" stroke={TURMERIC} strokeWidth="2" strokeDasharray="6 5" />
    <path d="M62 150C60 130 76 126 110 128L172 138C190 150 190 196 176 228L164 268L68 272C48 240 40 190 62 150Z" {...cloth} />
    <rect x="66" y="14" width="42" height="176" rx="21" {...cloth} />
    <path d="M76 36C78 24 96 24 98 36C97 45 77 45 76 36Z" fill="#f8f3e6" stroke="#8f7f5c" strokeWidth="1.400" />
    <path d="M72 84C82 89 92 89 102 84M72 132C82 137 92 137 102 132" {...seam} />
    <rect x="106" y="126" width="34" height="72" rx="17" {...cloth} /><rect x="138" y="134" width="32" height="68" rx="16" {...cloth} /><rect x="167" y="148" width="28" height="56" rx="14" {...cloth} />
    <path d="M114 178C120 182 126 182 132 178M145 182C151 186 157 186 163 182" {...seam} />
    <path d="M52 188C56 176 70 176 82 188L136 210C152 218 146 240 128 238L84 232C64 228 46 208 52 188Z" {...cloth} />
    <path d="M120 219C128 219 136 224 134 232M70 250C90 242 140 244 160 236" {...seam} />
  </g>
))
