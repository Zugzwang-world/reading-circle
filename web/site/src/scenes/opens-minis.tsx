// The six small windows. Each is a short play in its own seconds m, drawn 260 units wide and as tall as its window.
import { memo } from 'react'
import { clamp, go, lerp, on } from '../play/time'
import { BOW, bez, COTTON, Creature, Diya, Hand, hands, INK, Leaf, MADDER, mixPose, Person, Puppet, joints, RAISE, REST, Sun, TURMERIC, type Who } from './opens-art'

export interface MiniProps { m: number; h: number }
export const VERSE_DYES = [TURMERIC, '#f590b8', '#8fd08f', '#6fd3da', '#f5f3ec', '#ff8a66']
/** When each window has nothing more to do. */
export const ENDS = [5, 4.6, 0, 6.4, 4.8, 5]

const Strip = ({ y, p, k }: { y: number; p: number; k: number }) => (
  <g transform={`translate(130 ${y}) scale(${p * k} ${k})`}>
    <rect x="-116" y="3" width="232" height="72" rx="6" fill="rgb(20 4 10 / .4)" />
    <rect x="-116" y="0" width="232" height="72" rx="6" fill="#ecd7a4" />
    <path d="M-106 6H106M-106 66H106" stroke="#a47f46" strokeWidth="1.200" strokeDasharray="5 4" />
    {[-105, 105].map((x) => <circle key={x} cx={x} cy="36" r="3.400" fill="#5a1a26" stroke="#a47f46" strokeWidth="1.400" />)}
    <text className="op-tiro" y="24" textAnchor="middle" fontSize="20" fill={INK}>कर्मण्येवाधिकारस्ते</text>
    <text className="op-book" y="44" textAnchor="middle" fontSize="15.500" fill={INK}>Your business is</text>
    <text className="op-book" y="61" textAnchor="middle" fontSize="15.500" fill={INK}>with action alone</text>
  </g>
)
export const Scripture = memo(({ m, h }: MiniProps) => {
  const tall = h > 220, strip = tall ? h * 0.045 : 4, sk = tall ? 1 : 0.84, sb = strip + 72 * sk
  const people: [number, number, Who, number, number][] = tall
    ? [[34, h * 0.45, 'grandmother', 1, 36], [32, h * 0.69, 'child', 1, 68], [70, h * 0.94, 'girl', 1, 100], [190, h * 0.94, 'grandfather', -1, 160], [228, h * 0.69, 'woman', -1, 192], [226, h * 0.45, 'man', -1, 224]]
    : [[30, h - 6, 'grandmother', 1, 46], [78, h - 6, 'child', 1, 98], [182, h - 6, 'woman', -1, 162], [230, h - 6, 'grandfather', -1, 214]]
  const s = tall ? Math.min(1.18, h / 340) : Math.min(0.86, (h - 6 - sb) / 63), lampY = tall ? h * 0.71 : h - 5
  return (
    <g>
      {[46, 76, 106].map((r) => <circle key={r} cx="130" cy={lampY - (tall ? 62 : 36)} r={r * (tall ? 1 : 0.6)} fill="none" stroke="#e9a5a0" strokeOpacity=".2" strokeWidth="1.200" strokeDasharray="4 5" />)}
      <Strip y={strip} p={on(m, 0.25, 0.7)} k={sk} />
      {people.map(([x, y, who, f, tx], i) => {
        const q = on(m, 2.1 + i * 0.28, 0.85); if (q <= 0) return null
        const [hx, hy] = hands(who, f), x0 = x + hx * s, y0 = y + hy * s
        return <g key={i}><path d={`M${x0} ${y0}C${x0 + f * (tall ? 16 : 6)} ${y0 - (y0 - sb) * 0.55} ${tx} ${sb + (y0 - sb) * 0.45} ${tx} ${sb - 3}`} fill="none" stroke={VERSE_DYES[i]} strokeWidth={tall ? 2.6 : 2.2} strokeLinecap="round" pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - q} /><circle cx={tx} cy={sb - 3} r="3.800" fill={VERSE_DYES[i]} opacity={q > 0.96 ? 1 : 0} /></g>
      })}
      <g transform={`translate(130 ${lampY}) scale(${tall ? 1.15 : Math.min(0.7, (h - sb - 6) / 86)})`}><Diya t={m} lit={on(m, 0.05, 0.5)} /></g>
      {people.map(([x, y, who, f], i) => <g key={i} transform={`translate(${x} ${y + (1 - on(m, 0.6 + i * 0.2, 0.5)) * 12}) scale(${s})`} opacity={on(m, 0.6 + i * 0.2, 0.4)}><Person who={who} f={f} /></g>)}
    </g>
  )
})

