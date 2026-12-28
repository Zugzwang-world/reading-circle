// No signal. A hill of patched cloth comes down the line and the coach goes through it, with the hill cut open to show it.
// Inside, the bars go out one by one and the phone carries on: the page, the question, an answer typed. The app says it
// could not check it. Out on the other side the bars come back, and the same answer is checked.
// Afterwards the bars can be pressed: the coach backs into the tunnel, and comes out again.
import { memo, useState } from 'react'
import { useCloth } from '../art/cloth-url'
import { home } from '../data/story'
import { AppFound, AppPage, AppType } from '../parts/app'
import { Phone, Screen, Tap } from '../parts/Phone'
import { useT, useWide } from '../play/Journey'
import { clamp, go, on, reduced, wave } from '../play/time'
import { Coach, COACH_H, COACH_W } from './life-coach'
import { Meera, type Pose } from './life-meera'
import { useRoom } from './question-room'
import { gone } from './tunnel-roll'
import './voice.css'
import './tunnel.css'

/** The second at which each end of the tunnel is over the middle of the coach. */
const IN = 3.6, OUT = 8.4, LONG = gone(OUT) - gone(IN)
const SAID = 'Roll the log over, with his brother still on it.', UNSURE = 'I could not check that just now. You compare it with the line.'
const PILLAR = 2.1
const KEEPS = [['Short books open whole.', 3.9], ['Longer ones too, once opened.', 4.5], ['Your answer is kept.', 7.4], ['Voice and checking wait.', 8]] as const

