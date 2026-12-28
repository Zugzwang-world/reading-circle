// The last station, full morning. Readers get down with their books and walk on. One book is left half open on the
// bench: yours. Its thread runs to the button. One question, one step.
import { CODE, LIVE } from '../data/links'
import { Asleep } from '../parts/Asleep'
import { useLayoutEffect, useRef, useState } from 'react'
import { Board } from '../parts/Board'
import { useT } from '../play/Journey'
import { clamp, go, lerp, on, reduced, wave } from '../play/time'
import { Aunty, Chai, Child, Elder, Flying, Meera, Pigeon, Young, type Gait } from './end-people'
import { Bench, Bunting, BuntingCloths, HalfBook, LampPost, Platform, Station } from './end-station'
import { useStage, type Stage } from './last-stage'
import './end.css'

/** Where everything stands, in rem. The engine's nose is at 78% of the width on a laptop and 80% on a phone, and the
    Line's own station board comes to rest 19.2rem left of its place on the bank. */
function layout({ W, H, seam, wide }: Stage) {
  const nose = (wide ? 0.78 : 0.8) * W, board = (wide ? 0.925 : 0.8) * W - 19.2
  if (wide) {
    const more = clamp(H - 56, 0, 12)
    const p2 = W - 1.8, p1 = Math.max(nose + 2.2, board + 6.5)
    const edge = Math.min(seam + 3.3, H - 3.8)
    return { W, H, seam, top: seam + 0.6, edge, feet: edge - 1, eave: seam - 18 - more * 0.5, ridge: seam - 23.5 - more * 0.5, left: Math.min(board - 7, nose - 12), p1, p2, bench: p1 + 0.9, benchW: p2 - p1 - 1.8, seat: seam - 1.4, book: 0.098, post: Math.max(50, W * 0.555), tall: 9, drop: more * 0.3 }
  }
  return { W, H, seam, top: seam + 0.6, edge: H - 3.3, feet: Math.min(seam + 1.9, H - 3.8), eave: seam - 12.6, ridge: seam - 15.6, left: W - 12.6, p1: W - 10.6, p2: W - 0.9, bench: W - 10.2, benchW: 9, seat: seam - 1, book: 0.066, post: -9, tall: 6.6, drop: 0 }
}

/** Who gets down: where they step off, where they stop, when, and how tall beside a grown man. */
const WIDE = [
  { key: 'child', Who: Child, from: 11.5, to: 16.5, at: 2.3, k: 0.86 },
  { key: 'young', Who: Young, from: 22.5, to: 28.5, at: 1.9, k: 1.04 },
  { key: 'aunty', Who: Aunty, from: 33.5, to: 39.5, at: 1.6, k: 0.98 },
  { key: 'elder', Who: Elder, from: 44.5, to: 49, at: 1.2, k: 0.95 },
  { key: 'meera', Who: Meera, from: 55.5, to: 61, at: 1.5, k: 0.97 },
]
const TALL = [
  { key: 'child', Who: Child, at: 2.3, k: 0.86 },
  { key: 'young', Who: Young, at: 1.9, k: 1.02 },
  { key: 'aunty', Who: Aunty, at: 1.6, k: 0.98 },
  { key: 'elder', Who: Elder, at: 1.2, k: 0.95 },
  { key: 'meera', Who: Meera, at: 1.5, k: 0.97 },
]