/** The lit cloth that shadow puppets play on, and the strings that work them. */
export const Screen = ({ w, h, cx, cy }: { w: number; h: number; cx: number; cy: number }) => (
  <g>
    <rect x="0" y="0" width={w} height={h} fill="#f1d594" />
    {[52, 92, 132, 174].map((r, i) => <circle key={r} cx={cx} cy={cy} r={r} fill={i === 0 ? '#f9e6b4' : 'none'} stroke={i === 0 ? 'none' : '#c99a45'} strokeOpacity=".55" strokeWidth="1.400" strokeDasharray="6 6" />)}
    {Array.from({ length: Math.floor(h / 9) }, (_, i) => <path key={i} d={`M0 ${i * 9 + 4}H${w}`} stroke="#8a5a20" strokeOpacity=".07" strokeWidth="1.600" />)}
  </g>
)
export const Strings = ({ x, y, f, s, pose, top }: { x: number; y: number; f: number; s: number; pose: Parameters<typeof joints>[4]; top: number }) => {
  const j = joints(x, y, f, s, pose)
  return (
    <g>
      <path d={`M${j.crown}L${x} ${top}L${j.hand}`} fill="none" stroke="#5a3a1c" strokeWidth="1.500" />
      <path d={`M${x - 26} ${top}H${x + 26}`} stroke="#7a5230" strokeWidth="7" strokeLinecap="round" /><path d={`M${x - 14} ${top}h4M${x + 10} ${top}h4`} stroke={TURMERIC} strokeWidth="7" />
    </g>
  )
}
export const Novel = memo(({ m, h }: MiniProps) => {
  const tall = h > 220, s = tall ? Math.min(1.64, h / 245) : h / 168
  const y = tall ? h * 0.66 : h * 0.6, xl = tall ? 60 : 72, xr = tall ? 206 : 190
  const drop = (1 - go(m, 0.15, 1.2)) * -h * 0.8, bow = go(m, 1.7, 1.2), lift = go(m, 2.9, 1.2)
  const left = mixPose(REST, { ...BOW, lean: 36 }, bow), right = mixPose(REST, RAISE, lift), top = tall ? 16 : -12
  return (
    <g>
      <Screen w={260} h={h} cx={130} cy={tall ? h * 0.47 : h * 0.5} />
      <path d={`M10 ${y + 63 * s}H250`} stroke="#8a5a20" strokeWidth="3" strokeDasharray="10 7" />
      <g transform={`translate(0 ${drop})`}>
        <Strings x={xl} y={y} f={1} s={s} pose={left} top={top} /><Strings x={xr} y={y} f={-1} s={s} pose={right} top={top} />
        <Puppet x={xl} y={y} f={1} s={s} pose={left} kind={0} /><Puppet x={xr} y={y} f={-1} s={s} pose={right} kind={1} />
      </g>
    </g>
  )
})