/** The hill, from its left mouth at x = 0, standing on the rail at y = 0. `bore` is how high the cut is, `top` the summit. */
const Hill = memo(function Hill({ bore, top }: { bore: number; top: number }) {
  const cloths = [useCloth('banarasi', 300), useCloth('leheriya', 300), useCloth('redajrakh', 300), useCloth('violetjamdani', 300)]
  const w = LONG, a = -PILLAR, b = w + PILLAR, s = -bore - 1.5
  const crest = `M${a} ${s}C${a + 1.2} ${-top * 0.8} ${w * 0.12} ${-top * 0.94} ${w * 0.25} ${-top * 0.93}S${w * 0.4} ${-top * 0.82} ${w * 0.52} ${-top * 0.9}S${w * 0.72} ${-top * 1.04} ${w * 0.82} ${-top * 0.95}S${b - 1} ${-top * 0.8} ${b} ${s}`
  const body = `${crest}V0H${w}V${-bore + 2.4}Q${w} ${-bore} ${w - 2.4} ${-bore}H2.4Q0 ${-bore} 0 ${-bore + 2.4}V0H${a}V${s}Z`
  const seams = [w * 0.24, w * 0.52, w * 0.77], cut = (x: number, i: number) => `M${x} ${-bore - 0.2}C${x + (i % 2 ? 2 : -2)} ${-top * 0.72} ${x + (i % 2 ? -1.6 : 1.6)} ${-top * 0.86} ${x + 0.4} ${-top * 1.1}`
  const tree = (x: number, y: number, k: number, dye: string) => <g key={x} transform={`translate(${x} ${y}) scale(${k * 0.72})`}><path d="M0 .6V-1.600" stroke="#2a1a10" strokeWidth=".42" /><path d="M-1.700 -1.200Q-2 -3.600 0 -5.400Q2 -3.600 1.700 -1.200Q0 -.700 -1.700 -1.200Z" fill={dye} /><path d="M0 -1.500V-4.300M0 -2.200L-.9 -3M0 -2.700L.9 -3.500" stroke="#f5f3ec" strokeOpacity=".55" strokeWidth=".12" strokeDasharray=".34 .26" /></g>
  return (
    <>
      <defs>
        {cloths.map((href, i) => <pattern key={i} id={`tu-c${i}`} patternUnits="userSpaceOnUse" width="13" height="18.2" patternTransform={`rotate(${[-7, 5, -3, 8][i]})`}><rect width="13" height="18.2" fill={['#2f6840', '#a8366a', '#a62b35', '#4b2b60'][i]} />{href && <image href={href} width="13" height="18.2" preserveAspectRatio="none" />}</pattern>)}
        <clipPath id="tu-body"><path d={body} /></clipPath>
        <linearGradient id="tu-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141040" stopOpacity=".12" /><stop offset="1" stopColor="#141040" stopOpacity=".62" /></linearGradient>
      </defs>
      {tree(w * 0.13, -top * 0.88, 0.9, '#3f7a4e')}{tree(w * 0.3, -top * 0.9, 1.1, '#1f7f86')}{tree(w * 0.61, -top * 0.95, 0.95, '#3f7a4e')}{tree(w * 0.68, -top * 0.98, 1.2, '#2f6840')}{tree(w * 0.9, -top * 0.88, 0.85, '#1f7f86')}
      <rect x="-.2" y={-bore - 0.2} width={w + 0.4} height={bore + 0.4} fill="#12153a" />
      {/* the far wall of the tunnel: rows of stitches, and a lamp every few yards */}
      {[0.3, 0.52, 0.74].map((k) => <path key={k} d={`M.8 ${-bore * k}H${w - 0.8}`} stroke="#5a62b0" strokeOpacity=".3" strokeWidth=".13" strokeDasharray=".9 .7" />)}
      {[0.12, 0.38, 0.64, 0.9].map((k) => <g key={k} transform={`translate(${w * k} ${-bore})`}><path d="M0 0V1.200" stroke="#6a70a4" strokeWidth=".12" /><circle cy="1.600" r="2.600" fill="#ffd467" opacity=".13" /><circle cy="1.600" r=".42" fill="#ffd467" /></g>)}
      <path d={body} fill="rgb(5 4 22 / .4)" transform="translate(.3 -.5)" />
      <g clipPath="url(#tu-body)">
        <rect x={a} y={-top * 1.1} width={b - a} height={top * 1.2} fill="url(#tu-c0)" />
        {seams.map((x, i) => <g key={x}><path d={`${cut(x, i)}H${b + 1}V${-bore - 0.2}Z`} fill={`url(#tu-c${i + 1})`} /></g>)}
        <rect x={a} y={-top * 1.1} width={b - a} height={top * 1.2} fill="url(#tu-dusk)" />
        {seams.map((x, i) => <path key={x} d={cut(x, i)} fill="none" stroke="#f5f3ec" strokeWidth=".2" strokeDasharray=".8 .55" strokeLinecap="round" />)}
      </g>
      <path d={crest} fill="none" stroke="#f5f3ec" strokeOpacity=".8" strokeWidth=".16" strokeDasharray=".7 .5" transform={`translate(0 .7)`} clipPath="url(#tu-body)" />
      <path d={`M0 0V${-bore + 2.4}Q0 ${-bore} 2.400 ${-bore}H${w - 2.4}Q${w} ${-bore} ${w} ${-bore + 2.4}V0`} fill="none" stroke="#f2b01e" strokeWidth=".42" />
    </>
  )
})
/** The two mouths, built of cloth blocks. They stand in front of the coach. */
const Mouths = memo(function Mouths({ bore }: { bore: number }) {
  const rows = Math.round((bore + 1.6) / 1.9), h = (bore + 1.6) / rows
  return <>{[-PILLAR, LONG].map((x) => <g key={x}>{Array.from({ length: rows }, (_, i) => <g key={i}><rect x={x} y={-(i + 1) * h} width={PILLAR} height={h - 0.12} rx=".22" fill={i === rows - 1 ? '#b8323a' : i % 2 ? '#e6d3a8' : '#d8bd86'} /><rect x={x + 0.26} y={-(i + 1) * h + 0.24} width={PILLAR - 0.52} height={h - 0.6} rx=".12" fill="none" stroke={i === rows - 1 ? '#f5d9b0' : '#8a6a3a'} strokeWidth=".09" strokeDasharray=".34 .24" /></g>)}</g>)}</>
})

