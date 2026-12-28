// The six windows, grown large: each can be played with. All are drawn 600 by 560. t is the scene's clock, since is how
// long the window has been open; nothing here is sent anywhere.
import { useRef, useState, type MutableRefObject, type PointerEvent as PE, type KeyboardEvent as KE, type ReactNode } from 'react'
import { clamp, go, lerp, on, rand } from '../play/time'
import { BOW, bez, COTTON, Creature, Diya, Hand, hands, INK, joints, Leaf, MADDER, mixPose, Person, Puppet, RAISE, REST, Sun, TURMERIC, type Who } from './opens-art'
import { Crayon, LINE, MEANING, Screen, VERSE_DYES, WORDS } from './opens-minis'

export interface BigProps { t: number; since: number; keys: MutableRefObject<((key: string) => boolean) | null> }

/** A point of the pointer, in the drawing's own units. */
const at = (e: PE, svg: SVGSVGElement): [number, number] => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse()); return [p.x, p.y] }
const press = (run: () => void) => (e: KE) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); run() } }
const Stage = ({ children, svg, label, bg, ...rest }: { children: ReactNode; svg?: MutableRefObject<SVGSVGElement | null>; label: string; bg: string } & React.SVGProps<SVGSVGElement>) => (
  <svg ref={svg} className="op-bsvg" viewBox="0 0 600 560" preserveAspectRatio="xMidYMid meet" role="group" aria-label={label} {...rest}>
    {/* wider than the view box, so the cloth reaches the frame at any window shape */}
    <rect x="-300" y="-300" width="1200" height="1160" fill={bg} />
    {children}
  </svg>
)
/** A short instruction on a band at the foot of a view. */
const Band = ({ text, ink = INK, color = COTTON, size = 24 }: { text: string; ink?: string; color?: string; size?: number }) => (
  <g><rect x="24" y="506" width="552" height="42" rx="4" fill={ink} /><text className="op-say" x="300" y="535" textAnchor="middle" fontSize={size} fill={color}>{text}</text></g>
)

// ---------- scripture ----------
const READERS: { who: Who; f: number; x: number; y: number; name: string }[] = [
  { who: 'grandmother', f: 1, x: 70, y: 340, name: 'first' }, { who: 'child', f: 1, x: 78, y: 468, name: 'second' }, { who: 'girl', f: 1, x: 196, y: 492, name: 'third' },
  { who: 'grandfather', f: -1, x: 404, y: 492, name: 'fourth' }, { who: 'woman', f: -1, x: 522, y: 468, name: 'fifth' }, { who: 'man', f: -1, x: 530, y: 340, name: 'sixth' },
]
/** Which words of the verse each thread is tied to. */
const PHRASE = [0, 2, 4, 5, 3, 1]
export function ScriptureBig({ t, since }: BigProps) {
  const [lit, setLit] = useState<number | null>(null)
  const knot = (i: number) => 70 + i * 92
  const sel = lit === null ? -1 : PHRASE[lit]
  const P = ({ n, children }: { n: number; children: string }) => <tspan className={sel === n ? 'op-lit' : ''} style={sel === n ? { fill: '#8a1f2a', fontWeight: 800 } : undefined}>{children}</tspan>
  return (
    <Stage bg="#4a1622" label="One verse and six readers. Choose a reader to see their thread.">
      {[90, 140, 190].map((r) => <circle key={r} cx="300" cy="360" r={r} fill="none" stroke="#e9a5a0" strokeOpacity=".16" strokeWidth="1.600" strokeDasharray="6 8" />)}
      <rect x="28" y="24" width="544" height="178" rx="8" fill="rgb(20 4 10 / .4)" transform="translate(4 6)" /><rect x="28" y="24" width="544" height="178" rx="8" fill="#ecd7a4" />
      <path d="M50 36H550M50 190H550" stroke="#a47f46" strokeWidth="1.600" strokeDasharray="8 6" />
      {[48, 552].map((x) => <circle key={x} cx={x} cy="113" r="6" fill="#5a1a26" stroke="#a47f46" strokeWidth="2" />)}
      <text className="op-tiro" x="300" y="80" textAnchor="middle" fontSize="34" fill={INK}>कर्मण्येवाधिकारस्ते</text>
      <text className="op-book" x="300" y="128" textAnchor="middle" fontSize="28" fill={INK}><P n={0}>Your business</P> <P n={1}>is with</P> <P n={2}>action</P> <P n={3}>alone;</P></text>
      <text className="op-book" x="300" y="166" textAnchor="middle" fontSize="28" fill={INK}><P n={4}>not by any means</P> <P n={5}>with fruit.</P></text>
      {READERS.map((r, i) => {
        const [hx, hy] = hands(r.who, r.f), x0 = r.x + hx * 1.75, y0 = r.y + hy * 1.75, tx = knot(PHRASE[i]), q = on(since, 0.35 + i * 0.13, 0.7), me = lit === i
        return (
          <g key={i} opacity={lit === null || me ? 1 : 0.2}>
            <path d={`M${x0} ${y0}C${x0 + r.f * 30} ${y0 - (y0 - 202) * 0.55} ${tx} ${202 + (y0 - 202) * 0.5} ${tx} 200`} fill="none" stroke={VERSE_DYES[i]} strokeWidth={me ? 7 : 3.600} strokeLinecap="round" pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - q} />
            {q > 0.96 && <circle cx={tx} cy="200" r={me ? 10 : 7} fill={VERSE_DYES[i]} stroke="#5a1a26" strokeWidth="2" />}
          </g>
        )
      })}
      <g transform="translate(300 476) scale(2)"><Diya t={t} lit={1} /></g>
      {READERS.map((r, i) => (
        <g key={i} className="op-tap" role="button" tabIndex={0} aria-pressed={lit === i} aria-label={`Light the thread of the ${r.name} reader`} onClick={() => setLit(lit === i ? null : i)} onKeyDown={press(() => setLit(lit === i ? null : i))}>
          <rect x={r.x - 48} y={r.y - 118} width="96" height="126" rx="10" fill="transparent" />
          {lit === i && <ellipse cx={r.x} cy={r.y + 3} rx="58" ry="12" fill="none" stroke={VERSE_DYES[i]} strokeWidth="4" strokeDasharray="10 7" />}
          <g transform={`translate(${r.x} ${r.y}) scale(1.75)`} opacity={lit === null || lit === i ? 1 : 0.4}><Person who={r.who} f={r.f} /></g>
        </g>
      ))}
      {lit === null ? <Band text="Tap a reader." ink="#2a0b14" /> : <Band text="The app never says who is right." ink="#ecd7a4" color={INK} />}
    </Stage>
  )
}