const inLeaf = (cx: number, cy: number, k: number) => (p: number[]): [number, number] => [cx + (p[0] - 222) * k, cy + (p[1] - 243) * k]
export const Textbook = memo(({ m, h }: MiniProps) => {
  const tall = h > 220, soil = tall ? h * 0.83 : h - 18, cx = tall ? 136 : 126, cy = tall ? h * 0.5 : h * 0.5, k = tall ? Math.min(0.66, h / 620) : 0.42, at = inLeaf(cx, cy, k)
  const stalk = at([66, 334]), stem = [[tall ? 112 : 74, soil + 8], [tall ? 70 : 52, soil - 8], [stalk[0] + 2, stalk[1] + (soil - stalk[1]) * 0.55], stalk], vein = [at([70, 334]), at([140, 306]), at([250, 214]), at([368, 150])]
  const rise = go(m, 0.2, 1.8), sx = lerp(236, tall ? 204 : 224, rise), sy = lerp(tall ? h * 0.4 : h * 0.7, tall ? h * 0.13 : 32, rise), light = on(m, 1.5, 0.8), top = at([236, 130])
  return (
    <g>
      {[62, 96].map((r) => <circle key={r} cx={sx} cy={sy} r={r} fill="none" stroke={TURMERIC} strokeOpacity={0.2 * rise} strokeWidth="1.200" strokeDasharray="4 6" />)}
      {[-1, 0, 1].map((i) => <path key={i} d={`M${sx - 20 + i * 4} ${sy + 12 + i * 9}L${top[0] + i * 34 - 6} ${top[1] + 34 + i * 12}`} stroke="#ffd467" strokeWidth="3.200" strokeLinecap="round" strokeDasharray="9 9" strokeDashoffset={-m * 26} opacity={light * 0.95} />)}
      <Sun x={sx} y={sy} r={tall ? 22 : 16} />
      <path d={`M0 ${soil}C60 ${soil - 9} 120 ${soil + 6} 180 ${soil - 2}S240 ${soil - 6} 260 ${soil}V${h}H0Z`} fill="#5e3b24" />
      <path d={`M0 ${soil + 4}C60 ${soil - 5} 120 ${soil + 10} 180 ${soil + 2}S240 ${soil - 2} 260 ${soil + 4}`} fill="none" stroke="#c9996a" strokeWidth="1.600" strokeDasharray="7 6" />
      <path d={`M${stem[0]}q-10 18 -34 22M${stem[0]}q4 22 -4 34M${stem[0]}q18 12 40 10M${stem[0]}q8 16 26 28`} fill="none" stroke="#e8d3ae" strokeWidth="2.400" strokeLinecap="round" />
      <path d={`M${stem[0]}C${stem[1]} ${stem[2]} ${stem[3]}`} fill="none" stroke="#6aa84f" strokeWidth={tall ? 9 : 6} strokeLinecap="round" />
      <g transform={`translate(${cx} ${cy}) scale(${k}) translate(-222 -243)`}><Leaf /></g>
      {Array.from({ length: 11 }, (_, i) => {
        const u = ((m * 0.28 + i / 11) % 1) * 2, [x, y] = u < 1 ? bez(stem, u) : bez(vein, u - 1)
        return <circle key={i} cx={x} cy={y} r={tall ? 3.8 : 3} fill="#a9d4ff" stroke="#14426a" strokeWidth="1" opacity={on(m, 0.7, 0.6)} />
      })}
      {Array.from({ length: tall ? 9 : 6 }, (_, i) => {
        const u = (m * 0.3 + i * 0.383) % 1, x0 = 44 + ((i * 67) % 150), y0 = cy - 70 * k + ((i * 29) % 30), r = (tall ? 4 : 3) + (i % 3) * 1.7
        const x = x0 + Math.sin(u * 7 + i) * 7, y = lerp(y0, 6, u)
        return <g key={i} opacity={on(m, 2.2, 0.8) * clamp((1 - u) * 3) * clamp(u * 6)}><circle cx={x} cy={y} r={r} fill="rgb(190 240 232 / .2)" stroke="#c4f1ea" strokeWidth="1.600" /><circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.22} fill="#fff" /></g>
      })}
    </g>
  )
})

export const Crayon = ({ x, y, c, a, s = 1 }: { x: number; y: number; c: string; a: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <rect x="-27" y="-4" width="56" height="13" rx="2" fill="rgb(40 30 20 / .2)" />
    <rect x="-28" y="-7" width="48" height="13" rx="2.500" fill={c} /><path d="M20 -7L33 -0.500L20 6Z" fill={c} /><rect x="-18" y="-7" width="28" height="13" fill="rgb(255 255 255 / .55)" /><path d="M-15 -7V6M7 -7V6" stroke={c} strokeWidth="2" /><path d="M-9 -0.500H2" stroke={c} strokeWidth="2.400" strokeLinecap="round" />
  </g>
)
export const Children = memo(({ m, h }: MiniProps) => {
  const tall = h > 220, ground = tall ? h * 0.72 : h - 22, s = tall ? Math.min(1.48, h / 270) : 0.98
  const walk = go(m, 3.5, 2.6), going = clamp((m - 3.5) / 0.2) * clamp((6.1 - m) / 0.25)
  const x = lerp(tall ? 102 : 72, tall ? 146 : 164, walk)
  return (
    <g>
      <rect width="260" height={h} fill="#efe9d9" />
      {Array.from({ length: Math.floor(h / 7) }, (_, i) => <path key={i} d={`M0 ${i * 7 + 3}H260`} stroke="#8d8466" strokeOpacity=".09" strokeWidth="1.400" />)}
      <g transform={`translate(${tall ? 210 : 232} ${tall ? h * 0.13 : 26})`} fill="none" stroke="#e59a00" strokeWidth="4" strokeLinecap="round" opacity=".9">
        <path d="M-16 0a16 15 0 1 1 1 5" pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - on(m, 0.05, 0.5)} />
        {Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * 6.28 + 0.3; return <path key={i} d={`M${Math.cos(a) * 22} ${Math.sin(a) * 22}L${Math.cos(a) * 31} ${Math.sin(a) * 31}`} opacity={on(m, 0.35 + i * 0.05, 0.2)} /> })}
      </g>
      {tall && <path d={`M34 ${h * 0.2}c-20 0 -18 -28 2 -24c2 -24 36 -26 38 -4c18 -16 40 6 20 18c10 14 -16 20 -24 10c-8 12 -30 10 -36 0Z`} fill="none" stroke="#3b6fc4" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - on(m, 0.2, 0.8)} />}
      {tall && h > 330 && [[132, 0.31], [160, 0.27]].map(([bx, by], i) => <path key={i} d={`M${bx - 13} ${h * by}q7 -9 13 0q7 -9 13 0`} fill="none" stroke={INK} strokeWidth="2.600" strokeLinecap="round" opacity={on(m, 0.7 + i * 0.15, 0.3) * 0.8} />)}
      <path d={`M8 ${ground + 8}c30 -6 40 3 66 -1s50 -6 84 0s60 -2 94 1`} fill="none" stroke="#3f8a4a" strokeWidth="5" strokeLinecap="round" />
      {[22, 66, 204, 236].map((gx, i) => <path key={gx} d={`M${gx} ${ground + 6}l-5 -12M${gx} ${ground + 6}l1 -15M${gx} ${ground + 6}l7 -11`} stroke="#3f8a4a" strokeWidth="3" strokeLinecap="round" opacity={on(m, 0.2 + i * 0.1, 0.3)} />)}
      <g transform={`translate(${x} ${ground}) scale(${s})`}><Creature drawn={clamp((m - 0.5) / 2.8)} walk={going} stride={(m - 3.5) * 2.6} /></g>
      {tall && <><Crayon x={58} y={h * 0.86} c="#c8323c" a={-9} /><Crayon x={136} y={h * 0.9} c="#2f3a96" a={6} /><Crayon x={208} y={h * 0.855} c="#2f7a46" a={-22} /></>}
    </g>
  )
})

