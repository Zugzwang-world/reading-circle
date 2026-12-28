// Meera at her window, in flat cloth pieces sewn down: the same family as the small readers in the train, drawn large.
// Everything is placed around the middle of her face (0, 0). One unit is a tenth of a rem at laptop size.
import { clamp, lerp } from '../play/time'

export interface Pose {
  /** Which side the phone is on: -1 left, 1 right. */ s: 1 | -1
  /** Head: 0 on the page, 1 on the phone. */ look: number
  /** 1 a small smile, 0 a flat mouth. */ smile: number
  /** The book: 1 open, 0 shut. */ open: number
  /** How far the book has sunk to the sill. */ sink: number
  /** The hand on the phone side has left the book for the phone. */ reach: number
  /** The head's slow rise and fall while she reads. */ bob: number
  /** The page number, and a leaf in the air (0 to 1), or none. */ page: number | string; flip: number
  /** Speaking: how far the mouth is open. */ talk?: number
}
export const C = { skin: '#c08259', shade: '#a2653f', line: '#7d3f31', hair: '#1c1420', strand: '#4a3752', kurta: '#1f7f86', deep: '#155a60', dupatta: '#d2447a', dupattaDeep: '#a82f5c', cotton: '#f5f3ec', cream: '#f3ecd8', ink: '#191b2e', madder: '#b8323a', madderDeep: '#83222a', gold: '#e3a52c', thread: '#f2b01e' }
export const stitch = { fill: 'none', stroke: C.cotton, strokeOpacity: 0.72, strokeWidth: 1.7, strokeDasharray: '5 4', strokeLinecap: 'round' as const }

/** A thumb lying on the page, and the heel of the hand on the cover's edge. Drawn for the hand on the right. */
export const Palm = ({ skin = C.skin, shade = C.shade }) => (
  <g>
    <path d="M-4 6C-2 -6 12 -10 19 -1C25 8 21 24 8 27C-2 28 -8 18 -4 6Z" fill={skin} />
    <path d="M4 1C0 -10 -8 -17 -15 -15C-21 -13 -20 -5 -13 -4C-8 -2 -5 3 -3 11C1 12 6 8 4 1Z" fill={skin} />
    <path d="M-3 9C-5 2 -9 -2 -13 -4" fill="none" stroke={shade} strokeWidth="1.6" strokeLinecap="round" />
    <path d="M-17 -12C-15 -13 -12 -12 -11 -10" fill="none" stroke="#f0c7a8" strokeWidth="2" strokeLinecap="round" />
    <path d="M8 12Q14 13 19 9M7 19Q13 20 18 16" fill="none" stroke={shade} strokeWidth="1.500" strokeLinecap="round" />
  </g>
)
export const Fingers = ({ skin = C.skin, shade = C.shade }) => <g fill={skin} stroke={shade} strokeWidth="1.200"><rect x="-23" y="13" width="12.500" height="20" rx="6.200" transform="rotate(38 -17 23)" /><rect x="-12" y="15" width="13" height="21" rx="6.500" transform="rotate(28 -6 25)" /><rect x="0" y="15" width="13" height="20" rx="6.500" transform="rotate(16 6 25)" /></g>

