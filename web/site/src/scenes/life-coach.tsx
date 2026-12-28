// One window of a book coach at night, from outside: the cloth binding, the page block on top, button wheels on the line,
// and inside a lamp, a seat, a tear-off calendar, the sill with chai and the phone, and Meera.
import { useCloth } from '../art/cloth-url'
import type { ReactNode } from 'react'
import { clamp, lerp, rand, wave } from '../play/time'
import { Wheel } from '../world/Train'
import { Meera, type Pose } from './life-meera'

export const COACH_W = 410, COACH_H = 420, SILL = 318
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
export const TEAR = 4.2, EVERY = 0.18, LEAVES = 21

const Glass = ({ t, x }: { t: number; x: number }) => {
  const steam = 1 - clamp((t - 5) / 3.2)
  return (
    <g transform={`translate(${x} ${SILL})`}>
      <ellipse cx="0" cy="0" rx="25" ry="4.500" fill="rgb(40 16 8 / .35)" />
      <path d="M-18 -36L-13.500 -1.500Q0 1.500 13.500 -1.500L18 -36Z" fill="#e8f0ee" opacity=".45" />
      <path d="M-16.200 -28L-13 -3Q0 0 13 -3L16.200 -28Z" fill="#b06a34" /><ellipse cx="0" cy="-28" rx="16.200" ry="3.400" fill="#d39a63" />
      <path d="M-18 -36L-13.500 -1.500Q0 1.500 13.500 -1.500L18 -36" fill="none" stroke="#f5f3ec" strokeWidth="1.800" strokeLinejoin="round" /><ellipse cx="0" cy="-36" rx="18" ry="3.600" fill="none" stroke="#f5f3ec" strokeWidth="1.800" />
      {[-7, 0, 7].map((k) => <path key={k} d={`M${k * 1.35} -24L${k} -3`} stroke="#f5f3ec" strokeOpacity=".45" strokeWidth="1.400" />)}
      {steam > 0.01 && [-8, 1, 10].map((k, i) => <path key={k} d={`M${k} -41c${8 * wave(t, 2.1, i / 3)} -9 ${-8 * wave(t, 2.1, i / 3)} -15 0 -25s${6 * wave(t, 2.6, i / 4)} -12 0 -20`} fill="none" stroke="#fff" strokeOpacity={0.6 * steam} strokeWidth="3" strokeLinecap="round" />)}
    </g>
  )
}
/** The small phone standing on the sill. It lights up, and shakes as each slip leaves it. */
const SillPhone = ({ x, lit, buzz, count, gone }: { x: number; lit: number; buzz: number; count: number; gone: number }) => (
  <g transform={`translate(${x + buzz} ${SILL}) rotate(${buzz * 1.6})`} opacity={1 - gone}>
    <ellipse cx="0" cy="0" rx="22" ry="4" fill="rgb(40 16 8 / .35)" />
    <rect x="-17" y="-60" width="34" height="60" rx="7" fill="#12131d" stroke="#5a5d76" strokeWidth="1.600" />
    <rect x="-13.500" y="-55" width="27" height="50" rx="3" fill="#232a63" />
    {lit > 0 && <g opacity={lit}><rect x="-13.500" y="-55" width="27" height="50" rx="3" fill="#e9ecff" />{Array.from({ length: Math.min(4, count) }, (_, i) => <g key={i} transform={`translate(-10.500 ${-49 + i * 11})`}><rect width="21" height="8.500" rx="2" fill="#fff" stroke="#9aa0cc" strokeWidth=".8" /><rect x="2.500" y="2.800" width="12" height="2.600" rx="1.300" fill={['#b8323a', '#1f7f86', '#d2447a', '#3f7a4e'][i]} /></g>)}</g>}
  </g>
)
/** The day calendar on the wall. Each leaf torn off drifts down and some stay on the sill. */
const tornBy = (t: number) => Math.max(0, Math.min(LEAVES, Math.floor((t - TEAR) / EVERY) + 1))
const LEAF = 'M-27 -2H27V37L20 34L13 38L6 34L-1 38L-8 34L-15 38L-21 34L-27 37Z'
function Calendar({ t, x, y }: { t: number; x: number; y: number }) {
  const torn = tornBy(t)
  return (
      <g transform={`translate(${x} ${y})`}>
        <path d="M0 -30L-18 -16M0 -30L18 -16" stroke="#5b3a22" strokeWidth="2" /><circle cy="-30" r="3.500" fill="#2a1a10" />
        <rect x="-31" y="-18" width="62" height="64" rx="4" fill="#7a5230" />
        {torn < LEAVES && <path d="M-27 -2H27V42H-27Z" fill="#d9d2bc" />}
        <path d={LEAF} fill="#f8f4e6" /><text x="0" y="26" textAnchor="middle" className="life-day">{DAYS[torn % 7]}</text>
        <rect x="-31" y="-18" width="62" height="16" rx="4" fill="#b8323a" /><path d="M-26 -10H26" stroke="#f5d9b0" strokeWidth="1.600" strokeDasharray="4 3" />
      </g>
  )
}
/** Torn leaves on the wind. A third come to rest on the sill, a third fall away, and on a wide page a third are blown
    over her head and along the ground, so the days lie where they fell. */