export const WORDS: [string, string][] = [['यह', 'this'], ['भी', 'even'], ['कोई', 'some'], ['खाना', 'food'], ['है!', 'is']]
export const LINE = 'यह भी कोई खाना है!', MEANING = 'You call this food?'
export const Hindi = memo(({ m, h }: MiniProps) => {
  const tall = h > 220
  const tags = ['#3f7a4e', '#c98a0b', '#b8323a', '#d2447a', '#232a63']
  const done = on(m, 3.8, 0.5)
  return (
    <g>
      <rect width="260" height={h} fill="#f4eedd" />
      {Array.from({ length: Math.floor(h / 8) }, (_, i) => <path key={i} d={`M0 ${i * 8 + 4}H260`} stroke="#8d7b56" strokeOpacity=".08" strokeWidth="1.400" />)}
      <text className="op-tiro" x="130" y={tall ? h * 0.11 : 22} textAnchor="middle" fontSize={tall ? 26 : 23} fill={INK}>{LINE}</text>
      <path d={tall ? `M26 ${h * 0.145}H234` : 'M26 29H234'} stroke={MADDER} strokeWidth="2.400" strokeDasharray="8 6" strokeLinecap="round" />
      {WORDS.map(([hi, en], i) => {
        const p = on(m, 0.6 + i * 0.55, 0.5), q = on(m, 0.95 + i * 0.55, 0.4)
        if (tall) {
          const y = h * 0.245 + i * h * 0.123
          return (
            <g key={i}>
              <g transform={`translate(0 ${(1 - p) * -18})`} opacity={p}>
                <rect x="22" y={y - 16} width="96" height="38" rx="4" fill="rgb(70 50 20 / .22)" /><rect x="22" y={y - 20} width="96" height="38" rx="4" fill="#fffaf0" /><rect x="22" y={y - 20} width="9" height="38" fill={tags[i]} />
                <text className="op-tiro" x="74" y={y + 7} textAnchor="middle" fontSize="23" fill={INK}>{hi}</text>
              </g>
              <path d={`M119 ${y - 1}C132 ${y + 8} 142 ${y - 9} 156 ${y - 1}`} fill="none" stroke={TURMERIC} strokeWidth="3" strokeLinecap="round" pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - q} opacity={q > 0 ? 1 : 0} />
              <text className="op-say" x="166" y={y + 6} fontSize="21" fill={INK} opacity={q}>{en}</text>
            </g>
          )
        }
        const x = 30 + i * 50
        return (
          <g key={i} opacity={p}>
            <g transform={`translate(0 ${(1 - p) * -10})`}><rect x={x - 23} y="35" width="46" height="28" rx="4" fill="#fffaf0" /><rect x={x - 23} y="35" width="46" height="4" fill={tags[i]} /><text className="op-tiro" x={x} y="57" textAnchor="middle" fontSize="19" fill={INK}>{hi}</text></g>
            <path d={`M${x} 63V70`} stroke={TURMERIC} strokeWidth="3" opacity={q} /><text className="op-say" x={x} y="83" textAnchor="middle" fontSize="16" fill={INK} opacity={q}>{en}</text>
          </g>
        )
      })}
      <g opacity={done} transform={`translate(0 ${(1 - done) * 8})`}>
        <rect x="16" y={tall ? h * 0.865 : h - 24} width="228" height={tall ? Math.min(44, h * 0.1) : 21} rx="4" fill={INK} />
        <text className="op-say" x="130" y={tall ? h * 0.865 + Math.min(44, h * 0.1) / 2 + 7 : h - 8.500} textAnchor="middle" fontSize={tall ? 21 : 16} fill={COTTON}>{MEANING}</text>
      </g>
    </g>
  )
})

