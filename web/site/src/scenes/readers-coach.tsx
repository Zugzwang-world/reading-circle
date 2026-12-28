// One book coach seen side on at night, with ten windows. A lit window has a reader in it; a dark one has curtains,
// a star or two in the glass, sometimes someone asleep. Drawn 200 units wide, wheels and all.
import { memo } from 'react'
import { useCloth } from '../art/cloth-url'
import { rand } from '../play/time'
import { Reader, Wheel } from '../world/Train'

export interface Build { /** window height */ wh: number; /** padding above, between and below the rows */ pt: number; rg: number; pb: number; /** wheel radius */ r: number }
export const WW = 28.4, GAP = 8, X0 = 19, PAGES = 7
export const coachHigh = (b: Build) => PAGES + b.pt + b.wh * 2 + b.rg + b.pb + b.r * 2
/** How a window looks right now: `lit` 0 to 1, `blind` how far down it is, `gone` how much of the outline is drawn. */
export interface Pane { lit: number; blind: number; gone: number }

const DRAPES = ['#3a418a', '#55306a', '#23565f', '#5e2c45']
/** Windows where somebody has dozed off. */
const ASLEEP = new Set([14, 37, 71])

const Sleeper = ({ h }: { h: number }) => (
  <g transform={`translate(14.200 ${h}) scale(${Math.min(1, h / 28)})`}>
    <ellipse cx="-6" cy="-12" rx="9" ry="6.500" fill="#46519f" transform="rotate(-14 -6 -12)" />
    <circle cx="-4" cy="-15" r="6" fill="#6470bd" /><path d="M-10.500 -15C-11 -23 1 -24 2.500 -17C-2 -19 -6 -17.500 -7 -13Z" fill="#2a3170" />
    <path d="M-4.500 -14q1.800 1.600 3.600 0" fill="none" stroke="#141a47" strokeWidth=".9" strokeLinecap="round" />
    <path d="M-15 0C-13 -9 -6 -10 1 -8S14 -5 15 0Z" fill="#313b8a" /><path d="M-12 -3C-6 -7 4 -5 12 -2" fill="none" stroke="#8b95dd" strokeWidth=".8" strokeDasharray="2 1.700" />
  </g>
)
/** The night inside a window that nobody is reading at. */
const Dark = memo(({ g, h }: { g: number; h: number }) => {
  const kind = ASLEEP.has(g) ? 9 : Math.floor(rand(g + 3) * 6), c = DRAPES[Math.floor(rand(g + 17) * 4)]
  const drape = <><path d={`M0 0H10C9.500 ${h * 0.34} 4 ${h * 0.52} 5 ${h * 0.62}C7.500 ${h * 0.74} 7 ${h * 0.9} 8 ${h}H0Z`} fill={c} /><path d={`M4.500 0C4 ${h * 0.34} 1.500 ${h * 0.5} 2 ${h * 0.6}`} fill="none" stroke="rgb(8 8 30 / .45)" strokeWidth="1.200" /><path d={`M0 ${h * 0.6}L5.500 ${h * 0.63}`} stroke="#d9c9a0" strokeOpacity=".7" strokeWidth="1.600" /></>
  return (
    <>
      <rect width={WW} height={h} fill="#171d4d" /><rect width={WW} height={h * 0.42} fill="#111640" />
      <path d={`M${WW * 0.46} 0H${WW * 0.72}L${WW * 0.26} ${h}H0Z`} fill="#fff" opacity=".055" />
      {rand(g + 41) > 0.45 && [0, 1, 2].map((k) => <circle key={k} cx={4 + rand(g * 3 + k) * 21} cy={2 + rand(g * 5 + k) * h * 0.55} r={k ? 0.6 : 0.95} fill="#e9ecff" opacity={k ? 0.55 : 0.85} />)}
      {(kind === 0 || kind === 1) && drape}{kind === 1 && <g transform={`translate(${WW} 0) scale(-1 1)`}>{drape}</g>}
      {kind === 2 && <g transform={`translate(${WW} 0) scale(-1 1)`}>{drape}</g>}
      {kind === 3 && <><rect width={WW} height={h * 0.36} fill={c} />{[0.1, 0.2, 0.3].map((k) => <path key={k} d={`M0 ${h * k}H${WW}`} stroke="rgb(255 255 255 / .16)" strokeWidth=".8" />)}<path d={`M14.200 ${h * 0.36}v4`} stroke="#d9c9a0" strokeWidth=".7" /><circle cx="14.200" cy={h * 0.36 + 5} r="1.300" fill="#d9c9a0" /></>}
      {kind === 9 && <Sleeper h={h} />}
    </>
  )
})
function Window({ g, h, pane }: { g: number; h: number; pane?: Pane }) {
  const s = Math.min(1.16, h < 30 ? h / 22 : h / 25), face = rand(g + 21) > 0.5 ? -1 : 1, lit = pane?.lit ?? 0, down = pane?.blind ?? 0, gone = pane?.gone ?? 0, id = `rd-w${g}`
  return (
    <>
      <clipPath id={id}><rect width={WW} height={h} rx="5" /></clipPath>
      <g clipPath={`url(#${id})`}>
        <Dark g={g} h={h} />
        {lit > 0.01 && (
          <g opacity={lit}>
            <rect width={WW} height={h} fill="#ffd489" /><ellipse cx="14.200" cy={h * 0.4} rx="14" ry={h * 0.46} fill="#ffe7b0" />
            <path d={`M14.200 0v${h * 0.1}`} stroke="#8a5a2a" strokeWidth=".8" /><path d={`M10.700 ${h * 0.1 + 3.400}q3.500 -6 7 0Z`} fill="#1f7f86" />
            <g transform={`translate(${14.2 - face * 1.8} ${h}) scale(${s}) translate(-14.200 ${-h})`}><Reader n={g} w={WW} h={h} /></g>
            {down > 0 && <g><rect width={WW} height={h * down} fill="#b8323a" />{Array.from({ length: 6 }, (_, i) => <path key={i} d={`M0 ${((i + 0.5) * h * down) / 6}H${WW}`} stroke={i % 2 ? '#f5d9b0' : '#7f1d28'} strokeWidth="1.100" />)}<path d={`M0 ${h * down}H${WW}`} stroke="#5d121c" strokeWidth="2" /><path d={`M21 ${h * down}v4.500`} stroke="#5d121c" strokeWidth=".8" /><circle cx="21" cy={h * down + 5.500} r="1.700" fill="#f5f3ec" /></g>}
          </g>
        )}
      </g>
      <rect width={WW} height={h} rx="5" fill="none" stroke={lit > 0.5 ? '#fff6dc' : '#d8d0bb'} strokeWidth="1.900" />
      <rect x="-2.300" y="-2.300" width={WW + 4.600} height={h + 4.600} rx="6.800" fill="none" stroke="rgb(8 8 30 / .5)" strokeWidth=".9" strokeDasharray="3 2.200" />
      {gone > 0 && <rect x="-4" y="-4" width={WW + 8} height={h + 8} rx="8.500" fill="none" stroke="#fdf6e3" strokeWidth="1.700" pathLength={1} strokeDasharray={`${gone} 2`} />}
    </>
  )
}
const PALE = new Set(['khadi', 'jamdani', 'violetjamdani'])
export function RdCoach({ n, cloth, b, panes, turn }: { n: number; cloth: string; b: Build; panes: Record<number, Pane>; /** how far the wheels have turned, degrees */ turn: number }) {
  const u = useCloth(cloth, 420), cover = b.pt + b.wh * 2 + b.rg + b.pb, high = coachHigh(b), id = `rd-c${n}`
  return (
    <svg className="rd-coach" viewBox={`0 0 200 ${high}`} aria-hidden="true">
      {/* coupling, back board, block of pages */}
      <path d={`M196 ${PAGES + cover - 14}H210`} stroke="#191b2e" strokeWidth="4" /><circle cx="201.500" cy={PAGES + cover - 14} r="3.600" fill="#f2b01e" />
      <rect x="1" y="0" width="196" height={cover + 4} rx="6" fill="#191b2e" />
      <rect x="7" y="2.500" width="187" height={cover} rx="3" fill="#efe8d6" /><path d="M9 4.500H192M9 6H192" stroke="#bfb293" strokeWidth=".6" />
      <clipPath id={id}><rect y={PAGES} width="198" height={cover} rx="6" /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect y={PAGES} width="198" height={cover} fill="#343a78" />
        {u && <image href={u} y={PAGES - (278 - cover) / 2 - ((n % 3) - 1) * 18} width="198" height="278" preserveAspectRatio="xMidYMid slice" />}
        <rect y={PAGES} width="198" height={cover} fill={PALE.has(cloth) ? 'rgb(14 12 46 / .44)' : 'rgb(14 12 46 / .24)'} />
        <rect y={PAGES} width="13" height={cover} fill="rgb(10 8 30 / .42)" /><path d={`M13.500 ${PAGES}v${cover}`} stroke="rgb(255 255 255 / .26)" strokeWidth=".9" />
        <rect y={PAGES + cover - 6} width="198" height="6" fill="rgb(10 8 30 / .32)" />
      </g>
      <rect x="3" y={PAGES + 3} width="192" height={cover - 6} rx="4.500" fill="none" stroke="#f5e6c8" strokeOpacity=".55" strokeWidth=".9" strokeDasharray="4 3" />
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i} transform={`translate(${X0 + (i % 5) * (WW + GAP)} ${PAGES + b.pt + Math.floor(i / 5) * (b.wh + b.rg)})`}><Window g={n * 10 + i} h={b.wh} pane={panes[i]} /></g>
      ))}
      <path d={`M9 ${PAGES + cover + 2.500}H190`} stroke="#191b2e" strokeWidth="5" strokeLinecap="round" />
      <g transform={`translate(0 ${high})`}>{[27, 27 + b.r * 2.3, 171 - b.r * 2.3, 171].map((x) => <g key={x} transform={`rotate(${turn} ${x} ${-b.r})`}><Wheel x={x} r={b.r} /></g>)}</g>
    </svg>
  )
}
