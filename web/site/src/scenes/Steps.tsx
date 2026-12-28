// The whole app as one short line with five stations. It runs by itself, one stop every 3.1 s; a station tapped is held.
import { useState } from 'react'
import { AppAsk, AppPage } from '../parts/app'
import { AppKeep, AppNext, AppTheatre } from '../parts/app-more'
import { Phone, Screen } from '../parts/Phone'
import { home } from '../data/story'
import { useT, useWide } from '../play/Journey'
import { clamp, glide, lerp, on, reduced } from '../play/time'
import { useRoom } from './question-room'
import { loop } from './steps-loop'
import './steps.css'

const stops = [
  { name: 'Read', hi: 'पढ़ें', line: 'By ear too, with a sleep timer.' },
  { name: 'Say', hi: 'बोलें', line: 'One question, by voice or typing.' },
  { name: 'See', hi: 'देखें', line: 'Answer, and something opens.' },
  { name: 'Keep', hi: 'रखें', line: 'One line that stayed with you.' },
  { name: 'Go on', hi: 'आगे बढ़ें', line: 'Read on. The words you kept come back.' },
]
const EVERY = 3.1, HOME = 15.5, BACK = 1.4

export default function Steps() {
  const t = useT(), wide = useWide(), { W, H } = useRoom()
  const [held, setHeld] = useState<{ k: number; at: number; u: number; over: number } | null>(null)
  const hold = held && t >= held.at - 0.001 ? held : null

  // where everything stands, in rem
  const T = H * 0.88, extra = clamp(T - 47.3, 0, 20)
  const pw = wide ? clamp((T - 4.4) / 1.933, 21, 25.5) : clamp(((T + 0.4 - 22.9) * 26) / 36.5, 11, 14.4)
  const ph = pw * (wide ? 1.933 : 36.5 / 26)
  const px = wide ? W - 6 - pw : 0.4, py = T + (wide ? 0.7 : 0.4) - ph
  const x0 = wide ? 5.5 : 1.4, x1 = wide ? px + pw * 0.55 : W - 1.4
  const y0 = wide ? 22.6 + extra * 0.4 : 13.4, y1 = wide ? T - 8.3 : 21.6
  const see = wide ? px - 11 : W - 4.6, read = wide ? 15.6 : 4.8
  const big = wide ? 1 + clamp(extra * 0.014, 0, 0.18) : 1 // a taller window has room for larger boards
  const way = loop(x0, y0, x1, y1, wide ? 5.5 : 2.6, read)
  const xs = wide ? [read, (read + see) / 2, see, px - 17, 21.6] : [read, W / 2, see, W - 7.2, 7.2]
  const where = [way.top(xs[0]), way.top(xs[1]), way.top(xs[2]), way.bottom(xs[3]), way.bottom(xs[4])]
  const top = [true, true, true, false, false]

  // where the bead is, which station is lit and what the phone shows
  const slot = Math.min(4, Math.floor(t / EVERY)), inSlot = t - slot * EVERY
  let u: number, lit: number, screen: number, since: number, before: number
  if (hold) {
    const d = (((where[hold.k] - hold.u) % 1) + 1) % 1, dur = 0.35 + d * 1.1, s = t - hold.at
    u = hold.u + d * glide(s / dur); lit = s > dur * 0.6 ? hold.k : -1; screen = hold.k; since = s; before = hold.over
  } else if (t < HOME) {
    u = slot === 0 ? 0 : lerp(where[slot - 1], where[slot], glide(inSlot / 0.85))
    lit = slot > 0 && inSlot < 0.45 ? -1 : slot
    screen = slot > 0 && inSlot < 0.3 ? slot - 1 : slot; since = slot === 0 ? t : screen === slot ? inSlot - 0.3 : EVERY; before = screen - 1
  } else {
    u = lerp(where[4], 1, glide((t - HOME) / BACK))
    const arrived = t - HOME - BACK * 0.65
    lit = arrived > 0 ? 0 : -1; screen = arrived > 0 ? 0 : 4; since = arrived > 0 ? arrived : EVERY; before = arrived > 0 ? 4 : 3
  }
  const rest = !hold && t >= HOME + BACK * 0.65
  const draw = on(t, 0.25, 1.5), end = !hold && t >= HOME + 0.3
  const bead = way.at(u)
  const go = (k: number) => setHeld({ k, at: reduced() ? t - 30 : t, u: ((u % 1) + 1) % 1, over: screen })

  const calm = reduced()
  const app = (k: number, at: number, back: boolean) => {
    const s = calm ? 6 : at // nothing on a screen keeps moving for someone who asked for stillness
    if (k === 0) return <AppPage t={rest || (back && s > EVERY - 1) ? 9 : s * 1.3} />
    if (k === 1) return <AppAsk t={s * 1.3} speakAt={1} said={home.answers[0].said} />
    if (k === 2) return <AppTheatre t={s * 1.15} />
    if (k === 3) return <AppKeep t={s * 1.2} />
    return <AppNext t={s * 1.15} />
  }
  const ground = (k: number) => (k === 0 ? '#f5f3ec' : '#14183a')
  const shown = lit >= 0 ? lit : screen

  return (
    <>
      <div className="wd st5-w">
        <h2 className="h2 st5-h">{['Five stops.', 'The same for every book.'].map((l, i) => <span key={l} style={{ opacity: on(t, 0.1 + i * 0.25, 0.5), translate: `0 ${(1 - on(t, 0.1 + i * 0.25, 0.8)) * 1.2}rem` }}>{l} </span>)}</h2>
        <p className="sub st5-sub">
          <span style={{ opacity: on(t, 0.8) * (end ? 1 - on(t, HOME + 0.3, 0.3) : 1) }}>Every few pages, the same short ride.</span>
          {end && <span style={{ opacity: on(t, HOME + 0.55, 0.5) }}>Read again tomorrow. It remembers where you stopped.</span>}
        </p>
      </div>

      <svg className="st5-map" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <path className="st5-field" d={way.d} style={{ opacity: on(t, 0.9, 0.8) }} />
        <path className="st5-ties" d={way.d} style={{ opacity: on(t, 0.9, 0.8) }} />
        <path className="st5-thread" d={way.d} pathLength={1} strokeDasharray={`${draw} 2`} />
        {(u > 0.001 || rest) && <path className="st5-sewn" d={way.d} pathLength={1} strokeDasharray={`${rest ? 1 : Math.min(1, u > 1 ? u - 1 : u)} 2`} />}
        {stops.map((s, k) => {
          const p = way.at(where[k]), a = on(t, 0.5 + where[k] * 1.5, 0.4), act = lit === k
          return (
            <g key={s.name} transform={`translate(${p.x} ${p.y}) scale(${a * (act ? 1.3 : 1) * (wide ? 0.072 : 0.048)})`}>
              {act && <circle r="19" className="st5-ring" />}
              <rect x="-11" y="-10" width="22" height="20" rx="8" fill="#f2b01e" stroke="#8a5a00" strokeWidth="1.800" /><path d="M-8 -6L2 9M-2 -9L8 6M-10 1L-5 8" stroke="#b97a00" strokeWidth="2.400" strokeLinecap="round" />
            </g>
          )
        })}
        <g transform={`translate(${bead.x} ${bead.y}) scale(${on(t, 1.1, 0.4) * (wide ? 1 : 0.62)})`} className="st5-bead">
          <circle r="1.200" fill="#ffd467" stroke="#8a5a00" strokeWidth=".14" />
          <path d="M-1 .45A1.1 1.1 0 0 0 1 .45A1.3 1.3 0 0 1 -1 .45Z" fill="#c98a0b" opacity=".75" />
          <ellipse cx="-.4" cy="-.5" rx=".42" ry=".24" fill="#fff6dc" transform="rotate(-28 -.4 -.5)" />
        </g>
      </svg>

      <div className="st5-stations">
        {stops.map((s, k) => {
          const p = way.at(where[k]), a = on(t, 0.6 + where[k] * 1.5, 0.45), act = lit === k
          return (
            <button key={s.name} type="button" className={`st5-stop ${top[k] ? 'st5-hung' : 'st5-stood'}`} aria-pressed={act} aria-label={`${s.name}. ${s.line}`} onClick={() => go(k)}
              style={{ left: `${p.x}rem`, top: `${p.y}rem`, opacity: a, translate: `0 ${(1 - a) * (top[k] ? -1 : 1)}rem`, transform: big > 1 ? `scale(${big})` : undefined, transformOrigin: `50% ${top[k] ? 1.1 : 5.9}rem` }}>
              <i className="st5-hang" />
              <span className="st5-board"><span lang="hi">{s.hi}</span><b>{s.name}</b></span>
            </button>
          )
        })}
        {wide && stops.map((s, k) => {
          const p = way.at(where[k])
          const o = lit === k ? (hold ? on(t - hold.at, 0.3, 0.4) : rest ? on(t, HOME + BACK * 0.65, 0.5) : on(inSlot, slot === 0 ? 1.2 : 0.45, 0.45)) : 0
          return <p key={s.name} className={`st5-line ${top[k] ? 'st5-under' : 'st5-over'}`} style={{ left: `${p.x}rem`, top: `${p.y + (top[k] ? 7.2 : -7.2) * big}rem`, fontSize: `${1.42 * big}rem`, opacity: o }}>{s.line}</p>
        })}
      </div>

      {!wide && (
        <div className="st5-now" style={{ left: `${px + pw + 0.7}rem`, top: `${py + 1.2}rem`, width: `${W - px - pw - 1.4}rem` }}>
          {stops.map((s, k) => k === shown && (
            <div key={s.name} style={{ opacity: hold ? on(t - hold.at, 0.15, 0.35) : rest ? 1 : lit === k ? on(inSlot, slot === 0 ? 0.9 : 0.45, 0.4) : 0 }}>
              <small>Stop {k + 1} of 5</small>
              <b>{s.name}</b>
              <p>{s.line}</p>
            </div>
          ))}
        </div>
      )}

      <div className="st5-phone" style={{ left: `${px}rem`, top: `${py}rem`, opacity: on(t, 0.35, 0.7), translate: `0 ${(1 - on(t, 0.35, 1)) * 4}rem` }}>
        <Phone w={pw} tall={wide ? 780 : 560} label={`The app at the stop called ${stops[screen].name}. ${stops[screen].line}`}>
          {before >= 0 && since < 0.45 && <Screen key={before} ground={ground(before)}>{app(before, EVERY, true)}</Screen>}
          <Screen key={screen} show={screen === 0 && !hold && t < EVERY ? 1 : on(since, 0, 0.35)} ground={ground(screen)}>{app(screen, since, false)}</Screen>
        </Phone>
      </div>
    </>
  )
}