/** How strong bar i is at the phone's second q: out from the tallest down, back from the smallest up. */
const strong = (i: number, q: number) => clamp(1 - on(q, 3.25 + (3 - i) * 0.2, 0.28) + on(q, 8.75 + i * 0.18, 0.3))

export default function Tunnel() {
  const t = useT(), wide = useWide(), { W, H } = useRoom(), T = H * 0.88
  const [press, setPress] = useState<{ dark: boolean; at: number } | null>(null)
  const p = press && t >= press.at - 0.001 ? press : null, since = p ? t - p.at : 0
  /** The phone's own seconds: the ride's, until the bars are pressed. */
  const q = !p ? t : p.dark ? Math.min(2.75 + since, 8.6) : 8.6 + since
  const ready = t > 9.4, dark = q > 3.25 && q < 8.7
  const toggle = () => ready && setPress({ dark: !dark, at: reduced() ? t - 30 : t })

  // where everything stands, in rem
  const k = wide ? 0.0405 : 0.0268, cw = COACH_W * k, ch = COACH_H * k, pw = wide ? clamp((T - 6.2) / 1.933, 18.5, 23.5) : 14.2, ph = pw * (wide ? 1.933 : 36.5 / 26)
  const px = wide ? W - 6 - pw : W - pw - 0.5, py = T + 0.4 - ph, cx = wide ? px - 23.2 : 4.7
  // pressed: on a wide page the coach backs into the tunnel; on a phone the tunnel comes back over the coach
  const in_ = p ? (p.dark ? go(t, p.at, 1.8) : 1 - go(t, p.at, 1.8)) : 0, D = 12.9 + LONG * 0.36
  const backed = wide ? in_ * D : 0, left = cx + gone(IN) - gone(t) + (wide ? 0 : in_ * D), at = cx - backed
  const bore = ch + (wide ? 1.7 : 1.2), top = wide ? Math.min(T - 24.6, bore + 7.6) : bore + 6.6, deep = clamp((at + cw * 0.3 - left) / 4) * clamp((left + LONG - at + cw * 0.3) / 4)
  const roll = ((gone(t) - in_ * D) / (23 * k)) * (180 / Math.PI)

  const lamp = <Meera s={1} look={0} smile={clamp(0.3 + on(q, 11.8, 0.6) * 0.7)} open={1} sink={0} reach={0} bob={wave(t, 2.3) * 2} page={12} flip={0} />
  const hill = `translate(${left} ${T + 0.1})`, seen = left < W + 4 && left + LONG > -4
  const bars = { w: wide ? 1.9 : 1.15, gap: wide ? 0.62 : 0.4, h: wide ? [2.6, 4.3, 6, 7.7] : [1.5, 2.5, 3.5, 4.5] }, bx = wide ? px - 13.1 : 1, by = wide ? T - 9.4 : 20.1

  return (
    <>
      <i className="tu-night" style={{ opacity: deep * 0.42 }} />
      <svg className="vo-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">{seen && <g transform={hill}><Hill bore={bore} top={top} /></g>}</svg>
      <figure className="vo-coach" style={{ left: `${at - cw / 2}rem`, top: `${T + 0.12 - ch}rem`, width: `${cw}rem`, height: `${ch}rem` }} role="img" aria-label="Meera, an invented reader, goes through a tunnel and goes on reading.">
        <Coach t={t} cx={220} up={0} pose={{ s: 1, reach: 0 } as Pose} lit={0} buzz={0} count={0} dim={0} gone={0} own={{ id: 'tu', cover: '#a92e36', cloth: 'kantha', roll, who: lamp }} />
      </figure>
      {wide && <p className="vo-inv" style={{ left: `${at - cw / 2 + 138 * k}rem`, top: `${T + 0.12 - ch + 378 * k}rem`, width: `${152 * k}rem`, height: `${36 * k}rem` }}>An invented reader</p>}
      <svg className="vo-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">{seen && <g transform={hill}><Mouths bore={bore} /></g>}</svg>

      <div className="wd tu-w">
        <h2 className="h2 vo-h">{['No signal?', 'The book stays open.'].map((l, i) => <span key={l} style={{ opacity: on(t, 0.15 + i * 0.3), translate: `0 ${(1 - on(t, 0.15 + i * 0.3, 0.9)) * 1.4}rem` }}>{l}</span>)}</h2>
        <p className="sub" style={{ opacity: on(t, 0.8) }}>Type your answer. Check it when you’re back.</p>
      </div>

      <ul className="tu-keeps" style={{ left: wide ? `${px - 19.2}rem` : undefined, opacity: on(t, 3.5, 0.5), rotate: `${1.1 + (1 - on(t, 3.5, 0.8)) * 6}deg`, translate: `0 ${(1 - on(t, 3.5, 0.7)) * -2.5}rem` }}>
        {KEEPS.map(([l, from], i) => <li key={l} style={{ opacity: 0.25 + 0.75 * on(t, from, 0.5) }}><svg viewBox="0 0 20 20" aria-hidden="true"><path d={i < 3 ? 'M3.500 11L8 15.500L16.500 5' : 'M7 4.500V15.500M13 4.500V15.500'} fill="none" stroke={i < 3 ? '#2f7a4c' : '#a92e36'} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={i < 3 ? `${on(t, from + 0.1, 0.5)} 2` : undefined} /></svg>{l}</li>)}
      </ul>

      <button type="button" className="tu-bars" onClick={toggle} aria-pressed={dark} aria-label={dark ? 'No signal. Press to come out of the tunnel' : 'Signal. Press to go back into the tunnel'} data-ready={ready || undefined}
        style={{ left: `${bx}rem`, top: `${by - bars.h[3] - (wide ? 1.1 : 0.7)}rem`, opacity: on(t, 0.9, 0.6) }}>
        <span className="tu-row" style={{ gap: `${bars.gap}rem`, height: `${bars.h[3]}rem` }}>{bars.h.map((h, i) => { const u = strong(i, q); return <i key={h} style={{ width: `${bars.w}rem`, height: `${h}rem`, ['--on' as string]: u, scale: `1 ${0.92 + 0.08 * u + 0.1 * Math.sin(Math.PI * u)}` }} /> })}</span>
        <b>{dark ? 'No signal' : 'Signal'}</b>
        <small style={{ opacity: on(t, 13, 0.5) }}>{dark ? 'Press to come out' : wide ? 'Press to go back in' : 'Press to go in'}</small>
      </button>

      <div className={`tu-phone ${wide ? '' : 'tu-small'}`} style={{ left: `${px}rem`, top: `${py}rem`, opacity: on(t, 0.3, 0.7), translate: `0 ${(1 - on(t, 0.3, 1)) * 4}rem` }}>
        <Phone w={pw} tall={wide ? 780 : 560} label={q > 11.8 ? `The app has checked the answer: ${home.answers[0].verdict}` : q > 7.8 ? `The app says: ${UNSURE}` : 'The page of the book, open in the app'}>
          <Screen ground="#f5f3ec"><AppPage t={Math.min(q, 4.4)} /></Screen>
          <Screen show={on(q, 4.3, 0.35)}><AppType typed={(q - 4.8) / 1.5} said={SAID} /></Screen>
          <Screen show={on(q, 6.95, 0.3)}><AppFound t={0.9 + (q - 6.95) * 2} said={SAID} verdict={UNSURE} next={wide ? undefined : 'Check it again'} loose again /></Screen>
          <Screen show={on(q, 10.75, 0.35)}><AppFound t={1.75 + (q - 10.75) * 1.3} said={SAID} /></Screen>
          <Tap x={12} y={wide ? 41.6 : 25.2} at={(q - 6.45) / 0.7} /><Tap x={wide ? 6 : 8} y={wide ? 46 : 31} at={(q - 10.2) / 0.7} />
          <span className="tu-status" data-page={q < 4.45 || undefined}>{[0, 1, 2, 3].map((i) => <i key={i} style={{ height: `${0.34 + i * 0.2}em`, opacity: 0.28 + 0.72 * strong(i, q) }} />)}</span>
        </Phone>
      </div>
    </>
  )
}