// ---------- novel ----------
type Pull = { from: number; to: number; at: number }
export function NovelBig({ t, since }: BigProps) {
  const svg = useRef<SVGSVGElement | null>(null), drag = useRef<{ i: number; y: number; v: number; moved: boolean } | null>(null)
  const [pull, setPull] = useState<Pull[]>([{ from: 0, to: 0, at: 0 }, { from: 0, to: 0, at: 0 }])
  const value = (i: number) => lerp(pull[i].from, pull[i].to, pull[i].at ? go(t - pull[i].at, 0, 0.55) : 1)
  const set = (i: number, v: number, ease: boolean) => setPull((p) => p.map((q, k) => (k === i ? { from: ease ? value(i) : clamp(v), to: clamp(v), at: ease ? t : 0 } : q)))
  const down = (i: number) => (e: PE) => { e.preventDefault(); (e.target as Element).setPointerCapture(e.pointerId); drag.current = { i, y: at(e, svg.current!)[1], v: value(i), moved: false } }
  const move = (e: PE) => { const d = drag.current; if (!d) return; const dy = at(e, svg.current!)[1] - d.y; if (Math.abs(dy) > 5) d.moved = true; if (d.moved) set(d.i, d.v + dy / 130, false) }
  const up = () => { const d = drag.current; drag.current = null; if (d && !d.moved) set(d.i, d.v > 0.5 ? 0 : 1, true) }
  const poses = [mixPose(REST, { ...BOW, lean: 40 }, value(0)), mixPose(REST, RAISE, value(1))]
  const drop = (1 - go(since, 0.1, 0.9)) * -430
  return (
    <Stage bg="#f1d594" svg={svg} label="Two shadow puppets on strings. Pull a string to move one." onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{ touchAction: 'none' }}>
      <Screen w={600} h={560} cx={300} cy={300} />
      <path d="M30 486H570" stroke="#8a5a20" strokeWidth="5" strokeDasharray="18 12" />
      {[0, 1].map((i) => {
        const x = i ? 446 : 150, f = i ? -1 : 1, v = value(i), j = joints(x, 340, f, 2.25, poses[i]), hy = 46 + v * 62
        return (
          <g key={i}>
            <g transform={`translate(0 ${drop})`}>
              <path d={`M${j.crown}L${x} 24L${x} ${hy}L${j.hand}`} fill="none" stroke="#5a3a1c" strokeWidth="2.600" />
              <path d={`M${x - 44} 24H${x + 44}`} stroke="#7a5230" strokeWidth="12" strokeLinecap="round" />
              <Puppet x={x} y={340} f={f} s={2.25} pose={poses[i]} kind={i as 0 | 1} />
            </g>
            <g className="op-grip" role="slider" tabIndex={0} aria-label={i ? 'The right string: raise the arm' : 'The left string: make a bow'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} aria-orientation="vertical"
              onPointerDown={down(i)} onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); set(i, pull[i].to + 0.25, true) } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); set(i, pull[i].to - 0.25, true) } else press(() => set(i, pull[i].to > 0.5 ? 0 : 1, true))(e) }}>
              <circle cx={x} cy={hy} r="44" fill="transparent" />
              <circle cx={x} cy={hy} r="21" fill={TURMERIC} stroke="#8a5d00" strokeWidth="3.500" /><circle cx={x} cy={hy} r="14" fill="none" stroke="#8a5d00" strokeWidth="2" strokeDasharray="5 4" />
              <path d={`M${x} ${hy + 28}v22M${x - 9} ${hy + 41}l9 10l9 -10`} fill="none" stroke={MADDER} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity={v > 0.05 ? 0 : 1} />
            </g>
          </g>
        )
      })}
      <Band text={value(0) < 0.05 && value(1) < 0.05 ? 'Pull a string down.' : value(0) > 0.5 && value(1) > 0.5 ? 'Press a handle to let it go.' : 'Now pull the other one.'} />
    </Stage>
  )
}

