// The host is a voice, so it is drawn as a light: a hurricane lantern on a station's hook. Its flame is a thread that
// swells as it speaks. Cut in, and it sinks and leans towards you to listen.
import { rand } from '../play/time'

const B = { brass: '#c9a24a', dark: '#7a5a1c', madder: '#a8303a', deep: '#6d1c26', ink: '#1a1420', cream: '#f5f3ec' }
/** Hangs from (0, 0); 100 across and 186 high. `v` is how loud, `lit` whether it burns, `listen` how far it leans in, `left` how much of the two minutes is left. */
export function Lamp({ t, v, lit, listen, left, side = 1 }: { t: number; v: number; lit: number; listen: number; left: number; side?: 1 | -1 }) {
  const high = (12 + 34 * v * (1 - listen * 0.6)) * lit, w = 7 + 5 * v, sway = Math.sin(t * 5.2) * 1.6 * v, n = 10
  // the flame's edge, a wavy thread up one side and down the other
  const edge = (a: 1 | -1) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, body = Math.sin(Math.PI * Math.min(1, u * 1.25 + 0.08)) ** 0.8 * (1 - u * 0.55); return [a * body * w + sway * u * 2 + Math.sin(u * 9 + t * 19 + a) * v * 2.2 * u, 121 - u * high] })
  const flame = `M${[...edge(-1), ...edge(1).reverse()].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`
  const glow = lit * (0.42 + 0.5 * v) * (1 - listen * 0.45)
  return (
    <g>
      <defs><radialGradient id="ho-glow"><stop offset="0" stopColor="#ffd983" stopOpacity=".95" /><stop offset=".35" stopColor="#f5b03a" stopOpacity=".42" /><stop offset="1" stopColor="#f2b01e" stopOpacity="0" /></radialGradient></defs>
      <circle cx="0" cy="92" r={118 + 26 * v} fill="url(#ho-glow)" opacity={glow} />
      {/* rings of stitches: the voice, going out */}
      {lit > 0.3 && [0, 1, 2].map((i) => { const u = (t * 0.55 + i / 3) % 1; return <circle key={i} cx="0" cy="92" r={58 + u * 78} fill="none" stroke="#ffe0a0" strokeOpacity={v * (1 - u) * 0.85 * (1 - listen)} strokeWidth="2.400" strokeDasharray="9 8" strokeLinecap="round" transform={`rotate(${rand(i) * 40 + t * 4} 0 92)`} /> })}
      <g transform={`rotate(${listen * 9 * side + Math.sin(t * 1.1) * 0.8} 0 0)`}>
        <circle r="5" fill="none" stroke={B.dark} strokeWidth="4" />
        <path d="M-37 66C-38 24 -16 5 0 5S38 24 37 66" fill="none" stroke={B.dark} strokeWidth="4.600" strokeLinecap="round" />
        <path d="M-37 66C-38 24 -16 5 0 5S38 24 37 66" fill="none" stroke={B.brass} strokeWidth="2.200" strokeLinecap="round" />
        {/* the two minutes: a thread round the glass that runs out */}
        <circle cx="0" cy="92" r="49" fill="none" stroke="rgb(20 12 30 / .5)" strokeWidth="7" opacity={lit} />
        <circle cx="0" cy="92" r="49" fill="none" stroke="#f2b01e" strokeWidth="4.600" pathLength={1} strokeDasharray={`${Math.max(0.001, left)} 2`} strokeLinecap="round" transform="rotate(-90 0 92)" opacity={lit} />
        {/* chimney and cap */}
        <path d="M-10 26H10L13 38H-13Z" fill={B.deep} /><path d="M-22 38H22L27 52H-27Z" fill={B.madder} /><path d="M-24 47H24" stroke={B.cream} strokeOpacity=".7" strokeWidth="1.500" strokeDasharray="4 3" /><rect x="-20" y="52" width="40" height="7" rx="2" fill={B.brass} stroke={B.dark} strokeWidth="1.400" />
        {/* the side pipes */}
        <path d="M-27 48C-40 50 -39 64 -39 74V126C-39 134 -34 136 -28 137M27 48C40 50 39 64 39 74V126C39 134 34 136 28 137" fill="none" stroke={B.deep} strokeWidth="7" strokeLinecap="round" /><path d="M-27 48C-40 50 -39 64 -39 74V126M27 48C40 50 39 64 39 74V126" fill="none" stroke="#d4666c" strokeWidth="1.800" strokeLinecap="round" />
        {/* the glass, the flame, the wire */}
        <path d="M-17 59C-34 76 -33 104 -19 126H19C33 104 34 76 17 59Z" fill={lit > 0.02 ? '#ffe7ad' : '#9aa3c9'} fillOpacity={0.3 + 0.34 * lit * (0.4 + v)} stroke="#fff6df" strokeOpacity=".8" strokeWidth="1.800" />
        {lit > 0.02 && <><path d={flame} fill="#f2a01e" /><path d={flame} fill="#fff3c4" transform="translate(0 121) scale(.52 .56) translate(0 -121)" /></>}
        <path d="M-9 66C-22 80 -22 96 -15 110" fill="none" stroke="#fff" strokeOpacity=".65" strokeWidth="3.200" strokeLinecap="round" />
        <path d="M-30 86H30M-30 102H30" stroke={B.dark} strokeWidth="1.700" opacity=".7" />
        {/* the burner and the tank */}
        <rect x="-15" y="120" width="30" height="10" rx="2.500" fill={B.brass} stroke={B.dark} strokeWidth="1.400" /><circle cx="24" cy="129" r="4.400" fill={B.brass} stroke={B.dark} strokeWidth="1.400" />
        <path d="M-32 132H32C42 140 41 158 34 164H-34C-41 158 -42 140 -32 132Z" fill={B.madder} /><path d="M-36 148H36" stroke={B.cream} strokeOpacity=".75" strokeWidth="1.700" strokeDasharray="5 4" strokeLinecap="round" /><path d="M-34 164H34L31 170H-31Z" fill={B.deep} />
      </g>
    </g>
  )
}
