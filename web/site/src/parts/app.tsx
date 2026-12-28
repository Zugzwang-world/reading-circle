// The app's real screens, drawn small enough to move: the page, the question, the line that proves the answer.
// Each is a function of its own seconds. Copied by eye and size from the app itself, so a judge sees the same thing in both.
import { home } from '../data/story'
import { clamp, glide, on, settle, wave } from '../play/time'
import { useHigh } from './Phone'

const Mic = () => <svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 3.500a2.800 2.800 0 0 0-2.800 2.800v5a2.800 2.800 0 0 0 5.600 0v-5A2.800 2.800 0 0 0 12 3.500ZM6.500 11a5.500 5.500 0 0 0 11 0M12 16.500V20M9.500 20h5" fill="none" stroke="#1a1c2c" strokeWidth="1.900" strokeLinecap="round" strokeLinejoin="round" /></svg>
export const Tassel = () => <svg className="ap-tassel" viewBox="0 0 10 40" preserveAspectRatio="xMidYMin meet"><path d="M5 0V26" stroke="#f2b01e" strokeWidth="2" /><path d="M5 24L1.500 38M5 24L3.500 39M5 24L6.500 39M5 24L8.500 38" stroke="#f2b01e" strokeWidth="1.300" strokeLinecap="round" /><circle cx="5" cy="25" r="2.400" fill="#f2b01e" /></svg>
/** A length of thread in a phone, in screen units of 390 across. `to` is how much of it has been pulled in. */
export const Cord = ({ d, to = 1, w = 3.4 }: { d: string; to?: number; w?: number }) => { const h = useHigh(); return to <= 0 ? null : <svg className="ap-svg" viewBox={`0 0 390 ${h}`}><path className="ap-cord" d={d} pathLength={1} strokeDasharray={`${to} 2`} strokeWidth={w} /></svg> }
export const Knot = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => { const h = useHigh(); return <svg className="ap-svg" viewBox={`0 0 390 ${h}`}><g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-9" y="-8" width="18" height="16" rx="6" fill="#f2b01e" stroke="#b97a00" strokeWidth="1.500" /><path d="M-6 -5L2 7M-1 -7L7 5" stroke="#b97a00" strokeWidth="2" /></g></svg> }

/** The page. The thread comes down beside the lines as they are read, and turns towards the button at the end. */
export function AppPage({ t }: { t: number }) {
  const h = useHigh(), down = glide(t / 4.5) * (h < 640 ? 11.5 : 9.5), run = h - 172, at = 92 + run * (0.32 + 0.5 * glide(t / 4.5))
  return (
    <div className="ap-read">
      <div className="ap-text" style={{ translate: `0 ${-down}em` }}><small>{home.of}</small><h4>{home.section}</h4>{home.page.map((p) => <p key={p}>{p}</p>)}</div>
      <div className="ap-bar"><span>‹&ensp;{home.section}</span><Tassel /></div>
      <Cord d={`M22 92V${92 + run}`} to={0.32 + 0.5 * glide(t / 4.5)} />
      <svg className="ap-svg" viewBox={`0 0 390 ${h}`}><circle cx="22" cy={at} r="9" fill="#f2b01e" stroke="#b97a00" strokeWidth="1.500" /></svg>
    </div>
  )
}
/** The question. It is asked aloud, the reader answers, the string hums and the words appear as they are heard. */
export function AppAsk({ t, said = home.answers[0].said, speakAt = 2.6, question = home.question }: { t: number; said?: string; speakAt?: number; question?: string }) {
  const s = t - speakAt, talk = clamp(s / 0.25) * (1 - clamp((s - said.length * 0.052 - 0.3) / 0.3)), words = said.split(' '), h = useHigh(), short = h < 640, y = h - (short ? 128 : 220)
  const hum = (x: number) => Math.sin(x * 0.075 + t * 26) * Math.sin(Math.PI * x / 390) * 13 * talk * (0.55 + 0.45 * Math.sin(t * 9 + x * 0.01)), pts = Array.from({ length: 53 }, (_, i) => i * 7.5)
  return (
    <div className="ap-ask"><span className="ap-back">‹&ensp;Back to the page</span><Tassel />
      <div className="ap-ghost" style={{ display: short ? 'none' : undefined }}>{[92, 97, 88, 95, 80].map((w, i) => <i key={i} style={{ width: `${w}%`, opacity: 0.55 - i * 0.1 }} />)}</div>
      <div className="ap-q" style={{ top: short ? '6em' : undefined, opacity: on(t, 0.1, 0.6), translate: `0 ${(1 - on(t, 0.1, 0.8)) * 1.6}em` }}><b>{question}</b><span><svg viewBox="0 0 24 24" width="1.400em" height="1.400em"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11" fill="none" stroke="#f5f3ec" strokeWidth="1.800" strokeLinejoin="round" strokeLinecap="round" /></svg>Hear it <em>AI voice</em></span></div>
      <p className="ap-said" style={{ top: short ? '13.200em' : '18.500em' }}>{words.map((w, i) => <span key={i} style={{ opacity: on(s, 0.25 + words.slice(0, i).join(' ').length * 0.052, 0.18) }}>{w} </span>)}</p>
      <svg className="ap-svg" viewBox={`0 0 390 ${h}`}><path className="ap-cord" d={'M' + pts.map((x) => `${x} ${(y + 26 * Math.sin((Math.PI * x) / 390) * (1 - talk * 0.6) - 26 + hum(x)).toFixed(1)}`).join('L')} /></svg>
      <div className="ap-bead" style={{ top: `${y / 16 + (1 - talk) * 0}em`, scale: String(1 + talk * 0.07 * (1 + wave(t, 0.32))) }}><svg viewBox="0 0 92 92" width="100%" height="100%"><circle cx="46" cy="46" r="45" fill="#f2b01e" /><path d="M8 62A42 42 0 0 0 84 62A45 45 0 0 1 8 62Z" fill="#c98a0b" opacity=".55" /><ellipse cx="32" cy="22" rx="13" ry="7" fill="#fff3cf" opacity=".85" transform="rotate(-28 32 22)" /></svg><span style={{ position: 'absolute', inset: '1.700em' }}><Mic /></span></div>
      <p className="ap-hint" style={{ top: `${(y + 74) / 17}em` }}>{talk > 0.4 ? 'Listening' : 'Tap and speak'}</p>
    </div>
  )
}
/** The question answered by typing, as the app asks for it when there is no connection. `typed` is how much is written. */
export function AppType({ typed, said, question = home.question }: { typed: number; said: string; question?: string }) {
  const h = useHigh(), short = h < 640, n = Math.round(said.length * clamp(typed)), full = typed >= 1
  return (
    <div className="ap-ask"><span className="ap-back">‹&ensp;Back to the page</span><Tassel />
      {!short && <div className="ap-ghost">{[92, 97, 88, 95, 80].map((w, i) => <i key={i} style={{ width: `${w}%`, opacity: 0.55 - i * 0.1 }} />)}</div>}
      <div className="ap-q" style={{ top: short ? '6em' : '12em' }}><b>{question}</b></div>
      <div className="ap-type" style={{ top: short ? '14.600em' : '30.400em' }}>
        <small>Your answer</small>
        <p data-on={n > 0 || undefined}>{n ? <>{said.slice(0, n)}{!full && <i />}</> : <span>Say it in your own words</span>}</p>
        <b style={{ opacity: n > 3 ? 1 : 0.5 }}>Check it with the book</b>
        <em>No connection just now, so nothing you say aloud can be written down. You can type.</em>
      </div>
    </div>
  )
}
/** The thread leaves the answer, finds the line in the page, and loops it. Then the app says what it can stand behind. */
export function AppFound({ t, said = home.answers[0].said, verdict = home.answers[0].verdict, next = 'Take the story somewhere', loose = false, again = false }: { t: number; said?: string; verdict?: string; next?: string; /** not quite or not sure: the loop wavers and no knot is tied */ loose?: boolean; /** there was no connection: the app offers to check once more */ again?: boolean }) {
  const out = on(t, 1.35, 0.7), rows = [96, 99, 93, 60, 0, 98, 95, 100, 94, 72, 0, 55, 0, 97, 99, 92, 98, 64, 0, 96, 90, 70], drawn = glide((t - 1.6) / 1.1)
  const high = useHigh(), short = high < 640, low = short ? 366 : 520
  // the book's line has a box of its own height, and the loop goes round that box: both are laid out from the phone's height
  const boxY = short ? 88 : 150, boxH = short ? 120 : 124, top = boxY - 14, b = boxY + boxH + 12, mid = (top + b) / 2
  const loop = loose
    ? `M34 ${top}C110 ${top - 14} 170 ${top + 9} 246 ${top - 5}S374 ${top - 9} 381 ${top + 24}C390 ${top + 52} 366 ${mid} 379 ${b - 22}C386 ${b + 11} 322 ${b + 3} 262 ${b - 4}S132 ${b + 12} 66 ${b + 1}C16 ${b - 4} 26 ${mid + 22} 14 ${mid}C5 ${top + 34} 20 ${top + 16} 56 ${top + 9}`
    : `M34 ${top + 2}q166 -6 328 0q14 2 14 18V${b - 18}q0 18 -18 18h-314q-18 0 -18 -16V${top + 20}q0 -20 34 -18`
  return (
    <div className="ap-ask ap-found"><span className="ap-back">‹&ensp;Back to the page</span><Tassel />
      <div className="ap-ghost" style={{ opacity: 1 - out, top: '5.200em' }}>{rows.slice(short ? 10 : 0).map((w, i) => w ? <i key={i} style={{ width: `${w}%`, ...(i === (short ? 5 : 15) || i === (short ? 6 : 16) ? { background: `color-mix(in srgb, #ffd467 ${on(t, 0.9, 0.3) * 100}%, #6a70a4)`, opacity: 0.55 + 0.45 * on(t, 0.9, 0.3), scale: `1 ${1 + on(t, 0.9, 0.3)}` } : {}) }} /> : <b key={i} style={{ height: '.300em' }} />)}</div>
      {!short && <p className="ap-ctx" style={{ top: '4.100em', opacity: out }}>{home.before}</p>}
      <div className="ap-line" style={{ top: `${boxY / 16}em`, height: `${boxH / 16}em`, opacity: out, scale: String(0.94 + 0.06 * out) }}><span>{home.line}</span></div>
      {!short && <p className="ap-ctx" style={{ top: '18.500em', opacity: out }}>{home.after}</p>}
      <small style={{ top: short ? '15em' : '23.600em' }}>{home.question}</small>
      <p className="ap-said" style={{ top: short ? '12.600em' : '18.900em' }}>{said}</p>
      <Cord d={`M390 ${low}H40Q14 ${low} 14 ${low - 26}V${top + 22 + 160 * (1 - out)}Q14 ${top + 160 * (1 - out)} 34 ${top + 160 * (1 - out)}`} to={glide(t / 1.05)} />
      <Cord d={loop} to={drawn} />
      {!loose && drawn > 0.95 && <Knot x={40} y={top} s={settle((t - 2.65) / 0.35)} />}{t > 0.3 && <Knot x={236} y={low} />}
      <p className="ap-verdict" style={{ top: short ? '14.700em' : '20.600em', opacity: on(t, 2.9, 0.5), translate: `0 ${(1 - on(t, 2.9, 0.6)) * 0.7}em` }}>{verdict}</p>
      <span className="ap-btn" style={{ top: short ? '29.600em' : '40.500em', opacity: on(t, 3.4, 0.5) }}>{next}&ensp;→</span>
      {again && !short && <span className="ap-again" style={{ opacity: on(t, 3.4, 0.5) }}>Check it again</span>}
    </div>
  )
}