// ---------- textbook ----------
const inLeaf = (p: number[]): [number, number] => [306 + (p[0] - 222) * 0.93, 318 + (p[1] - 243) * 0.93]
export function TextbookBig({ t, since, keys }: BigProps) {
  const svg = useRef<SVGSVGElement | null>(null), held = useRef(false), flow = useRef({ t, water: 0, air: 0 })
  const [pos, setPos] = useState<number | null>(null)
  const u = pos ?? lerp(0.08, 0.5, go(since, 0.2, 2)), light = Math.max(0, Math.sin(Math.PI * u)) ** 1.3
  keys.current = (key) => { if (key === 'ArrowLeft' || key === 'ArrowDown') { setPos(clamp(u - 0.07)); return true } if (key === 'ArrowRight' || key === 'ArrowUp') { setPos(clamp(u + 0.07)); return true } return false }
  // the beads and bubbles move as fast as the light lets them
  const dt = clamp(t - flow.current.t, 0, 0.1); flow.current = { t, water: flow.current.water + dt * (0.015 + light * 0.3), air: flow.current.air + dt * (0.02 + light * 0.34) }
  const { water, air } = flow.current
  const sx = 50 + u * 500, sy = 268 - Math.sin(Math.PI * u) * 206
  const day = (a: number[], b: number[]) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], light))).join(',')})`
  const stalk = inLeaf([66, 334]), stem = [[258, 478], [206, 462], [stalk[0] + 4, stalk[1] + 50], stalk], vein = [inLeaf([70, 334]), inLeaf([140, 306]), inLeaf([250, 214]), inLeaf([368, 150])]
  const move = (e: PE) => { if (held.current) setPos(clamp((at(e, svg.current!)[0] - 50) / 500)) }
  const chip = (x: number, y: number, w: number, label: string) => <g><rect x={x} y={y} width={w} height="34" rx="4" fill="#f5f3ec" /><text className="op-say" x={x + w / 2} y={y + 23} textAnchor="middle" fontSize="19" fill={INK}>{label}</text></g>
  return (
    <Stage bg={day([10, 20, 44], [34, 92, 70])} svg={svg} label="A leaf and the sun. Drag the sun left or right, or use the arrow keys." onPointerMove={move} onPointerUp={() => (held.current = false)} onPointerCancel={() => (held.current = false)} style={{ touchAction: 'none' }}
      onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); held.current = true; setPos(clamp((at(e, e.currentTarget)[0] - 50) / 500)) }}>
      {Array.from({ length: 34 }, (_, i) => <circle key={i} cx={rand(i) * 600} cy={rand(i + 50) * 250} r={1.2 + rand(i + 7) * 1.8} fill="#f5f3ec" opacity={(1 - light * 1.6) * 0.8} />)}
      <path d="M50 268Q300 -144 550 268" fill="none" stroke="#f5f3ec" strokeOpacity=".3" strokeWidth="2.400" strokeDasharray="3 11" strokeLinecap="round" />
      {[-1, 0, 1].map((i) => <path key={i} d={`M${sx + i * 16} ${sy + 34}L${306 + i * 74} ${236 + Math.abs(i) * 14}`} stroke="#ffd467" strokeWidth="6" strokeLinecap="round" strokeDasharray="16 16" strokeDashoffset={-air * 260} opacity={light * 0.95} />)}
      <path d="M-300 478H0C110 462 220 492 330 474S520 466 600 480H900V860H-300Z" fill="#5e3b24" />
      <path d="M0 486C110 470 220 500 330 482S520 474 600 488" fill="none" stroke="#c9996a" strokeWidth="2.400" strokeDasharray="12 9" />
      <path d="M258 480q-14 30 -60 40M258 480q6 40 -8 64M258 480q34 22 76 18M258 480q12 30 44 52" fill="none" stroke="#e8d3ae" strokeWidth="4" strokeLinecap="round" />
      <path d={`M${stem[0]}C${stem[1]} ${stem[2]} ${stem[3]}`} fill="none" stroke="#6aa84f" strokeWidth="15" strokeLinecap="round" />
      <g transform="translate(306 318) scale(.93) translate(-222 -243)"><Leaf /></g>
      {Array.from({ length: 14 }, (_, i) => { const w = ((water + i / 14) % 1) * 2, [x, y] = w < 1 ? bez(stem, w) : bez(vein, w - 1); return <circle key={i} cx={x} cy={y} r="6.500" fill="#a9d4ff" stroke="#14426a" strokeWidth="1.600" /> })}
      {Array.from({ length: 18 }, (_, i) => {
        const v = (air + i * 0.381) % 1, x = 190 + ((i * 97) % 290) + Math.sin(v * 8 + i) * 12, y = lerp(280 + ((i * 41) % 70), 18, v), r = 6 + (i % 4) * 2.6
        return <g key={i} opacity={clamp(light * 3.4 - (i % 6) * 0.42) * clamp((1 - v) * 3) * clamp(v * 6)}><circle cx={x} cy={y} r={r} fill="rgb(190 240 232 / .2)" stroke="#c4f1ea" strokeWidth="2.400" /><circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.22} fill="#fff" /></g>
      })}
      <g className="op-grip" role="slider" tabIndex={0} aria-label="The sun" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(u * 100)} aria-valuetext={light > 0.7 ? 'high, the leaf works fast' : light > 0.15 ? 'low, the leaf slows' : 'down, the leaf stops'}>
        <circle cx={sx} cy={sy} r="62" fill="transparent" /><Sun x={sx} y={sy} r={32} rays={0.35 + light * 0.65} />
      </g>
      {chip(36, 420, 156, 'Water goes up')}
      {chip(432, 18, 144, 'Oxygen out')}
      {pos === null && chip(24, 18, 158, 'Drag the sun.')}
      <g><rect x="24" y="506" width="552" height="42" rx="4" fill="#f5f3ec" /><text className="op-say" x="44" y="534" fontSize="21" fill={INK}>Leaf at work</text><path d="M190 527H416" stroke="#cfc6ac" strokeWidth="10" strokeLinecap="round" /><path d={`M190 527H${190 + 226 * light}`} stroke="#3f7a4e" strokeWidth="10" strokeLinecap="round" /><text className="op-say" x="556" y="534" textAnchor="end" fontSize="21" fill={INK}>{light > 0.7 ? 'Fast' : light > 0.15 ? 'Slow' : 'Stopped'}</text></g>
    </Stage>
  )
}

// ---------- children ----------
const COLOURS: [string, string][] = [['#c8323c', 'red'], ['#2f3a96', 'blue'], ['#2f7a46', 'green'], ['#e07c00', 'orange']]
type Line = { c: string; p: [number, number][] }
const path = (p: [number, number][]) => p.length < 2 ? `M${p[0]}l.5 .5` : `M${p[0]}` + p.slice(1, -1).map((q, i) => `Q${q} ${(q[0] + p[i + 2][0]) / 2},${(q[1] + p[i + 2][1]) / 2}`).join('') + `L${p[p.length - 1]}`
export function ChildrenBig({ t }: BigProps) {
  const svg = useRef<SVGSVGElement | null>(null), pen = useRef<[number, number][] | null>(null)
  const [lines, setLines] = useState<Line[]>([]), [ink, setInk] = useState(0), [lifted, setLifted] = useState<number | null>(null), [ours, setOurs] = useState<number | null>(null)
  const since = lifted === null ? -1 : t - lifted - 1, alive = since >= 0 && lines.length > 0
  const down = (e: PE) => {
    e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); const p = at(e, svg.current!); pen.current = [p]
    setOurs(null); setLifted(null); setLines((l) => [...l, { c: COLOURS[ink][0], p: [p] }])
  }
  const move = (e: PE) => {
    const q = pen.current; if (!q) return
    const p = at(e, svg.current!), last = q[q.length - 1]
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 4) return
    const next: [number, number][] = [...q, [clamp(p[0], 8, 592), clamp(p[1], 8, 494)]]; pen.current = next
    setLines((l) => [...l.slice(0, -1), { ...l[l.length - 1], p: next }])
  }
  const up = () => { if (!pen.current) return; pen.current = null; setLifted(t) }
  const clear = () => { setLines([]); setLifted(null); setOurs(null) }
  const sample = () => { setLines([]); setLifted(null); setOurs(t) }

  // the drawing gets up: it stands on the ground on two new legs and walks to and fro
  let walkAt = '', legs: ReactNode = null
  if (alive) {
    const xs = lines.flatMap((l) => l.p.map((p) => p[0])), ys = lines.flatMap((l) => l.p.map((p) => p[1]))
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), cx = (x0 + x1) / 2
    const rise = go(since, 0, 0.7), leg = 46, k = Math.min(1, 380 / Math.max(1, y1 - y0)), half = ((x1 - x0) / 2) * k
    const room = Math.max(0, 600 - half * 2 - 40), mid = 20 + half + room / 2, far = Math.max(1, room / 2)
    const walked = Math.max(0, since - 0.8) * 90, phase = (walked / (far * 4)) % 1, off = phase < 0.25 ? phase * 4 : phase < 0.75 ? 2 - phase * 4 : phase * 4 - 4, face = phase > 0.25 && phase < 0.75 ? -1 : 1
    const x = lerp(cx, mid + off * far, go(since, 0.5, 0.8)), ground = 484, bob = since > 0.8 ? -Math.abs(Math.sin(walked / 26)) * 9 : 0, y = lerp(y1, ground - leg, rise) + bob
    walkAt = `translate(${x} ${y}) rotate(${since > 0.8 ? Math.sin(walked / 26) * 3 : 0}) scale(${face * k} ${k}) translate(${-cx} ${-y1})`
    const c = lines[0].c, sep = Math.max(16, half * 0.45)
    legs = [-1, 1].map((s) => {
      const sw = since > 0.8 ? Math.sin(walked / 26 + (s > 0 ? Math.PI : 0)) * 22 : 0, hipx = x + s * sep * 0.7, fx = hipx + Math.sin((sw * Math.PI) / 180) * leg, fy = y - 10 + Math.cos((sw * Math.PI) / 180) * (leg + 10) * rise
      return <path key={s} d={`M${hipx} ${y - 10}L${fx} ${fy}l${face * 16} 0`} fill="none" stroke={c} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
    })
  }
  const om = ours === null ? 0 : t - ours, owalk = clamp((om - 3) / 0.3), ox = om < 3.2 ? 300 : 300 + Math.sin((om - 3.2) * 0.62) * 150, oface = om < 3.2 || Math.cos((om - 3.2) * 0.62) >= 0 ? 1 : -1
  return (
    <>
      <Stage bg="#efe9d9" svg={svg} label="A drawing cloth. Draw on it with a finger or a mouse; lift, and the drawing gets up and walks." onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{ touchAction: 'none', cursor: 'crosshair' }}>
        {Array.from({ length: 62 }, (_, i) => <path key={i} d={`M-300 ${i * 9 + 4}H900`} stroke="#8d8466" strokeOpacity=".09" strokeWidth="2" />)}
        <path d="M14 496c70 -12 90 7 150 -2s112 -12 190 0s134 -4 232 2" fill="none" stroke="#3f8a4a" strokeWidth="9" strokeLinecap="round" />
        {[[30, 30], [570, 30]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="11" fill={TURMERIC} stroke="#8a5d00" strokeWidth="2" /><circle cx={x - 3} cy={y - 3} r="3.500" fill="#ffe49a" /></g>)}
        {!lines.length && ours === null && <g><text className="op-say" x="300" y="246" textAnchor="middle" fontSize="44" fill="#7a7160">Draw something here.</text><text className="op-say" x="300" y="296" textAnchor="middle" fontSize="26" fill="#7a7160">Lift your finger and watch.</text><Crayon x={300} y={362} c={COLOURS[ink][0]} a={-16} s={2} /></g>}
        {legs}
        <g transform={walkAt || undefined}>
          {lines.map((l, i) => <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round" stroke={l.c}><path d={path(l.p)} strokeWidth="11" opacity=".92" /><path d={path(l.p)} strokeWidth="5" opacity=".5" transform="translate(3 -2.500)" /></g>)}
        </g>
        {ours !== null && <g transform={`translate(${ox} 488) scale(${oface * 3.2} 3.2)`}><Creature drawn={clamp((om - 0.1) / 2.7)} walk={owalk} stride={Math.max(0, om - 3) * 2.6} /></g>}
        <g><rect x="24" y="514" width="552" height="36" rx="4" fill={INK} /><text className="op-say" x="300" y="539" textAnchor="middle" fontSize="20" fill={COTTON}>Your drawing stays on this page.</text></g>
      </Stage>
      <div className="op-tools">
        {COLOURS.map(([c, name], i) => <button key={c} type="button" className="op-dye" style={{ background: c }} aria-pressed={ink === i} aria-label={`Draw in ${name}`} onClick={() => setInk(i)} />)}
        <button type="button" className="op-tool" onClick={sample}>Draw one for me</button>
        <button type="button" className="op-tool" onClick={clear}>Clear</button>
      </div>
    </>
  )
}
// ---------- Hindi stories ----------
const TAGS = ['#3f7a4e', '#c98a0b', '#b8323a', '#d2447a', '#232a63']
export function HindiBig({ t, since }: BigProps) {
  const [open, setOpen] = useState<Record<number, number>>({}), [whole, setWhole] = useState<number | null>(null)
  const all = WORDS.every((_, i) => open[i] !== undefined), last = all ? Math.max(...Object.values(open)) + 0.4 : null
  const shown = whole !== null ? on(t - whole, 0, 0.5) : last !== null ? on(t - last, 0, 0.5) : 0
  const tap = (i: number) => setOpen((o) => (o[i] === undefined ? { ...o, [i]: t } : o))
  return (
    <Stage bg="#f4eedd" label="A line of Hindi. Tap a word to see what it means.">
      {Array.from({ length: 56 }, (_, i) => <path key={i} d={`M-300 ${i * 10 + 5}H900`} stroke="#8d7b56" strokeOpacity=".08" strokeWidth="2" />)}
      <text className="op-tiro" x="300" y="74" textAnchor="middle" fontSize="50" fill={INK} opacity={on(since, 0.15, 0.5)}>{LINE}</text>
      <path d="M70 98H530" stroke={MADDER} strokeWidth="4" strokeDasharray="14 10" strokeLinecap="round" />
      {!Object.keys(open).length && whole === null && <text className="op-say" x="300" y="126" textAnchor="middle" fontSize="22" fill="#7a7160">Tap a word.</text>}
      {WORDS.map(([hi, en], i) => {
        const x = 72 + i * 114, p = open[i] === undefined ? 0 : on(t - open[i], 0, 0.45), come = on(since, 0.3 + i * 0.1, 0.45)
        return (
          <g key={i} className="op-tap" role="button" tabIndex={0} aria-label={p ? `${hi} means ${en}` : `Open the word ${hi}`} aria-pressed={p > 0} onClick={() => tap(i)} onKeyDown={press(() => tap(i))} opacity={come}>
            <rect x={x - 55} y="120" width="110" height="168" fill="transparent" />
            <g transform={`translate(0 ${-p * 12 + (1 - come) * 16})`}>
              <rect x={x - 51} y={146 + p * 10} width="102" height="80" rx="6" fill="rgb(70 50 20 / .24)" /><rect x={x - 51} y="140" width="102" height="80" rx="6" fill="#fffaf0" /><rect x={x - 51} y="140" width="102" height="11" fill={TAGS[i]} />
              <text className="op-tiro" x={x} y="195" textAnchor="middle" fontSize="36" fill={INK}>{hi}</text>
            </g>
            {!p && <path d={`M${x - 24} 248h48`} stroke="#b9ac8c" strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" />}
            <path d={`M${x} 216c-8 12 10 18 0 34`} fill="none" stroke={TURMERIC} strokeWidth="5" strokeLinecap="round" pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - p} opacity={p > 0 ? 1 : 0} />
            <text className="op-say" x={x} y="284" textAnchor="middle" fontSize="34" fill={INK} opacity={p}>{en}</text>
          </g>
        )
      })}
      {shown > 0
        ? <g opacity={shown} transform={`translate(0 ${(1 - shown) * 10})`}><rect x="80" y="312" width="440" height="62" rx="6" fill={INK} /><text className="op-say" x="300" y="354" textAnchor="middle" fontSize="34" fill={COTTON}>{MEANING}</text></g>
        : <g className="op-tap" role="button" tabIndex={0} aria-label="Show what the whole line means" onClick={() => setWhole(t)} onKeyDown={press(() => setWhole(t))}><rect x="150" y="312" width="300" height="56" rx="6" fill="none" stroke={INK} strokeWidth="2.600" strokeDasharray="10 8" /><text className="op-say" x="300" y="348" textAnchor="middle" fontSize="26" fill={INK}>And the whole line?</text></g>}
      {/* what she found in her box that day: paratha and brinjal */}
      <g transform="translate(300 472)">
        <ellipse cy="52" rx="196" ry="17" fill="rgb(70 50 20 / .2)" />
        <path d="M-170 -26C-170 62 -20 62 -20 -26Z" fill="#aeb6c4" /><ellipse cx="-95" cy="-26" rx="75" ry="28" fill="#dfe4ec" /><ellipse cx="-95" cy="-25" rx="62" ry="21" fill="#8d95a5" />
        <ellipse cx="-100" cy="-32" rx="55" ry="20" fill="#e5b56a" /><ellipse cx="-92" cy="-39" rx="52" ry="18" fill="#efc47c" />{[[-118, -42], [-80, -35], [-96, -48], [-70, -44], [-108, -34]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="7" ry="3" fill="#b57a34" />)}
        <path d="M20 -26C20 62 170 62 170 -26Z" fill="#aeb6c4" /><ellipse cx="95" cy="-26" rx="75" ry="28" fill="#dfe4ec" /><ellipse cx="95" cy="-25" rx="62" ry="21" fill="#8d95a5" />
        {[[66, -30, -18], [102, -36, 14], [126, -24, 40], [88, -18, -40]].map(([x, y, a], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}><ellipse rx="22" ry="13" fill="#5a2a66" /><ellipse cx="-4" cy="-3" rx="9" ry="4" fill="#8a4f9a" /><path d="M18 -4q10 -2 10 -8" stroke="#3f7a4e" strokeWidth="4" fill="none" strokeLinecap="round" /></g>)}
        <path d="M-150 14C-130 34 -60 34 -42 14M42 14C62 34 130 34 150 14" stroke="#e9edf4" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
    </Stage>
  )
}

// ---------- self-help ----------
export function SelfHelpBig({ t, since }: BigProps) {
  const svg = useRef<SVGSVGElement | null>(null), drag = useRef<{ x: number; v: number; moved: boolean } | null>(null)
  const [pull, setPull] = useState<Pull>({ from: 0, to: 0, at: 0 }), [tied, setTied] = useState<number | null>(null)
  const v = tied !== null ? 1 : lerp(pull.from, pull.to, pull.at ? go(t - pull.at, 0, 0.5) : 1)
  const finish = () => { setPull({ from: 1, to: 1, at: 0 }); setTied(t) }
  const set = (to: number) => { if (to >= 0.97) finish(); else setPull({ from: v, to: clamp(to), at: t }) }
  const down = (e: PE) => { if (tied !== null) return; e.preventDefault(); (e.target as Element).setPointerCapture(e.pointerId); drag.current = { x: at(e, svg.current!)[0], v, moved: false } }
  const move = (e: PE) => { const d = drag.current; if (!d) return; const dx = at(e, svg.current!)[0] - d.x; if (Math.abs(dx) > 5) d.moved = true; if (!d.moved) return; const next = clamp(d.v + dx / 150); if (next >= 0.98) { drag.current = null; finish() } else setPull({ from: next, to: next, at: 0 }) }
  const up = () => { const d = drag.current; drag.current = null; if (d && !d.moved) set(1) }
  const knot = tied === null ? 0 : on(t - tied, 0, 0.45), tick = tied === null ? 0 : on(t - tied, 0.35, 0.6)
  // the finger: centre x 187, the thread crosses it at y 196
  const cx = 187, cy = 196, rx = lerp(112, 37, v), ry = lerp(62, 13, v), hx = knot ? 0 : 374 + v * 150, hy = cy + 26
  return (
    <>
      <Stage bg="#1c3b4f" svg={svg} label="A thread round a finger. Pull it tight to tie the knot." onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{ touchAction: 'none' }}>
        {[100, 160, 220].map((r) => <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke="#9fd0d6" strokeOpacity=".14" strokeWidth="2" strokeDasharray="7 9" />)}
        <path d={`M${cx - rx} ${cy}C${cx - rx} ${cy - ry * 1.3} ${cx + rx} ${cy - ry * 1.3} ${cx + rx} ${cy}`} fill="none" stroke="#c98a0b" strokeWidth="8" strokeLinecap="round" opacity={1 - knot} />
        <g transform={`translate(54 ${28 + (1 - on(since, 0.1, 0.6)) * 30}) scale(1.55)`} opacity={on(since, 0.1, 0.4)}><Hand /></g>
        <g fill="none" stroke={TURMERIC} strokeLinecap="round">
          <path d={`M${cx - rx} ${cy}C${cx - rx} ${cy + ry * 1.7} ${cx + rx * 0.5} ${cy + ry * 1.8} ${cx + rx} ${cy + ry * 0.4}`} strokeWidth="9" />
          {knot < 1 && <path d={`M${cx + rx} ${cy + ry * 0.4}Q${cx + rx + 50} ${cy + (1 - v) * 90} ${tied === null ? hx : 524} ${hy}`} strokeWidth="9" opacity={1 - knot} />}
          <path d={`M${cx + rx} ${cy}C${cx + rx} ${cy - ry * 0.4} ${cx + rx} ${cy - ry * 0.4} ${cx + rx - 4} ${cy - ry * 0.7}`} strokeWidth="9" />
          {knot > 0 && (
            <g opacity={knot}>
              <path d="M152 190C176 206 204 208 224 194" strokeWidth="9" />
              <g transform={`translate(226 200) scale(${0.5 + knot * 0.5})`}><path d="M0 0C28 -30 58 0 6 4C54 22 34 52 0 4" strokeWidth="8" /><path d="M2 6C20 38 14 62 30 90M2 6C34 26 54 40 58 74" strokeWidth="8" /><circle r="12" fill={TURMERIC} stroke="#a86f00" strokeWidth="3" /></g>
            </g>
          )}
        </g>
        {tied === null && (
          <g className="op-grip" role="slider" tabIndex={0} aria-label="The end of the thread. Pull it tight." aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} onPointerDown={down}
            onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); set(pull.to + 0.25) } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); set(pull.to - 0.25) } else press(finish)(e) }}>
            <circle cx={hx} cy={hy} r="48" fill="transparent" /><circle cx={hx} cy={hy} r="23" fill={TURMERIC} stroke="#a86f00" strokeWidth="4" /><circle cx={hx} cy={hy} r="15" fill="none" stroke="#8a5d00" strokeWidth="2.400" strokeDasharray="6 5" />
            <path d={`M${hx - 6} ${hy + 48}h38M${hx + 20} ${hy + 37}l12 11l-12 11`} fill="none" stroke={COTTON} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" opacity={v > 0.05 ? 0 : 1} />
          </g>
        )}
        {/* the small thing itself, as a paper tag */}
        <g transform="translate(330 40) rotate(2)">
          <rect x="4" y="6" width="236" height="112" rx="3" fill="rgb(4 14 24 / .4)" /><rect width="236" height="112" rx="3" fill="#f5f3ec" /><circle cx="16" cy="16" r="5" fill="#1c3b4f" />
          <text className="op-say" x="118" y="27" textAnchor="middle" fontSize="16" fill="#7a5230">One small thing</text>
          <text className="op-book" x="118" y="59" textAnchor="middle" fontSize="20" fill={INK}>Pick one worry to</text><text className="op-book" x="118" y="83" textAnchor="middle" fontSize="20" fill={INK}>put down until</text><text className="op-book" x="118" y="105" textAnchor="middle" fontSize="20" fill={INK}>breakfast.</text>
        </g>
        <g>
          <rect x="332" y="388" width="246" height="104" rx="4" fill="#efe8d6" />
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
            <g key={i} transform={`translate(${356 + i * 33} 430)`}><path d="M0 -15V17" stroke={i === 0 && tied !== null ? MADDER : '#cfc6ac'} strokeWidth="9" strokeLinecap="round" /><text className="op-say" y="46" textAnchor="middle" fontSize="19" fill={INK}>{d}</text></g>
          ))}
          <path d="M340 428L354 446L380 400" fill="none" stroke="#e09a00" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - tick} opacity={tick > 0 ? 1 : 0} />
        </g>
        <Band text={tied === null ? 'Pull the thread tight.' : 'Tied. Today has its tick.'} ink={tied === null ? '#0d2233' : '#efe8d6'} color={tied === null ? COTTON : INK} />
      </Stage>
      {tied !== null && <div className="op-tools"><button type="button" className="op-tool" onClick={() => { setTied(null); setPull({ from: 0, to: 0, at: 0 }) }}>Untie</button></div>}
    </>
  )
}