/** The open book, tipped towards us. `o` shuts its two halves. */
export function OpenBook({ o, page, flip }: { o: number; page: number | string; flip: number }) {
  const half = (a: 1 | -1) => (
    <g transform={`scale(${a * Math.max(0.12, o)} 1)`}>
      <path d="M0 101C18 90 50 87 80 95L89 154C57 148 25 152 0 167Z" fill={C.madder} />
      <path d="M80 95L89 154C57 148 25 152 0 167" fill="none" stroke={C.madderDeep} strokeWidth="3" strokeLinejoin="round" />
      <path d="M4 103C22 95 48 93 75 99L82 147" {...stitch} strokeOpacity={0.55} />
      <path d="M0 99C18 87 48 85 74 92L82 149C54 144 22 146 0 161Z" fill="#d8ceb2" />
      <path d="M0 98C18 86 48 84 74 90L81 144C54 139 22 141 0 156Z" fill={a > 0 ? C.cream : '#ece3cc'} />
      {(a > 0 ? [0, 1, 2] : [0, 1, 2, 3, 4]).map((k) => <path key={k} d={`M${10 + k * 0.6} ${107 + k * 7.6}C28 ${99 + k * 7.6} 46 ${97 + k * 7.6} ${66 + k * 0.8} ${101 + k * 7.6}`} fill="none" stroke="#8b8270" strokeWidth="2.200" strokeDasharray={k % 2 ? '11 3 7 3 14 3' : '8 3 12 3 6 3'} strokeLinecap="round" />)}
    </g>
  )
  const u = clamp(flip), x = 76 * Math.cos(Math.PI * u), up = Math.sin(Math.PI * u) * 30
  return (
    <g>
      {half(-1)}{half(1)}
      <path d="M0 98V163" stroke="#a89c7d" strokeWidth="2" />
      {o > 0.7 && <text x="36" y="140" textAnchor="middle" className="life-pno" transform="rotate(-4 36 140)">{page}</text>}
      {flip > 0 && flip < 1 && o > 0.95 && <path d={`M0 98C${x * 0.3} ${82 - up} ${x * 0.72} ${78 - up} ${x} ${90 - up * 0.9}L${x * 1.07} ${144 - up * 0.75}C${x * 0.7} ${136 - up * 0.8} ${x * 0.3} ${140 - up * 0.5} 0 156Z`} fill={u < 0.5 ? '#fbf6e6' : '#e4dabd'} stroke="#b9ad8c" strokeWidth="1.400" strokeLinejoin="round" />}
    </g>
  )
}
/** The book shut, with the thread's end marking page 12. */
const ShutBook = ({ page }: { page: number | string }) => (
  <g>
    <path d="M-52 120L46 112L55 148L-44 158Z" fill={C.madder} stroke={C.madderDeep} strokeWidth="3" strokeLinejoin="round" />
    <path d="M-44 158L55 148L56 158L-43 169Z" fill={C.cream} /><path d="M-43 162L55 152M-43 165.500L55.500 155" stroke="#b9ad8c" strokeWidth="1" />
    <path d="M-43 169L56 158L57 163L-42 174Z" fill={C.madderDeep} />
    <path d="M-42 126L40 119L46 143L-36 151Z" {...stitch} />
    <path d="M20 115C18 104 26 100 24 90" fill="none" stroke={C.thread} strokeWidth="3.600" strokeLinecap="round" />
    <g transform="translate(24 80) rotate(7)"><path d="M-21 -13H21V11L0 17L-21 11Z" fill={C.cream} stroke="#a89c7c" strokeWidth="1.400" /><text y="7" textAnchor="middle" className="life-pno">{page}</text></g>
  </g>
)