export default function End() {
  const t = useT(), root = useRef<HTMLDivElement>(null), stage = useStage(root), main = useRef<HTMLAnchorElement>(null)
  const L = layout(stage), wide = stage.wide, { W, H, seam } = L, calm = reduced()

  // where the main button ends up, so the thread can reach it
  const [btn, setBtn] = useState({ x: 0, y: 0, h: 0 })
  useLayoutEffect(() => {
    const a = main.current!
    let x = 0, y = 0
    for (let e: HTMLElement | null = a; e && e !== root.current; e = e.offsetParent as HTMLElement | null) { x += e.offsetLeft; y += e.offsetTop }
    const n = { x: x / stage.fs, y: y / stage.fs, h: a.offsetHeight / stage.fs }
    if (Math.abs(n.x - btn.x) > 0.05 || Math.abs(n.y - btn.y) > 0.05 || Math.abs(n.h - btn.h) > 0.05) setBtn(n)
  })

  // the bench, the book on it, and the thread from the book to the button
  const bookX = L.bench + L.benchW * 0.52, bookS = L.book
  const marker = { x: bookX + 6 * bookS, y: L.seat + 0.15 + 14 * bookS }
  const tie = { x: btn.x + 0.15, y: btn.y + btn.h * 0.55 }
  const ty = wide ? Math.max(seam - 8.5, btn.y + 8.2) : seam - 8.2 // under the station board, over everyone's heads
  const mx = wide ? 2.6 : 0.5 // the left margin it drops down
  // out of the button, down the left margin, along above everyone's heads, down the first pillar and up to the book
  const down = `C${L.p1 + 1.5} ${ty + 1.6} ${L.p1 - 0.2} ${L.seat} ${L.p1 + 1} ${L.seat + 2}C${L.p1 + 2.2} ${L.seat + 3.6} ${marker.x - 1} ${marker.y + 2} ${marker.x} ${marker.y}`
  const thread = wide
    ? `M${tie.x} ${tie.y}C${mx - 0.2} ${tie.y} ${mx} ${tie.y + 2} ${mx} ${(tie.y + ty) / 2}C${mx} ${ty} ${mx + 1.6} ${ty} ${mx + 7} ${ty}C${W * 0.24} ${ty} ${W * 0.3} ${ty + 1} ${W * 0.45} ${ty + 0.3}S${L.p1 - 10} ${ty - 1} ${L.p1} ${ty + 0.4}${down}`
    : `M${tie.x} ${tie.y}C${mx - 0.3} ${tie.y} ${mx} ${tie.y + 1.5} ${mx} ${(tie.y + ty) / 2}C${mx} ${ty} ${mx + 1} ${ty + 0.4} ${mx + 4} ${ty + 0.3}S${L.p1 - 5} ${ty - 0.8} ${L.p1} ${ty + 0.2}${down}`
  const drawn = go(t, 2.9, 2.2)

  // the readers
  const unit = (k: number) => (L.tall * k) / 100
  const spread = (W - 90) / 130 + 1
  const list = wide ? WIDE.map((p) => ({ ...p, from: p.from * spread, to: p.to * spread })) : TALL.map((p, i) => { const to = 2.2 + (i * (L.p1 - 3.6)) / 4; return { ...p, from: to - 2.4, to } })
  const people = list.map((p) => {
    const span = 3, u = clamp((t - p.at) / span), walked = go(t, p.at, span) // eases into a stand
    const x = lerp(p.from, p.to, walked)
    const pace = u > 0 && u < 1 ? Math.sin(Math.PI * clamp(u * 1.04)) ** 0.5 : 0
    const phase = (Math.abs(p.to - p.from) * walked * Math.PI) / (wide ? 1.5 : 1)
    const gait: Gait = { step: Math.sin(phase) * pace, lift: Math.abs(Math.cos(phase)) * pace * 2.4 }
    const down = on(t, p.at - 0.15, 0.7) // the step down from the coach
    return { ...p, x, y: L.feet - (1 - down) * (wide ? 3.4 : 2.4), gait, show: on(t, p.at - 0.15, 0.35) }
  })

  const come = on(t, 0.1, 1), still = calm ? 6 : Math.min(t, 6)
  const cx = (L.left + W + 2) / 2, apex: [number, number] = [wide ? cx : cx + 1, L.ridge - 7.4 * (wide ? 1 : 0.56)]
  const up = (s: number, d = 0.5) => ({ opacity: on(t, s, d), translate: `0 ${(1 - on(t, s, d + 0.2)) * 1.2}rem` })
  return (
    <div className="en" ref={root}>
      <svg className="en-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="The last station in the morning. Meera and other readers step down with their books. A book lies half open on a bench, its thread running to the button.">
        <BuntingCloths />
        <g opacity={come} transform={`translate(${(1 - come) * 12} 0)`}>
          <Station left={L.left} right={W + 2} eave={L.eave} ridge={L.ridge} p1={L.p1} p2={L.p2} foot={L.top + 0.5} small={!wide} />
        </g>
        {wide && <g opacity={come}>
          <Bunting a={[L.post, L.eave - 17.5]} b={apex} sag={3.6} size={2.2} t={still} />
          <Bunting a={apex} b={[W + 1.5, L.ridge - 11]} sag={2.8} size={2.2} t={still} from={2} />
          <Bunting a={[L.post, L.eave - 11]} b={[L.left + 4.2, L.ridge - 0.2]} sag={3} size={1.7} t={still} from={4} />
          <LampPost x={L.post} top={L.eave - 18} foot={L.top + 1} />
        </g>}
        <g opacity={come}><Platform W={W} top={L.top} edge={L.edge} bottom={H + 1} /></g>

        {/* birds going over */}
        {(wide ? [[W * 0.63, L.eave - 18.4, 0.066, 0], [W * 0.685, L.eave - 15.6, 0.047, 0.4], [W * 0.945, L.eave - 17.5, 0.052, 0.7]] : []).map(([x, y, s, o]) => {
          const u = go(t, 0.6 + o, 4)
          return <g key={o} opacity={on(t, 0.6 + o, 0.5)} transform={`translate(${x + (1 - u) * 14} ${y + (1 - u) * 5}) scale(${-s} ${s})`}><Flying flap={t < 4.6 + o ? Math.sin((t + o) * 11) : 0.55} /></g>
        })}

        <g opacity={come}>
          <Bench x={L.bench} w={L.benchW} seat={L.seat} foot={L.feet + 0.6} />
        </g>

        {people.map((p) => p.show > 0.01 && (
          <g key={p.key} opacity={p.show}>
            <ellipse cx={p.x} cy={p.y + 0.15} rx={unit(p.k) * 24} ry={unit(p.k) * 4} fill="rgb(40 30 10 / .25)" />
            <g transform={`translate(${p.x} ${p.y}) scale(${unit(p.k)})`}><p.Who {...p.gait} /></g>
          </g>
        ))}

        {wide && <g opacity={on(t, 0.9, 0.6)}>
          <ellipse cx={L.p1 - 4.4} cy={L.feet + 0.45} rx="2.6" ry=".36" fill="rgb(40 30 10 / .25)" />
          <g transform={`translate(${L.p1 - 5.2} ${L.feet + 0.3}) scale(${unit(0.99)})`}><Chai pour={go(t, 2.2, 1.2)} t={still} /></g>
        </g>}

        {/* pigeons */}
        {(wide ? [[21.6, 0.9, 1], [23.8, 1.5, 0], [55.5, 1.3, 1], [W - 1.2, 1.8, 0]] : [[13.8, 1.3, 0]]).map(([x, dy, flip], i) => {
          const peck = t < 5.4 ? clamp(Math.sin(t * 5 + i * 2.4) * 2 - 0.6) : i % 2
          return <g key={i} opacity={come} transform={`translate(${wide && i < 3 ? x * ((W - 90) / 130 + 1) : x} ${L.top + dy + 0.8}) scale(${wide ? 0.058 : 0.042})`}><Pigeon peck={peck} flip={!!flip} /></g>
        })}

        {/* the thread from your book to the button, drawn out from the book */}
        {btn.h > 0 && <g>
          <path d={thread} fill="none" stroke="rgb(60 30 0 / .28)" strokeWidth={wide ? 0.32 : 0.24} strokeLinecap="round" pathLength={1} strokeDasharray={`${drawn} 2`} strokeDashoffset={drawn - 1} transform="translate(.08 .2)" />
          <path d={thread} fill="none" stroke="#f2b01e" strokeWidth={wide ? 0.28 : 0.2} strokeLinecap="round" pathLength={1} strokeDasharray={`${drawn} 2`} strokeDashoffset={drawn - 1} />
        </g>}
        <g opacity={come} transform={`translate(${bookX} ${L.seat + 0.15}) scale(${bookS})`}><HalfBook open={go(t, 1.1, 1.5)} /></g>
        {btn.h > 0 && drawn > 0.99 && <circle cx={tie.x} cy={tie.y} r={wide ? 0.42 : 0.3} fill="#f2b01e" stroke="#8a5a06" strokeWidth=".08" />}
      </svg>

      <div className="wd en-w" style={L.drop ? { top: `${7.4 + L.drop}rem` } : undefined}>
        <h1 className="h1" style={up(0.2)}>Which book did you leave half read?</h1>
        {wide && <p className="sub" style={up(0.8)}>Pick it up where you left it.</p>}
        <div className="act" style={up(1.2)}><a ref={main} className="btn" href="#read">Open a book</a><a className="btn btn-2" href="#judges">Judges start here</a></div>
        <div className="en-facts" style={{ opacity: on(t, 2, 0.6) }}>
          <p>Made for Sarvam’s Year-End Hackathon 2026, Read More Books.</p>
          <p className="en-links"><a href={LIVE} target="_blank" rel="noreferrer">The live app</a><a href={CODE} target="_blank" rel="noreferrer">Code on GitHub</a><a href="#stall">Every book here is free to use</a></p>
        </div>
        <Asleep className="en-asl" style={{ opacity: on(t, 2.2, 0.6) }} />
      </div>

      {<div className="en-board" style={{ left: wide ? `${(0.925 * W - 19.2)}rem` : '1.3rem', top: `${seam - (wide ? 11.4 : 13.2)}rem`, height: `${L.feet - seam + (wide ? 11.4 : 13.2)}rem`, opacity: come }}><Board lines={['आपकी किताब', 'Your book', 'আপনার বই']} posts /></div>}
      <p className="en-yours" style={{ left: `${bookX - (wide ? 2.6 : 1.6)}rem`, top: `${L.seat - (wide ? 7.9 : 5.6)}rem`, opacity: on(t, 3, 0.6), translate: `-50% ${(1 - on(t, 3, 0.8)) * -1}rem` }}>Yours</p>
    </div>
  )
}
