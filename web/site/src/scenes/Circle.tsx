// Read with friends. The story is a line strung from pole to pole beside the track, and each friend's note hangs folded
// at the place it was left. As Meera's coach comes by, the note over it falls open; the ones ahead stay shut. Hers goes up
// at the third place. The knots can be pressed and the coach can be pulled along: a note is open only where she has been.
import { useRef, useState } from 'react'
import { NOTES } from '../data/circle'
import { OPEN } from '../data/open' // a copied voice has to be kept somewhere, so the second sentence goes when that feature opens
import { useT, useWide } from '../play/Journey'
import { clamp, go, lerp, on, reduced, settle, wave } from '../play/time'
import { Coach, COACH_H, COACH_W } from './life-coach'
import { Meera, type Pose } from './life-meera'
import { useRoom } from './question-room'
import './voice.css'
import './circle.css'

type Ride = { from: number; to: number; at: number; ms: number }
const START = -0.95, LAST = NOTES.length - 1
/** The ride as it plays by itself: a stop at each of the first three notes. */
const itself = (t: number) => START + 0.95 * go(t, 0.5, 2.2) + go(t, 4.3, 2) + go(t, 7.7, 2)

export default function Circle() {
  const t = useT(), wide = useWide(), { W, H } = useRoom(), T = H * 0.88
  const [ride, setRide] = useState<Ride | null>(null), held = useRef<{ x: number; p: number } | null>(null)
  const p = ride && t >= ride.at - 0.001 ? lerp(ride.from, ride.to, go(t, ride.at, ride.ms)) : itself(t)
  const to = (i: number) => setRide({ from: p, to: i, at: reduced() ? t - 30 : t, ms: 0.7 + 0.75 * Math.abs(i - p) })

  // the line of the story, and where each note hangs on it
  const gap = wide ? 18.5 : 17.6, x0 = wide ? 17.2 : W / 2 - p * gap, X = (i: number) => x0 + i * gap
  const k = wide ? 0.0362 : 0.043, cw = COACH_W * k, ch = COACH_H * k, top = T + 0.12 - ch, coachX = X(p) - (220 / COACH_W) * cw
  const y0 = wide ? Math.min(top - 11.4, 22.4) : 15, sag = wide ? 0.9 : 0.8, hung = wide ? 10.1 : 8.9, width = wide ? 16.2 : 15.6
  const open = (i: number) => settle((p - i + 0.24) / 0.25)
  const poles = Array.from({ length: LAST + 3 }, (_, i) => i - 1)
  const lineAt = (x: number) => { const f = (((x - X(-0.5)) / gap) % 1 + 1) % 1; return y0 + sag * 4 * f * (1 - f) }
  const cord = poles.slice(0, -1).map((i) => `M${X(i - 0.5 + 0)} ${y0}Q${X(i)} ${y0 + sag * 2} ${X(i + 0.5)} ${y0}`).join('')
  const roll = ((X(p) - X(START)) * (wide ? 1 : 0) + (wide ? 0 : (p - START) * gap)) / (23 * k) * (180 / Math.PI)
  const looks = Math.max(...NOTES.map((n, i) => (n.own ? 0 : open(i) * clamp(1.6 - Math.abs(p - i) * 4)))), sews = clamp(1 - Math.abs(p - 2) * 3)

  const grab = (e: React.PointerEvent) => { held.current = { x: e.clientX, p }; try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* fine */ } }
  const pull = (e: React.PointerEvent) => { const h = held.current; if (!h) return; const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), d = ((e.clientX - h.x) / rem / gap) * (wide ? 1 : -1), now = clamp(h.p + d, -0.4, LAST + 0.1); setRide({ from: now, to: now, at: 0, ms: 0.01 }) }

  return (
    <>
      <div className="wd ci-w">
        <h2 className="h2 vo-h">{['Read with friends.', 'No spoilers.'].map((l, i) => <span key={l} style={{ opacity: on(t, 0.15 + i * 0.3), translate: `0 ${(1 - on(t, 0.15 + i * 0.3, 0.9)) * 1.4}rem` }}>{l}</span>)}</h2>
        <p className="sub" style={{ opacity: on(t, 0.8) }}>Each note stays folded until you reach its line.</p>
      </div>
      {wide && (
        <div className="ci-link" style={{ opacity: on(t, 10.3, 0.5), rotate: `${1.2 + (1 - on(t, 10.3, 0.8)) * 7}deg`, translate: `0 ${(1 - on(t, 10.3, 0.7)) * -3}rem` }}>
          <b>One link carries every note.</b><span>{OPEN.voice === 'open' ? 'No account to make.' : 'No account. No server keeps them.'}</span><a href="#judges/circle">See it in the app</a>
        </div>
      )}

      {/* poles, the line, and the reader's own place on it */}
      <svg className="vo-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {poles.map((i) => { const x = X(i - 0.5), up = wide ? on(t, 0.2 + i * 0.12, 0.7) : 1; return (
          <g key={i} transform={`translate(${x} ${T + 0.3}) scale(1 ${up})`}>
            <path d={`M0 0V${y0 - T - 2.3}`} stroke="#1a1531" strokeWidth={wide ? 0.7 : 0.6} strokeLinecap="round" /><path d={`M0 -.4V${y0 - T - 2}`} stroke="#f5f3ec" strokeOpacity=".34" strokeWidth=".1" strokeDasharray=".55 .5" />
            <path d={`M-1.500 ${y0 - T - 1.1}H1.500`} stroke="#1a1531" strokeWidth=".5" strokeLinecap="round" />{[-1.2, 0, 1.2].map((a) => <rect key={a} x={a - 0.22} y={y0 - T - 1.85 - (a ? 0 : 0.9)} width=".44" height=".62" rx=".18" fill="#cfe7e2" />)}
          </g>) })}
        <path className="vo-cord" d={cord} pathLength={1} strokeDasharray={wide && t < 2 ? `${go(t, 0.3, 1.5)} 2` : undefined} transform="translate(0 -.55)" />
        {/* a light from the coach finds the place it has come to */}
        <path d={`M${X(p) - 0.5} ${lineAt(X(p)) - 0.4}L${X(p) - cw * 0.2} ${top + 1}H${X(p) + cw * 0.2}L${X(p) + 0.5} ${lineAt(X(p)) - 0.4}Z`} fill="#ffe2a0" opacity={0.2 * on(t, 1)} />
      </svg>

      <figure className="vo-coach ci-coach" onPointerDown={grab} onPointerMove={pull} onPointerUp={() => (held.current = null)} onPointerCancel={() => (held.current = null)} style={{ left: `${coachX}rem`, top: `${top}rem`, width: `${cw}rem`, height: `${ch}rem` }} role="img" aria-label="Meera, an invented reader, at the window of a coach that rolls along under the line of notes.">
        <Coach t={t} cx={220} up={0} pose={{ s: 1, reach: 0 } as Pose} lit={sews} buzz={0} count={0} dim={0} gone={0}
          own={{ id: 'ci', cover: '#a92e36', cloth: 'kantha', roll, who: <Meera s={1} look={clamp(looks)} smile={clamp(0.25 + looks * 0.75 + sews * 0.4)} open={1} sink={0} reach={0} bob={wave(t, 2.3) * 2} page={Math.max(2, Math.round(6 + p * 5))} flip={clamp((p % 1 + 1) % 1)} /> }} />
      </figure>
      <p className="vo-inv" style={{ left: `${coachX + 138 * k}rem`, top: `${top + 378 * k}rem`, width: `${152 * k}rem`, height: `${36 * k}rem` }}>Invented readers</p>

      {/* the notes */}
      {NOTES.map((n, i) => {
        const u = open(i), sway = wave(t, 3.2 + i * 0.4, i / 5) * 1.3 + Math.sin(clamp((p - i + 0.24) / 0.9) * 14) * 9 * (1 - clamp((p - i + 0.24) / 0.9)) * (u > 0 ? 1 : 0), x = X(i)
        if (x < -width || x > W + width) return null
        const w = n.own ? width : lerp(4.6, width, u), h = n.own ? hung : lerp(4.6, hung, u), read = clamp((u - 0.72) / 0.28)
        return (
          <div key={n.who} className="ci-note" data-shut={u < 0.5 || undefined} onClick={() => to(i)} style={{ left: `${x - w / 2}rem`, top: `${lineAt(x) - 0.35 + (n.own ? (1 - u) * (top - y0 - 4) : 0)}rem`, width: `${w}rem`, height: `${h}rem`, rotate: `${sway}deg`, opacity: (wide ? on(t, 0.7 + i * 0.16) : 1) * (n.own ? clamp(u * 5) : 1), scale: n.own ? String(0.35 + 0.65 * u) : undefined, ['--dye' as string]: n.dye, ['--deep' as string]: n.deep }}>
            <i className="vo-peg" /><svg className="ci-fold" viewBox="0 0 40 40" preserveAspectRatio="none" aria-hidden="true" style={{ opacity: 1 - clamp(u * 3) }}><path d="M0 0L20 22L40 0" /><path d="M0 40L16 18M40 40L24 18" /></svg>
            <div className="ci-in" style={{ opacity: read }}><small><b>{n.own ? 'You' : n.who}</b>, {n.at}</small><p lang={n.lang}>{n.words}</p>{n.gloss && <q>{n.gloss}</q>}</div>
          </div>
        )
      })}
      {wide && <p className="ci-shut" style={{ left: `${X(LAST) - 6.500}rem`, top: `${lineAt(X(LAST)) + 5.3}rem`, opacity: on(t, 2.6) * (1 - clamp(open(LAST) * 3)) }}>Dev’s note. Shut, until you get there.</p>}

      {/* the knots: press one, and the coach goes there */}
      {wide && NOTES.map((n, i) => <button key={n.who} type="button" className="ci-knot" data-on={open(i) > 0.5 || undefined} onClick={() => to(i)} aria-label={`Go to ${n.own ? 'your own' : `${n.who}’s`} note`} style={{ left: `${X(i) - 1.5}rem`, top: `${lineAt(X(i)) - 2.7}rem`, opacity: on(t, 1.2 + i * 0.12) }}><i style={{ background: n.dye }} /></button>)}
      <p className="ci-hint" style={{ top: `${T + (wide ? 0.95 : 0.7)}rem`, opacity: on(t, 10.4) }}>{wide ? 'Press a knot, or pull the coach along.' : 'Pull the coach along to the next note.'}</p>
    </>
  )
}