export function Meera({ s, look, smile, open, sink, reach, bob, page, flip, talk = 0 }: Pose) {
  const turn = look * s, fx = turn * 8.5, fy = lerp(3.5, 1.5, look), eyes = clamp((look - 0.25) / 0.5)
  const head = `translate(${turn * 4} ${bob}) rotate(${turn * 8 + (1 - look) * -2} 0 34)`
  const down = sink * 15, gx = lerp(46, 74, open), gy = lerp(146, 134, open)
  const hands = ([-1, 1] as const).map((a) => {
    const mine = a === s ? reach : 0
    return { a, x: lerp(a * gx, a * 108, mine), y: lerp(gy + down, 133, mine) }
  })
  const bookShut = open < 0.22
  return (
    <g>
      {/* behind the head: the hair and the bun, with a string of jasmine */}
      <g transform={head}>
        <g transform={`translate(${-s * 30 - fx * 0.5} -46)`}>
          <circle r="22" fill={C.hair} /><path d="M-15 -8C-4 -19 12 -15 17 -3M-17 4C-6 -8 10 -6 15 7M-10 14C-4 6 6 7 9 15" fill="none" stroke={C.strand} strokeWidth="2.200" strokeLinecap="round" />
          {Array.from({ length: 9 }, (_, i) => { const g = (-0.12 + i * 0.155) * Math.PI, x = Math.cos(g) * 22 * -s, y = -Math.sin(g) * 22 + 2; return <g key={i} transform={`translate(${x} ${y})`}><circle r="4.600" fill="#fbf8ee" /><circle r="1.400" fill={C.gold} /></g> })}
        </g>
        <path d="M-41 -6C-46 -46 -22 -61 1 -61C27 -61 46 -44 41 -4C40 10 36 22 28 31L-28 31C-36 22 -40 9 -41 -6Z" fill={C.hair} />
      </g>
      {/* shoulders and kurta */}
      <path d="M-16 48C-34 55 -66 60 -79 84C-90 106 -93 150 -95 190L95 190C93 150 90 106 79 84C66 60 34 55 16 48Q0 66 -16 48Z" fill={C.kurta} />
      <path d="M-70 88C-81 112 -85 152 -87 188M70 88C81 112 85 152 87 188" {...stitch} />
      {[[-44, 98], [38, 92], [-30, 128], [44, 132], [-52, 166], [22, 172], [-12, 160], [58, 170]].map(([x, y]) => <path key={`${x}${y}`} d={`M${x} ${y - 4}l3.200 4-3.200 4-3.200-4Z`} fill={C.cotton} opacity=".42" />)}
      {/* the neck, and the shadow the chin throws on it */}
      <path d="M-13 24L-14.500 52Q0 66 14.500 52L13 24Z" fill={C.skin} />
      <g transform={head}><path d="M-13.500 30Q0 47 13.500 30L13.500 37Q0 53 -13.500 37Z" fill={C.shade} opacity=".75" /></g>
      <path d="M-18 48Q0 70 18 48" fill="none" stroke={C.cream} strokeWidth="5" strokeLinecap="round" />
      <path d="M-20 53Q0 77 20 53" fill="none" stroke={C.gold} strokeWidth="3" strokeDasharray=".1 7" strokeLinecap="round" />
      <path d="M0 63V104" stroke={C.deep} strokeWidth="2.400" /><circle cx="0" cy="72" r="2.400" fill={C.cream} /><circle cx="0" cy="86" r="2.400" fill={C.cream} />
      {/* the dupatta over one shoulder, away from the phone */}
      <g transform={`scale(${-s} 1)`}>
        <path d="M19 49C40 52 62 60 73 76C66 112 58 152 54 190L24 190C31 140 30 94 19 49Z" fill={C.dupatta} />
        <path d="M24 56C36 96 36 144 30 190" fill="none" stroke={C.dupattaDeep} strokeWidth="6" />
        <path d="M63 72C58 112 52 152 48 190" fill="none" stroke={C.cream} strokeWidth="3" />
        <path d="M56 70C52 112 46 152 42 190" {...stitch} />
        {[[44, 80], [46, 104], [42, 128], [42, 152], [38, 176]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="3" fill={C.cream} opacity=".9" />)}
      </g>
      {/* the face */}
      <g transform={head}>
        <g fill={C.skin}><ellipse cx={-35.500 - fx * 0.35} cy="3" rx="6" ry="8" /><ellipse cx={35.500 - fx * 0.35} cy="3" rx="6" ry="8" /></g>
        <path d="M-36 -10C-36 -38 -19 -50 0 -50C19 -50 36 -38 36 -10C36 16 19 39 0 40C-19 39 -36 16 -36 -10Z" fill={C.skin} />
        {([-1, 1] as const).map((a) => <g key={a} transform={`translate(${a * 37.500 - fx * 0.35} 11)`}><circle cy="1" r="2.200" fill={C.gold} /><path d="M-6.500 13C-6.500 3 6.500 3 6.500 13Z" fill={C.gold} /><path d="M-5 16h.1M0 17h.1M5 16h.1" stroke={C.gold} strokeWidth="3.400" strokeLinecap="round" /></g>)}
        {/* hair, parted in the middle */}
        <path d={`M${fx * 0.55} -52C-24 -53 -41 -38 -39 -2C-38 6 -36 9 -34 9C-33 -8 -29 -17 -20 -24C-11 -30 ${-4 + fx * 0.55} -36 ${fx * 0.55} -45C${4 + fx * 0.55} -36 11 -30 20 -24C29 -17 33 -8 34 9C36 9 38 6 39 -2C41 -38 24 -53 ${fx * 0.55} -52Z`} fill={C.hair} />
        <path d="M-5 -48C-19 -45 -31 -34 -35 -15M-6 -43C-15 -37 -24 -32 -30 -20M5 -48C19 -45 31 -34 35 -15M6 -43C15 -37 24 -32 30 -20" fill="none" stroke={C.strand} strokeWidth="1.800" strokeLinecap="round" />
        <g transform={`translate(${fx} ${fy})`}>
          <circle cx="0" cy="-22" r="2.700" fill={C.madder} />
          <path d={`M-23 ${-10 - eyes * 2}Q-15 ${-16 - eyes * 2} -7 ${-12 - eyes}M23 ${-10 - eyes * 2}Q15 ${-16 - eyes * 2} 7 ${-12 - eyes}`} fill="none" stroke={C.hair} strokeWidth="2.600" strokeLinecap="round" />
          {([-1, 1] as const).map((a) => (
            <g key={a} transform={`translate(${a * 14.500} 0)`}>
              {eyes < 0.4 && <g fill="none" stroke={C.hair} strokeLinecap="round"><path d="M-8.500 -1Q0 7 8.500 -1" strokeWidth="2.800" /><path d={`M${a * 8.500} -1l${a * 4} 2.500M${a * 5.500} 2l${a * 2.500} 3.500`} strokeWidth="1.700" /></g>}
              {eyes >= 0.4 && <g transform={`scale(1 ${clamp(eyes * 1.3 - 0.15, 0.35, 1)})`}><path d="M-9 0Q0 -10 9 0Q0 8.500 -9 0Z" fill="#fbf7ee" /><circle cx={s * 3} cy="0.500" r="4.500" fill={C.hair} /><circle cx={s * 3 - 1.500} cy="-1.400" r="1.400" fill="#fff" /><path d={`M-9.500 0Q0 -11.500 9.500 0M${a * 9.500} 0l${a * 3.500} -2`} fill="none" stroke={C.hair} strokeWidth="2.400" strokeLinecap="round" /></g>}
            </g>
          ))}
          <path d="M1 3C2.500 9 4.500 13 2 15Q0 16.500 -3 15.500" fill="none" stroke={C.shade} strokeWidth="2.200" strokeLinecap="round" />
          {talk > 0.06
            ? <g><ellipse cx="0" cy={25.500 + talk * 1.5} rx={7 - talk * 0.6} ry={1.4 + talk * 4.800} fill="#5a1a22" stroke={C.line} strokeWidth="1.600" /><path d={`M-4.500 ${28 + talk * 3.500}Q0 ${26 + talk * 3} 4.500 ${28 + talk * 3.500}`} fill="none" stroke="#d9666a" strokeWidth={talk * 2.800} strokeLinecap="round" /></g>
            : <path d={`M-8 ${25 - smile * 1.5}Q0 ${25 + smile * 8} 8 ${25 - smile * 1.5}`} fill="none" stroke={C.line} strokeWidth="3" strokeLinecap="round" />}
          <ellipse cx="-22" cy="13" rx="8" ry="5" fill="#d9584e" opacity=".3" /><ellipse cx="22" cy="13" rx="8" ry="5" fill="#d9584e" opacity=".3" />
        </g>
      </g>
      {/* arms: sleeves to the elbows on the sill, then bare forearms up to the book */}
      {hands.map(({ a, x, y }) => (
        <g key={a} fill="none" strokeLinecap="round">
          <path d={`M${a * 66} 82C${a * 88} 98 ${a * 100} 128 ${a * 98} 164`} stroke={C.deep} strokeWidth="35" />
          <path d={`M${a * 66} 82C${a * 87} 98 ${a * 99} 128 ${a * 97} 163`} stroke={C.kurta} strokeWidth="30" />
          <path d={`M${a * 97} 162L${x + a * 12} ${y + 14}`} stroke={C.shade} strokeWidth="21" />
          <path d={`M${a * 97} 161L${x + a * 11} ${y + 13}`} stroke={C.skin} strokeWidth="17.500" />
          <path d={`M${a * 89} 146Q${a * 99} 142 ${a * 110} 147`} stroke={C.cream} strokeWidth="4" />
          {[0.66, 0.76].map((k, i) => { const px = lerp(a * 97, x + a * 11, k), py = lerp(161, y + 13, k), dx = x + a * 11 - a * 97, dy = y + 13 - 161, n = Math.hypot(dx, dy) || 1; return <path key={k} d={`M${px - (dy / n) * 10} ${py + (dx / n) * 10}L${px + (dy / n) * 10} ${py - (dx / n) * 10}`} stroke={i ? C.gold : C.madder} strokeWidth="3.600" /> })}
        </g>
      ))}
      {hands.map(({ a, x, y }) => !(a === s && reach > 0.3) && <g key={a} transform={`translate(${x} ${y}) scale(${a} 1)`}><Fingers /></g>)}
      <g transform={`translate(0 ${down})`}>
        {!bookShut && <OpenBook o={open} page={page} flip={flip} />}
        {open < 0.4 && <g opacity={clamp((0.4 - open) / 0.18)}><ShutBook page={page} /></g>}
      </g>
      {hands.map(({ a, x, y }) => <g key={a} transform={`translate(${x} ${y}) scale(${a} 1)`}><Palm /></g>)}
    </g>
  )
}