function Leaves({ t, x, y, far }: { t: number; x: number; y: number; far: boolean }) {
  return (
    <>
      {Array.from({ length: tornBy(t) }, (_, i) => {
        const kind = i % 3 === 0 ? 'sill' : far && i % 3 === 2 ? 'blown' : 'gone'
        const u = (t - TEAR - i * EVERY) / (kind === 'sill' ? 1 : kind === 'gone' ? 1.2 : 1.45)
        if (u >= 1 && kind === 'gone') return null
        const a = clamp(u), y0 = y + 14, turn = (rand(i) - 0.5) * (kind === 'sill' ? 90 : 260)
        let px: number, py: number, sx = 1 - 0.3 * a, sy: number, spin: number
        if (kind === 'blown') {
          const v = 1 - (1 - a) ** 1.6, end = -18 - ((i - 2) / 3 + rand(i + 5) * 0.7) * 62, ground = COACH_H - 8 - rand(i + 9) * 16
          px = (1 - v) ** 2 * x + 2 * (1 - v) * v * (x - 150) + v * v * end
          py = (1 - v) ** 2 * y0 + 2 * (1 - v) * v * -70 + v * v * ground + Math.sin(v * 12 + i) * 9 * (1 - v)
          sx = 1 - 0.34 * a; sy = lerp(0.95 - 0.55 * Math.abs(Math.sin(a * 11 + i)), 0.42, a ** 4); spin = (rand(i) - 0.5) * (360 * (1 - a) + 70)
        } else {
          const endX = kind === 'sill' ? 268 + rand(i + 3) * 112 : x + 20 + rand(i + 3) * 120, endY = kind === 'sill' ? SILL + 2 - rand(i + 7) * 7 : COACH_H + 10
          px = x + (endX - x) * a + Math.sin(a * 7 + i) * 26 * (1 - a)
          py = y0 + (endY - y0) * a ** 1.7 - (kind === 'sill' ? 0 : Math.sin(Math.PI * a) * 46 * rand(i + 11))
          sy = kind === 'sill' ? 1 - 0.66 * a : 0.9 - 0.4 * Math.abs(Math.sin(a * 11 + i)); spin = turn * a + Math.sin(a * 9 + i) * 18 * (1 - a)
        }
        return <g key={i} transform={`translate(${px} ${py}) rotate(${spin}) scale(${sx} ${sy})`} opacity={u > 0.85 && kind === 'gone' ? (1 - u) / 0.15 : 1}><g transform="translate(0 -18)"><path d={LEAF} fill="#f4efdd" stroke="#a89c7c" strokeWidth="1.600" /><text x="0" y="26" textAnchor="middle" className="life-day" opacity=".8">{DAYS[i % 7]}</text></g></g>
      })}
    </>
  )
}

