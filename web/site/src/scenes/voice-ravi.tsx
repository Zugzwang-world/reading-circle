// Ravi at his window, cut from the same flat cloth as Meera. He speaks to the phone on the sill, so his mouth moves.
// Placed around the middle of his face (0, 0), in the units of the coach.
import { clamp, lerp } from '../play/time'
import { Fingers, OpenBook, Palm, type Pose } from './life-meera'

const C = { skin: '#a86f4a', shade: '#87532f', line: '#5f2a22', hair: '#17131c', strand: '#3d3148', kurta: '#d9e0ea', deep: '#a9b4c9', vest: '#2f6a4a', vestDeep: '#1f4c36', cotton: '#f5f3ec', cream: '#f3ecd8', madder: '#b8323a', gold: '#e3a52c', rim: '#2a2030' }

export function Ravi({ s, look, smile, open, sink, reach, bob, page, flip, talk = 0 }: Pose) {
  const turn = look * s, fx = turn * 8.5, fy = lerp(3.5, 1.5, look), eyes = clamp((look - 0.25) / 0.5)
  const head = `translate(${turn * 4} ${bob}) rotate(${turn * 7 + (1 - look) * 2} 0 34)`, down = sink * 15
  const hands = ([-1, 1] as const).map((a) => { const mine = a === s ? reach : 0; return { a, x: lerp(a * lerp(46, 74, open), a * 104, mine), y: lerp(lerp(146, 134, open) + down, 133, mine) } })
  return (
    <g>
      {/* a white kurta, and a green waistcoat over it */}
      <path d="M-17 48C-37 55 -70 60 -83 84C-94 106 -97 150 -99 190L99 190C97 150 94 106 83 84C70 60 37 55 17 48Q0 66 -17 48Z" fill={C.kurta} />
      <path d="M-26 52C-44 58 -58 62 -66 74C-62 108 -66 152 -70 190L-3 190L-3 92Z" fill={C.vest} /><path d="M26 52C44 58 58 62 66 74C62 108 66 152 70 190L3 190L3 92Z" fill={C.vest} />
      <path d="M-26 52L-3 92V190M26 52L3 92V190" fill="none" stroke={C.vestDeep} strokeWidth="3" /><path d="M-31 60L-9 96V186M31 60L9 96V186" fill="none" stroke={C.cotton} strokeOpacity=".7" strokeWidth="1.700" strokeDasharray="5 4" strokeLinecap="round" />
      {[104, 124, 144, 164].map((y) => <circle key={y} cx="9" cy={y} r="2.600" fill={C.gold} />)}
      {[[-42, 98], [44, 98], [-34, 130], [40, 130], [-46, 160], [50, 160]].map(([x, y]) => <path key={`${x}${y}`} d={`M${x} ${y - 5}l4 5-4 5-4-5Z`} fill={C.gold} opacity=".5" />)}
      {/* the neck, and the band of the collar */}
      <path d="M-14 24L-15.500 54Q0 68 15.500 54L14 24Z" fill={C.skin} /><g transform={head}><path d="M-14.500 31Q0 49 14.500 31L14.500 38Q0 55 -14.500 38Z" fill={C.shade} opacity=".75" /></g>
      <path d="M-20 47Q0 70 20 47L23 55Q0 80 -23 55Z" fill={C.cotton} /><path d="M-20 52Q0 75 20 52" fill="none" stroke={C.deep} strokeWidth="1.500" strokeDasharray="4 3" /><path d="M0 68V96" stroke={C.deep} strokeWidth="2.400" />
      {/* the head */}
      <g transform={head}>
        <path d="M-39 -2C-46 -44 -24 -64 2 -64C30 -64 46 -44 39 -2C38 6 35 10 32 12L-32 12C-36 9 -38 5 -39 -2Z" fill={C.hair} />
        <g fill={C.skin}><ellipse cx={-36 - fx * 0.35} cy="3" rx="6.500" ry="9" /><ellipse cx={36 - fx * 0.35} cy="3" rx="6.500" ry="9" /></g>
        <path d={`M${-37 - fx * 0.35} -1Q${-33 - fx * 0.35} 3 ${-36 - fx * 0.35} 8M${37 - fx * 0.35} -1Q${33 - fx * 0.35} 3 ${36 - fx * 0.35} 8`} fill="none" stroke={C.shade} strokeWidth="1.600" strokeLinecap="round" />
        <path d="M-35.500 -10C-35.500 -38 -19 -50 0 -50C19 -50 35.500 -38 35.500 -10C35.500 14 25 42 0 43C-25 42 -35.500 14 -35.500 -10Z" fill={C.skin} />
        {/* the shade of a beard, shaved this morning */}
        <path d="M-34.500 2C-32 24 -20 42 0 43C20 42 32 24 34.500 2C28 14 20 14 12 13C5 11 -5 11 -12 13C-20 14 -28 14 -34.500 2Z" fill={C.shade} opacity=".34" />
        {/* hair, parted on one side */}
        <path d="M-36.500 -4C-43 -40 -24 -59 1 -60C28 -60 43 -40 36.500 -4C35 -18 32 -27 27 -33C10 -25 -9 -29 -20 -41C-27 -33 -34 -20 -36.500 -4Z" fill={C.hair} />
        <path d="M-17 -45C-6 -33 12 -31 28 -38M-12 -51C0 -42 16 -41 28 -45M-22 -44C-29 -37 -33 -28 -35 -18" fill="none" stroke={C.strand} strokeWidth="1.900" strokeLinecap="round" />
        <g transform={`translate(${fx} ${fy})`}>
          <path d={`M-24 ${-11 - eyes * 3}Q-15 ${-17 - eyes * 3} -6 ${-13 - eyes * 2}M24 ${-11 - eyes * 3}Q15 ${-17 - eyes * 3} 6 ${-13 - eyes * 2}`} fill="none" stroke={C.hair} strokeWidth="4" strokeLinecap="round" />
          {([-1, 1] as const).map((a) => (
            <g key={a} transform={`translate(${a * 14.500} 0)`}>
              {eyes < 0.4 && <path d="M-7.500 -1Q0 6 7.500 -1" fill="none" stroke={C.hair} strokeWidth="2.800" strokeLinecap="round" />}
              {eyes >= 0.4 && <g transform={`scale(1 ${clamp(eyes * 1.3 - 0.15, 0.35, 1)})`}><path d="M-8 0Q0 -9 8 0Q0 8 -8 0Z" fill="#fbf7ee" /><circle cx={s * 2.500} cy=".4" r="4.200" fill={C.hair} /><circle cx={s * 2.500 - 1.400} cy="-1.300" r="1.300" fill="#fff" /></g>}
              <circle r="12" fill="#fff" fillOpacity=".12" stroke={C.rim} strokeWidth="2.200" />
            </g>
          ))}
          <path d={`M-2.700 -1Q0 -3.500 2.700 -1M-26.400 -1L${-34 - fx * 1.1} -4M26.400 -1L${34 - fx * 1.1} -4`} fill="none" stroke={C.rim} strokeWidth="2.200" />
          <path d="M1 4C2.500 10 5.500 14 2.500 16.500Q0 18 -3.500 17" fill="none" stroke={C.shade} strokeWidth="2.300" strokeLinecap="round" />
          <path d="M-13 23.500C-8 18.500 -3 19 0 20.500C3 19 8 18.500 13 23.500C8 24 3 24.500 0 23.500C-3 24.500 -8 24 -13 23.500Z" fill={C.hair} />
          {talk > 0.06
            ? <g><ellipse cx="0" cy={28.500 + talk * 1.5} rx={6.500 - talk * 0.6} ry={1.2 + talk * 4.200} fill="#4a1719" /><path d={`M${-4.500} ${31 + talk * 3.500}Q0 ${29 + talk * 3} 4.500 ${31 + talk * 3.500}`} fill="none" stroke="#c0585a" strokeWidth={talk * 2.600} strokeLinecap="round" /></g>
            : <path d={`M${-8 - smile * 2.5} ${28 - smile * 2}Q0 ${28 + smile * 11} ${8 + smile * 2.5} ${28 - smile * 2}`} fill="none" stroke={C.line} strokeWidth="2.800" strokeLinecap="round" />}
        </g>
      </g>
      {/* sleeves pushed up, bare forearms, a watch */}
      {hands.map(({ a, x, y }) => (
        <g key={a} fill="none" strokeLinecap="round">
          <path d={`M${a * 70} 82C${a * 92} 98 ${a * 103} 128 ${a * 100} 164`} stroke={C.deep} strokeWidth="36" /><path d={`M${a * 70} 82C${a * 91} 98 ${a * 102} 128 ${a * 99} 163`} stroke={C.kurta} strokeWidth="31" />
          <path d={`M${a * 98} 162L${x + a * 12} ${y + 14}`} stroke={C.shade} strokeWidth="22" /><path d={`M${a * 98} 161L${x + a * 11} ${y + 13}`} stroke={C.skin} strokeWidth="18.500" />
          <path d={`M${a * 89} 146Q${a * 100} 142 ${a * 112} 147`} stroke={C.deep} strokeWidth="4" />
          {a !== s && (() => { const px = lerp(a * 98, x + a * 11, 0.68), py = lerp(161, y + 13, 0.68), dx = x + a * 11 - a * 98, dy = y + 13 - 161, n = Math.hypot(dx, dy) || 1; return <><path d={`M${px - (dy / n) * 10} ${py + (dx / n) * 10}L${px + (dy / n) * 10} ${py - (dx / n) * 10}`} stroke="#3a2a22" strokeWidth="5" /><circle cx={px} cy={py - 2} r="6" fill={C.cream} stroke="#3a2a22" strokeWidth="2" /></> })()}
        </g>
      ))}
      {hands.map(({ a, x, y }) => !(a === s && reach > 0.3) && <g key={a} transform={`translate(${x} ${y}) scale(${a} 1)`}><Fingers skin={C.skin} shade={C.shade} /></g>)}
      <g transform={`translate(0 ${down})`}><OpenBook o={open} page={page} flip={flip} /></g>
      {hands.map(({ a, x, y }) => <g key={a} transform={`translate(${x} ${y}) scale(${a} 1)`}><Palm skin={C.skin} shade={C.shade} /></g>)}
    </g>
  )
}
