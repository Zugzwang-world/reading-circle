// The train of books. The engine is a spool of turmeric thread behind a needle: it sews the line it runs on.
// Each coach is a book lying on its long edge, bound in its own cloth, with readers at the windows. Wheels are buttons.
// Drawn with the rail at y = 0 and the needle's point at x = 0, so everything else is to the left and above.
import { memo } from 'react'
import { useCloth } from '../art/cloth-url'
import { rand } from '../play/time'

export const COACH = 178, ENGINE = 236
const C = { ink: '#191b2e', turmeric: '#f2b01e', deep: '#c98a0b', cotton: '#f5f3ec', madder: '#b8323a', wood: '#b98a55', wood2: '#8a6038', indigo: '#232a63', steel: '#cdd3df' }

export const Wheel = ({ x, r = 13, fill = C.cotton }: { x: number; r?: number; fill?: string }) => (
  <g transform={`translate(${x} ${-r})`}><g className="wh">
    <circle r={r} fill={fill} /><circle r={r - 0.9} fill="none" stroke="rgb(20 20 50 / .28)" strokeWidth="1.8" /><circle r={r * 0.62} fill="rgb(20 20 50 / .1)" stroke="rgb(20 20 50 / .22)" strokeWidth="1" />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => <circle key={`${a}${b}`} cx={a * r * 0.24} cy={b * r * 0.24} r={r * 0.115} fill={C.ink} />)}
    <path d={`M${-r * 0.24} ${-r * 0.24}L${r * 0.24} ${r * 0.24}M${r * 0.24} ${-r * 0.24}L${-r * 0.24} ${r * 0.24}`} stroke={C.madder} strokeWidth={r * 0.15} strokeLinecap="round" />
  </g></g>
)
const skins = ['#8a5a3c', '#6f4630', '#a9744f', '#c08a62'], hair = ['#17131f', '#221a26', '#3a2a2c', '#c9c4bb'], wear = ['#d2447a', '#3f7a4e', '#f2b01e', '#1f7f86', '#b8323a', '#e9e4d5']
/** Someone at a window, reading. */
export const Reader = memo(({ n, w = 34, h = 30 }: { n: number; w?: number; h?: number }) => {
  const k = Math.floor(rand(n) * 4), a = Math.floor(rand(n + 9) * 6), flip = rand(n + 21) > 0.5 ? -1 : 1, bun = rand(n + 31) > 0.45, book = wear[(a + 3) % 6]
  return (
    <g transform={`translate(${w / 2} ${h}) scale(${flip} 1)`}>
      <path d={`M-13 1C-13 -8 -7 -10 0 -10S11 -8 12 1Z`} fill={wear[a]} /><path d="M-9 -2C-6 -6 6 -6 9 -2" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth=".8" strokeDasharray="1.6 1.6" />
      <circle cx="1" cy="-15.500" r="5.600" fill={skins[k]} /><path d={bun ? 'M-5 -14C-6 -23 7 -23 6.500 -17C2 -19 -1 -18 -2 -13Z' : 'M-4.600 -15C-5 -22 7 -22 6.300 -17C3 -18.500 -2 -18 -3 -14Z'} fill={hair[k]} />{bun && <circle cx="-5" cy="-19" r="2.700" fill={hair[k]} />}
      <path d="M6 -8L16 -11V-2L6 1Z" fill={book} /><path d="M6 -8L16 -11" stroke="#fff" strokeOpacity=".7" strokeWidth="1.200" />
    </g>
  )
})
const Coach = memo(({ x, cloth, label, n, lit }: { x: number; cloth: string; label: string; n: number; lit: string }) => {
  const u = useCloth(cloth, 220), W = COACH - 12, H = 74, y = -22 - H, id = `co${n}`
  return (
    <g transform={`translate(${x} 0)`}>
      <path d={`M${W - 2} -30H${W + 14}`} stroke={C.ink} strokeWidth="3.500" /><circle cx={W + 6} cy="-30" r="3.600" fill={C.turmeric} />
      {/* the block of pages shows above the cover, and the back board behind it */}
      <rect x="1" y={y - 7} width={W - 2} height={H} rx="4" fill="#191b2e" /><rect x="7" y={y - 4.500} width={W - 11} height={H} rx="2" fill="#efe8d6" />
      {[0, 1].map((k) => <path key={k} d={`M8 ${y - 2.800 + k * 1.700}H${W - 6}`} stroke="#c8bd9f" strokeWidth=".6" />)}
      <clipPath id={id}><rect width={W} height={H} rx="4" /></clipPath>
      <g transform={`translate(0 ${y})`}>
        <g clipPath={`url(#${id})`}><rect width={W} height={H} fill="#3a3f7c" />
          {u && <image href={u} width={W} height={W * 1.4} y={-40 - (n % 3) * 26} preserveAspectRatio="xMidYMin slice" />}
          <rect width="13" height={H} fill="rgb(14 12 36 / .34)" /><path d={`M13.500 0V${H}`} stroke="rgb(255 255 255 / .22)" strokeWidth="1" /><rect y={H - 9} width={W} height="9" fill="rgb(14 12 36 / .22)" />
          <rect width={W} height={H} rx="4" fill="none" stroke="rgb(14 12 36 / .3)" strokeWidth="2" /></g>
        <rect x="24" y="6.500" width={W - 34} height="17" rx="2.500" fill={C.cotton} /><rect x="26" y="8.500" width={W - 38} height="13" rx="1.500" fill="none" stroke="#b8a980" strokeWidth=".7" strokeDasharray="2.400 1.800" />
        <text x={24 + (W - 34) / 2} y="19" textAnchor="middle" className="co-t">{label}</text>
        {[0, 1, 2].map((k) => <g key={k} transform={`translate(${25 + k * 45} 29)`}><clipPath id={`${id}${k}`}><rect width="36" height="31" rx="5" /></clipPath><rect width="36" height="31" rx="5" fill={lit} /><g clipPath={`url(#${id}${k})`}><Reader n={n * 7 + k} w={36} h={31} /></g><rect width="36" height="31" rx="5" fill="none" stroke="#f5f3ec" strokeWidth="2.200" /><rect x="-2.500" y="-2.500" width="41" height="36" rx="7" fill="none" stroke="rgb(20 20 50 / .35)" strokeWidth="1" strokeDasharray="3 2.400" /></g>)}
      </g>
      <path d={`M10 -20H${W - 8}`} stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
      {[30, 58, W - 56, W - 28].map((c) => <Wheel key={c} x={c} />)}
    </g>
  )
})
const Engine = memo(() => (
  <g transform={`translate(${-ENGINE} 0)`}>
    <path d="M8 -22H196" stroke={C.ink} strokeWidth="7" strokeLinecap="round" />
    {/* the cab, a small house of cloth */}
    <path d="M8 -26V-96H66V-26Z" fill={C.madder} /><path d="M12 -30V-92H62V-30Z" fill="none" stroke="#f5d9b0" strokeWidth="1.200" strokeDasharray="4 3" /><path d="M1 -96C20 -106 54 -106 73 -96L71 -90H3Z" fill={C.indigo} /><path d="M6 -94C24 -101 50 -101 68 -94" fill="none" stroke={C.turmeric} strokeWidth="1.200" strokeDasharray="4 3" />
    <rect x="20" y="-84" width="34" height="29" rx="4" fill="#ffd98a" /><g transform="translate(20 -84)"><g transform="translate(17 29)"><path d="M-12 1C-12 -8 -7 -10 0 -10S11 -8 12 1Z" fill="#1f7f86" /><circle cx="1" cy="-15" r="5.600" fill="#8a5a3c" /><path d="M-5.500 -16H7.500L6 -21H-4Z" fill="#232a63" /></g></g><rect x="20" y="-84" width="34" height="29" rx="4" fill="none" stroke={C.cotton} strokeWidth="2.200" />
    {/* the boiler: a wooden spool, wound with the thread */}
    <g><rect x="78" y="-83" width="98" height="52" rx="9" fill={C.turmeric} /><g className="wound">{Array.from({ length: 21 }, (_, i) => <path key={i} d={`M${79 + i * 4.700} -83C${83 + i * 4.700} -66 ${75 + i * 4.700} -48 ${80.500 + i * 4.700} -31`} stroke={i % 3 ? C.deep : '#ffd467'} strokeOpacity={i % 3 ? 0.55 : 0.9} strokeWidth="1.300" fill="none" />)}</g>
      <rect x="78" y="-83" width="98" height="16" rx="8" fill="#fff" opacity=".2" />
      <rect x="66" y="-91" width="15" height="68" rx="6" fill={C.wood} /><rect x="66" y="-91" width="6" height="68" rx="3" fill={C.wood2} opacity=".5" /><rect x="174" y="-91" width="15" height="68" rx="6" fill={C.wood} /><rect x="183" y="-91" width="6" height="68" rx="3" fill={C.wood2} opacity=".55" /></g>
    {/* a thimble for a chimney */}
    <path d="M140 -82L144 -112C145 -118 164 -118 165 -112L169 -82Z" fill={C.steel} /><path d="M138.500 -82H170.500" stroke="#98a1b5" strokeWidth="4.500" strokeLinecap="round" />{[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <circle key={`${r}${c}`} cx={148 + c * 4.600 - (r % 2) * 1.200} cy={-107 + r * 7} r="1.250" fill="#7f899f" />))}<path d="M147 -111L145 -88" stroke="#fff" strokeOpacity=".7" strokeWidth="2.200" strokeLinecap="round" />
    <circle cx="104" cy="-87" r="8" fill={C.madder} /><path d="M97 -87H111" stroke="#fff" strokeOpacity=".5" strokeWidth="1.200" strokeDasharray="2 1.600" />
    {/* the lamp is the app's golden bead */}
    <circle cx="194" cy="-66" r="9.500" fill={C.turmeric} /><circle cx="191" cy="-69.500" r="3" fill="#fff3cf" /><circle cx="194" cy="-66" r="9.500" fill="none" stroke={C.deep} strokeWidth="1.500" />
    {/* the needle, and the thread through its eye */}
    <path d="M186 -40C200 -44 206 -38 209 -30.500" fill="none" stroke={C.turmeric} strokeWidth="3" strokeLinecap="round" />
    <g className="needle"><path d="M196 -37.500C199 -40.500 205 -38.500 209 -34L236 0L203 -28C198 -32 193.500 -34.500 196 -37.500Z" fill={C.steel} /><path d="M200 -35.500L208 -28.500" stroke="#191b2e" strokeWidth="2.200" strokeLinecap="round" /><path d="M210 -30L230 -7" stroke="#fff" strokeOpacity=".8" strokeWidth="1.100" /></g>
    <Wheel x={36} r={16} fill="#f2b01e" /><Wheel x={88} r={13} /><Wheel x={122} r={13} /><Wheel x={156} r={13} /><path className="rod" d="M88 -13H156" stroke={C.ink} strokeWidth="3.600" strokeLinecap="round" />
  </g>
))
export interface CoachSpec { cloth: string; label: string }
export const TRAIN: CoachSpec[] = [
  { cloth: 'kanjivaram', label: 'Scripture' }, { cloth: 'kantha', label: 'Novel' }, { cloth: 'ajrakh', label: 'Textbook' }, { cloth: 'phulkari', label: 'Children' }, { cloth: 'madras', label: 'Hindi stories' }, { cloth: 'ikat', label: 'Self-help' }, { cloth: 'bandhani', label: 'Folk tale' }, { cloth: 'chapan', label: 'Short story' },
]
export const Train = memo(({ coaches = TRAIN, lit = '#ffd98a' }: { coaches?: CoachSpec[]; lit?: string }) => <><Engine />{coaches.map((c, i) => <Coach key={i} n={i + 1} x={-ENGINE - 4 - COACH * (i + 1)} {...c} lit={lit} />)}</>)