/** `own` is for a coach in another scene: its own name for the clips, its cloth, who sits in it, and a quiet wall. */
export interface Own { id: string; cover: string; cloth: string; drape?: string; who?: ReactNode; screen?: ReactNode; /** degrees its wheels have turned */ roll?: number }
export function Coach({ t, cx, up, pose, lit, buzz, count, dim, gone, own }: { own?: Own; t: number; cx: number; /** extra height above, for a phone-shaped page */ up: number; pose: Pose; lit: number; buzz: number; count: number; dim: number; gone: number }) {
  const wall = useCloth(own?.cloth ?? 'kantha', 600), drape = useCloth('ikat', 600), id = own?.id ?? 'life'
  const s = pose.s, face = SILL - 170, phoneX = cx + s * 122, chaiX = cx - s * 126, calX = 326, lampX = s < 0 ? cx - 98 : cx + 92
  return (
    <svg className="life-svg" viewBox={`0 ${-up} ${COACH_W} ${COACH_H + up}`} aria-hidden="true">
      <defs>
        <clipPath id={`${id}-cover`}><rect x="4" y={30 - up} width="398" height={342 + up} rx="20" /></clipPath>
        <clipPath id={`${id}-win`}><rect x="38" y={56 - up} width="334" height={280 + up} rx="34" /></clipPath>
      </defs>
      {/* back board, the block of pages, then the cloth */}
      <rect x="6" y={8 - up} width="394" height={360 + up} rx="18" fill="#191b2e" />
      <rect x="20" y={14 - up} width="376" height={340 + up} rx="8" fill="#efe8d6" />
      {[18.500, 22.500, 26.500].map((y) => <path key={y} d={`M22 ${y - up}H394`} stroke="#bfb293" strokeWidth="1.200" />)}
      <g clipPath={`url(#${id}-cover)`}>
        <rect x="4" y={30 - up} width="398" height={342 + up} fill={own?.cover ?? '#a92e36'} />
        {wall && <image href={wall} x="4" y={-40 - up} width="398" height={557 + up} preserveAspectRatio="xMidYMid slice" />}
        <rect x="4" y={30 - up} width="398" height={342 + up} fill="rgb(16 12 44 / .26)" />
        <rect x="4" y={30 - up} width="24" height={342 + up} fill="rgb(14 8 30 / .38)" /><path d={`M29 ${30 - up}V372`} stroke="rgb(255 255 255 / .26)" strokeWidth="1.600" />
        <rect x="4" y="354" width="398" height="18" fill="rgb(14 8 30 / .34)" />
      </g>
      <rect x="11" y={37 - up} width="384" height={328 + up} rx="15" fill="none" stroke="#f5e6c8" strokeOpacity=".75" strokeWidth="2.400" strokeDasharray="9 7" strokeLinecap="round" />
      {/* inside: a warm wall, the lamp's pool, the seat */}
      <g clipPath={`url(#${id}-win)`}>
        <rect x="38" y={56 - up} width="334" height={280 + up} fill="#dd9e52" />
        <ellipse cx={cx} cy="150" rx="176" ry="150" fill="#efba68" /><ellipse cx={cx} cy="138" rx="118" ry="104" fill="#f8d38a" />
        {[76, 108, 302, 336].map((x) => <path key={x} d={`M${x} ${56 - up}V336`} stroke="#8a4f22" strokeOpacity=".22" strokeWidth="1.600" strokeDasharray="7 6" />)}
        <g>
          <path d={`M${cx - 120} 336V224Q${cx - 120} 196 ${cx - 92} 196H${cx + 92}Q${cx + 120} 196 ${cx + 120} 224V336Z`} fill="#2f3577" />
          <path d={`M${cx - 110} 336V228Q${cx - 110} 206 ${cx - 88} 206H${cx + 88}Q${cx + 110} 206 ${cx + 110} 228V336`} fill="none" stroke="#c9ceff" strokeOpacity=".5" strokeWidth="2" strokeDasharray="6 5" />
          {[-84, -48, 48, 84].map((k) => [232, 272].map((y) => <circle key={`${k}${y}`} cx={cx + k} cy={y} r="4.500" fill="#1b2054" />))}
        </g>
        {/* the lamp */}
        <g transform={`translate(${lampX} ${56 - up})`}><path d="M0 0V26" stroke="#5b3a22" strokeWidth="3" /><path d="M-24 46Q-20 24 0 24Q20 24 24 46Z" fill="#1f7f86" /><path d="M-24 46H24" stroke="#f5f3ec" strokeWidth="2.600" strokeDasharray="5 3" /><ellipse cx="0" cy="48" rx="13" ry="6" fill="#fff3cf" /></g>
        {!own && <Calendar t={t} x={calX} y={98} />}
        {/* a curtain, tied back */}
        <clipPath id={`${id}-drape`}><path d={`M38 ${52 - up}H100C90 ${108 - up} 58 150 54 190C70 236 68 290 74 336H38Z`} /></clipPath>
        <g clipPath={`url(#${id}-drape)`}><rect x="38" y={52 - up} width="70" height={290 + up} fill="#2f6a62" />{drape && <image href={drape} x="30" y="40" width="190" height="266" preserveAspectRatio="xMidYMid slice" opacity=".22" />}<path d={`M62 ${52 - up}C56 ${110 - up} 44 150 44 190C50 240 46 290 50 336M82 ${52 - up}C72 ${110 - up} 54 150 50 188C62 240 60 290 66 336`} fill="none" stroke="rgb(8 24 30 / .45)" strokeWidth="6" strokeLinecap="round" /><path d={`M96 ${52 - up}C86 ${108 - up} 58 150 54 190C70 236 68 290 74 336`} fill="none" stroke="#f2e3c0" strokeWidth="2.400" strokeDasharray="6 5" /></g>
        <path d="M38 188Q50 196 57 186" fill="none" stroke="#f5d9b0" strokeWidth="7" strokeLinecap="round" />
        <g transform={`translate(${cx} ${face})`}>{own?.who ?? <Meera {...pose} />}</g>
        {dim > 0.005 && <rect x="38" y={56 - up} width="334" height={280 + up} fill="#121845" opacity={dim} />}
      </g>
      {/* the frame */}
      <rect x="38" y={56 - up} width="334" height={280 + up} rx="34" fill="none" stroke="rgb(14 8 30 / .34)" strokeWidth="24" />
      <rect x="38" y={56 - up} width="334" height={280 + up} rx="34" fill="none" stroke="#f3ecd8" strokeWidth="12" />
      <rect x="27" y={45 - up} width="356" height={302 + up} rx="44" fill="none" stroke="#f5e6c8" strokeOpacity=".8" strokeWidth="2" strokeDasharray="6 5" />
      {/* the sill, and what stands on it */}
      <rect x="24" y={SILL} width="362" height="20" rx="8" fill="#b98a55" /><rect x="24" y={SILL + 12} width="362" height="8" rx="4" fill="#8a6038" /><path d={`M34 ${SILL + 6}H376`} stroke="#f5d9b0" strokeOpacity=".8" strokeWidth="1.600" strokeDasharray="7 6" />
      <Glass t={t} x={chaiX} />
      <SillPhone x={phoneX} lit={lit} buzz={buzz} count={count} gone={gone} />{own?.screen}
      {/* her fingers, round the edge of the phone once she holds it */}
      <g opacity={clamp((pose.reach - 0.75) * 4) * (1 - gone)} fill="#c08259" stroke="#a2653f" strokeWidth="1.200">{[0, 1, 2].map((i) => <rect key={i} x={phoneX - s * 16 - 8} y={SILL - 43 + i * 9} width="16" height="8.500" rx="4.200" />)}</g>
      {!own && <Leaves t={t} x={calX} y={98} far={s < 0} />}
      {/* the underframe and its button wheels */}
      <path d="M22 378H386" stroke="#191b2e" strokeWidth="13" strokeLinecap="round" />
      {/* the box slung under a coach */}
      <rect x="138" y="378" width="152" height="36" rx="7" fill="#232a63" /><rect x="144" y="384" width="140" height="24" rx="4" fill="none" stroke="#c9ceff" strokeOpacity=".5" strokeWidth="1.600" strokeDasharray="6 5" />
      <path d="M190 378V414M238 378V414" stroke="#151a45" strokeWidth="3" />
      <g transform={`translate(0 ${COACH_H})`}>{[52, 106, 300, 354].map((x) => <g key={x} transform={own?.roll ? `rotate(${own.roll} ${x} -23)` : undefined}><Wheel x={x} r={23} /></g>)}</g>
    </svg>
  )
}