/** The thread round the raised finger, in the hand's own space: wound, knotted, two ends hanging. */
const Tie = ({ p, knot }: { p: number; knot: number }) => (
  <g fill="none" stroke={TURMERIC} strokeLinecap="round">
    <path d="M65 112C74 124 98 126 108 114M65 102C76 115 96 116 108 104M66 107C78 122 96 119 108 109" strokeWidth="5" pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - p} opacity={p > 0 ? 1 : 0} />
    <g opacity={knot}><path d="M106 109C128 90 144 110 108 111C140 122 130 140 107 112" strokeWidth="4.500" /><path d="M107 112C118 134 116 148 124 166M107 112C134 122 146 134 150 152" strokeWidth="4.500" /><circle cx="107" cy="111" r="6.500" fill={TURMERIC} stroke="#a86f00" strokeWidth="1.800" /></g>
  </g>
)
export const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
export const Week = ({ x, y, step, p, tick }: { x: number; y: number; step: number; p: (i: number) => number; tick: number }) => (
  <g>
    {DAYS.map((d, i) => (
      <g key={i} transform={`translate(${x + i * step} ${y})`}>
        <path d={`M0 -9V11`} stroke={i === 0 ? MADDER : INK} strokeWidth="5.500" strokeLinecap="round" opacity={p(i)} />
        <circle cy="-9" r="1.600" fill="#c9bfa4" /><circle cy="11" r="1.600" fill="#c9bfa4" />
        <text className="op-say" y="30" textAnchor="middle" fontSize="13" fill={INK}>{d}</text>
      </g>
    ))}
    <path d={`M${x - 10} ${y - 2}L${x - 1} ${y + 8}L${x + 14} ${y - 18}`} fill="none" stroke="#e09a00" strokeWidth="5.500" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - tick} opacity={tick > 0 ? 1 : 0} />
  </g>
)
export const SelfHelp = memo(({ m, h }: MiniProps) => {
  const tall = h > 220, s = tall ? Math.min(1.04, (h * 0.77) / 330) : (h - 4) / 326
  const hx = tall ? 130 - 108 * s : 6, hy = tall ? h * 0.025 : 2
  return (
    <g>
      {[44, 74, 104].map((r) => <circle key={r} cx={hx + 86 * s} cy={hy + 108 * s} r={r * s * 1.2} fill="none" stroke="#9fd0d6" strokeOpacity=".16" strokeWidth="1.400" strokeDasharray="4 6" />)}
      <g transform={`translate(${hx} ${hy + (1 - on(m, 0.1, 0.7)) * 20}) scale(${s})`} opacity={on(m, 0.1, 0.4)}><Hand /><Tie p={clamp((m - 0.8) / 1.3)} knot={on(m, 2.1, 0.5)} /></g>
      {tall ? (
        <g>
          <rect x="10" y={h * 0.805 + 4} width="240" height={h * 0.17} rx="4" fill="rgb(4 14 24 / .4)" /><rect x="10" y={h * 0.805} width="240" height={h * 0.17} rx="4" fill="#efe8d6" />
          <Week x={36} y={h * 0.805 + h * 0.17 / 2 - 8} step={31.5} p={(i) => on(m, 2.7 + i * 0.12, 0.3)} tick={on(m, 3.9, 0.6)} />
        </g>
      ) : (
        <g>
          <rect x="112" y={h / 2 - 34} width="140" height="68" rx="4" fill="#efe8d6" />
          <Week x={124} y={h / 2 - 7} step={19} p={(i) => on(m, 2.7 + i * 0.12, 0.3)} tick={on(m, 3.9, 0.6)} />
        </g>
      )}
    </g>
  )
})

