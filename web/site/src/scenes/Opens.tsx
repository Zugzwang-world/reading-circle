// What opens when you answer: one long book-coach cut away, six windows, each lined in its own cloth and playing its own
// small play as its lamp comes on. Open a window and it grows into something you can play with.
import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { useCloth } from '../art/cloth-url'
import { useT, useWide } from '../play/Journey'
import { go, on, reduced } from '../play/time'
import { Wheel } from '../world/Train'
import { Grown } from './opens-dialog'
import { ENDS } from './opens-minis'
import { PLAYS } from './opens-plays'
import './opens.css'

/** When each window's lamp comes on. */
const lampAt = (i: number) => 1.5 + i * 0.8

const Hanging = ({ lit }: { lit: number }) => (
  <svg className="op-lamp" viewBox="0 0 60 56" aria-hidden="true">
    <path d="M30 0V17" stroke="#1c1210" strokeWidth="2.600" />
    <path d="M16 32C17 16 43 16 44 32Z" fill="#c9a24a" /><path d="M14 32H46" stroke="#7a5a1c" strokeWidth="3.400" strokeLinecap="round" />
    <path d="M22 34C22 46 38 46 38 34Z" fill={lit > 0.5 ? '#fff0b8' : '#5a5266'} />
    <g stroke="#ffe39a" strokeWidth="2.200" strokeLinecap="round" opacity={lit}><path d="M18 42L9 49M30 48V55M42 42L51 49" /></g>
  </svg>
)

function Window({ i, t, h, stage, open, away }: { i: number; t: number; h: number; stage?: (el: HTMLSpanElement | null) => void; open: (i: number, el: HTMLElement) => void; away: boolean }) {
  const p = PLAYS[i], at = lampAt(i), u = useCloth(p.cloth, 300), lit = on(t, at, 0.45)
  const m = Math.max(0, ENDS[i] ? Math.min(ENDS[i], t - at) : t - at)
  return (
    <button type="button" className="op-car" data-i={i} onClick={(e) => open(i, e.currentTarget)} aria-label={`${p.name}: ${p.line}. Open this window.`} style={{ visibility: away ? 'hidden' : undefined }}>
      <span className="op-plate"><b>{p.name}</b></span>
      <span className="op-window" style={{ backgroundImage: u ? `url(${u})` : undefined }}>
        <span className="op-stage" ref={stage}>
          <svg viewBox={`0 0 260 ${h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true"><p.Mini m={m} h={h} /></svg>
        </span>
        <span className="op-dark" style={{ opacity: 1 - lit }} />
        <Hanging lit={lit} />
      </span>
      <span className="op-line" style={{ opacity: 0.25 + 0.75 * on(t, at + 0.2, 0.5) }}>{p.line}</span>
    </button>
  )
}

/** Button wheels under one window, turned as far as the coach has rolled. */
const Bogie = ({ roll }: { roll: number }) => (
  <svg className="op-bogie" viewBox="0 0 120 34" aria-hidden="true">
    <path d="M8 6H112" stroke="#14121f" strokeWidth="7" strokeLinecap="round" />
    {[36, 84].map((x) => <g key={x} transform={`translate(${x} 18) rotate(${roll}) translate(0 16)`}><Wheel x={0} r={16} /></g>)}
  </svg>
)

export default function Opens() {
  const t = useT(), wide = useWide()
  const [h, setH] = useState(wide ? 420 : 160)
  const [grown, setGrown] = useState<{ i: number; at: number; from: DOMRect } | null>(null)
  const clock = useRef(t); clock.current = t
  const coach = useRef<HTMLDivElement>(null), watch = useRef<ResizeObserver | null>(null)
  const stage = useCallback((el: HTMLSpanElement | null) => {
    watch.current?.disconnect()
    if (!el) return
    const measure = () => { if (el.clientWidth > 4) setH(Math.round((260 * el.clientHeight) / el.clientWidth)) }
    watch.current = new ResizeObserver(measure); watch.current.observe(el); measure()
  }, [])
  useLayoutEffect(() => () => watch.current?.disconnect(), [])
  const open = useCallback((i: number, el: HTMLElement) => setGrown({ i, at: clock.current, from: el.getBoundingClientRect() }), [])
  const close = useCallback(() => setGrown((g) => {
    if (g) requestAnimationFrame(() => (coach.current?.querySelector(`[data-i="${g.i}"]`) as HTMLElement | null)?.focus({ preventScroll: true }))
    return null
  }), [])

  const still = reduced(), come = still ? 1 : go(t, 0.05, 1.5), roll = ((1 - come) * 62 * 16) / 16 * (180 / Math.PI) * 0.6
  return (
    <>
      <div className="wd op-w">
        <h2 className="h2" style={{ opacity: on(t, 0.15), translate: `0 ${(1 - on(t, 0.15, 0.9)) * 1.2}rem` }}>Answer, and something opens.</h2>
        <p className="sub" style={{ opacity: on(t, 0.7) }}>What opens depends on the book.</p>
      </div>
      <p className="op-hint" style={{ opacity: on(t, lampAt(5) + 0.8) }}>Press a window to play.</p>
      <div className="op-coach" ref={coach} style={{ translate: `${(1 - come) * 62}rem 0` }}>
        <div className="op-roof"><i /><i /><i /><i /><i /><i /></div>
        <div className="op-body">
          {PLAYS.map((p, i) => <Window key={p.id} i={i} t={t} h={h} stage={i === 0 ? stage : undefined} open={open} away={grown?.i === i} />)}
        </div>
        <div className="op-under">
          {(wide ? [0, 1, 2, 3, 4, 5] : [0, 1]).map((i) => <Bogie key={i} roll={-roll} />)}
        </div>
      </div>
      {grown && <Grown i={grown.i} since={still ? 9 : t - grown.at} t={t} from={grown.from} close={close} />}
    </>
  )
}
