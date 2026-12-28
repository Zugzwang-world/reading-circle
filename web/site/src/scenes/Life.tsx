// Why a book stays unfinished, seen through one window at night: Meera reads, the slips pile up, the days tear off,
// the thread goes slack. Then her phone asks her to pick the thread up.
import { Cord, Knot, Tassel } from '../parts/app'
import { Phone, Screen } from '../parts/Phone'
import { useT, useWide } from '../play/Journey'
import { clamp, go, lerp, on, wave } from '../play/time'
import { Coach, COACH_H, COACH_W, EVERY, LEAVES, SILL, TEAR } from './life-coach'
import './life.css'

const SLIPS = [
  { who: 'Mummy', what: 'Call me when free', at: 2.75, paper: '#fdf3c4', ink: '#9c2530' },
  { who: 'Office', what: '2 files to check', at: 3.45, paper: '#f5f3ec', ink: '#2b347c' },
  { who: 'Cricket', what: '14 needed off 6', at: 4.1, paper: '#e2efdc', ink: '#2f6340' },
  { who: 'Your parcel', what: 'is outside', at: 4.65, paper: '#f6e4cd', ink: '#7a4a22' },
  { who: 'Electricity', what: 'bill due', at: 5.15, paper: '#f5f3ec', ink: '#8a5a06' },
  { who: 'Family group', what: '38 new', at: 5.6, paper: '#f9dfe8', ink: '#a1285c' },
]
/** Where each slip is pinned: centre in the picture's units, and its lean. */
const WIDE_AT = [[60, 52, -6], [354, 42, 4], [24, 101, 5], [410, 171, -4], [52, 150, -4], [380, 215, 6]]
const TALL_AT: Record<number, number[]> = { 0: [104, -12, -5], 1: [304, 0, 4], 2: [98, 50, 4], 5: [312, 58, -4] }
const ARRIVE = SLIPS.map((s) => s.at)

/** Where the tight thread runs: from the foot of the book, straight out past the phone to the edge. */
const pull = (s: 1 | -1) => ({ far: s < 0 ? 860 : 330, end: s < 0 ? 424 : 362 })
/** The thread: tight from the book to the edge, then loose on the ground. `slack` 0 to 1. */
function Thread({ cx, s, up, sink, slack, twang }: { cx: number; s: 1 | -1; up: number; sink: number; slack: number; twang: number }) {
  const y0 = 304 + sink * 17, { far, end } = pull(s)
  const loose = s < 0
    ? [[0, y0], [14, 372], [52, 424], [118, 416], [190, 408], [236, 366], [204, 370], [170, 376], [190, 430], [300, 418], [430, 402], [600, 434], [far, 418]]
    : [[0, y0], [10, 366], [32, 420], [66, 416], [100, 410], [132, 372], [112, 372], [94, 374], [102, 424], [150, 418], [190, 408], [240, 432], [far, 418]]
  const p = loose.map(([d, y], i) => [cx + s * lerp((far * i) / 12, d, slack), lerp(lerp(y0, end, i / 12), y, slack) + twang * Math.sin((Math.PI * i) / 12)])
  const f = (k: number) => `${p[k][0].toFixed(1)} ${p[k][1].toFixed(1)}`
  // and on past the edge of the screen, so its end never shows while the scene slides away
  const on1 = `L${(p[12][0] + s * 420).toFixed(1)} ${(p[12][1] + (p[12][1] - p[11][1]) * 2).toFixed(1)}`
  const d = `M${f(0)}C${f(1)} ${f(2)} ${f(3)}C${f(4)} ${f(5)} ${f(6)}C${f(7)} ${f(8)} ${f(9)}C${f(10)} ${f(11)} ${f(12)}${on1}`
  return (
    <svg className="life-svg life-thread" viewBox={`0 ${-up} ${COACH_W} ${COACH_H + up}`} aria-hidden="true">
      <path d={d} fill="none" stroke="rgb(50 20 0 / .35)" strokeWidth="5" strokeLinecap="round" transform="translate(1 3)" />
      <path d={d} fill="none" stroke="#f2b01e" strokeWidth="4.600" strokeLinecap="round" />
      <g transform={`translate(${p[0][0]} ${p[0][1]})`}><rect x="-8" y="-7" width="16" height="14" rx="5" fill="#f2b01e" stroke="#b97a00" strokeWidth="1.600" /><path d="M-5 -4L2 6M-1 -6L6 4" stroke="#b97a00" strokeWidth="1.800" /></g>
    </svg>
  )
}

export default function Life() {
  const t = useT(), wide = useWide()
  const s: 1 | -1 = wide ? -1 : 1, cx = wide ? 220 : 162, k = wide ? 0.1 : 23.2 / COACH_W // rem for one unit of the picture
  const up = wide ? 0 : 84 // a phone-shaped page has room above her head, for the slips
  // what she does
  const look = go(t, 3.05, 0.9) * (1 - go(t, 11.7, 0.9)), smile = 1 - on(t, 3.1, 0.6) + on(t, 12, 0.6)
  const shut = go(t, 4.1, 1.1) * (1 - go(t, 11.9, 1)), sink = go(t, 3.9, 1.2) * (1 - go(t, 11.8, 1)), reach = go(t, 3.4, 0.9) * (1 - go(t, 11.6, 0.8))
  const bob = wave(t, 2.2) * 2.4 * (1 - clamp((t - 2.6) / 0.6)) + (1 - look) * 1.5
  const page = t > 3 ? 12 : 1 + Math.floor(clamp(t / 2.3) * 11.001)
  const turning = [0.45, 1.4].find((a) => t > a && t < a + 0.65), flip = turning === undefined ? 0 : (t - turning) / 0.65
  // what happens to her
  const lit = on(t, 2.45, 0.2) * (1 - on(t, 10.5, 0.3)), count = ARRIVE.filter((a) => t >= a).length
  const since = Math.min(...ARRIVE.map((a) => (t >= a ? t - a : 9))), buzz = since < 0.34 ? Math.sin(since * 70) * 2.6 * (1 - since / 0.34) : 0
  const days = (t - TEAR) / (EVERY * LEAVES), dim = (days > 0 && days < 1 ? 0.5 - 0.5 * Math.cos(days * Math.PI * 6) : 0) * 0.56 + on(t, TEAR + EVERY * LEAVES, 0.8) * 0.2 * (1 - on(t, 10.9, 1.2))
  const slack = go(t, 4.5, 1.5) * (1 - go(t, 11.35, 0.75)), twang = t > 12.05 && t < 13 ? Math.sin((t - 12.05) * 34) * 7 * (13 - t) ** 2 : 0
  // her phone, grown large
  const big = go(t, 10.45, 0.9), pw = wide ? 14.5 : 9.8, ph = (pw / 26) * 36.5, W = COACH_W * k, H = (COACH_H + up) * k
  const from = [(cx + s * 122) * k, (SILL - 30 + up) * k], home = wide ? [-4.9 - pw / 2, H - ph / 2] : [W + 0.35 - pw / 2, H + 0.1 - ph / 2]
  // the same thread crosses the phone's screen: the height at which it meets each side, in the screen's own units
  const em = pw / 26, unit = (24.5 * em) / 390, left = home[0] - pw / 2 + 0.75 * em, top = home[1] - ph / 2 + 0.75 * em, { far, end } = pull(s)
  const meets = (x: number) => ((lerp(304, end, clamp((s * (x / k - cx)) / far)) + up) * k - top) / unit
  const yl = meets(left), yr = meets(left + 24.5 * em), kx = s < 0 ? 142 : 250, ky = lerp(yl, yr, kx / 390)
  const shown = wide ? SLIPS.map((_, i) => i) : [0, 1, 2, 5]
  const p = t - 10.45
  return (
    <>
      <div className="wd life-w">
        <h2 className="h2 life-h"><span style={{ opacity: on(t, 0.2), translate: `0 ${(1 - on(t, 0.2, 0.9)) * 1.4}rem` }}>You start a book.</span> <span style={{ opacity: on(t, 2.5), translate: `0 ${(1 - on(t, 2.5, 0.9)) * 1.4}rem` }}>Then life happens.</span></h2>
        <p className="sub life-still" style={{ opacity: on(t, 9, 0.6), translate: `0 ${(1 - on(t, 9, 0.8)) * 1}rem` }}>Three weeks later, still page 12.</p>
      </div>
      <div className="pic life-p" style={{ width: `${W}rem`, height: `${H}rem` }} role="img" aria-label="Meera, an invented reader, at a lit window of a book coach. She reads to page 12, messages and reminders pile up round her, three weeks of calendar leaves fly off, the book shuts. Then her phone asks her to pull the thread straight.">
        <Coach t={t} cx={cx} up={up} lit={lit} buzz={buzz} count={count} dim={dim} gone={big > 0.01 ? on(t, 10.45, 0.2) : 0}
          pose={{ s, look, smile, open: 1 - shut, sink, reach, bob, page, flip }} />
        <Thread cx={cx} s={s} up={up} sink={sink} slack={slack} twang={twang} />
        {shown.map((i) => {
          const slip = SLIPS[i], [x, y, lean] = wide ? WIDE_AT[i] : TALL_AT[i], u = on(t, slip.at, 0.8)
          if (t < slip.at) return null
          const left = lerp(from[0], x * k, u), top = lerp(from[1], (y + up) * k, u) - Math.sin(Math.PI * u) * (wide ? [4, 13, 4, -2, 4, -3][i] : 2.4) // high over her head, or low past the book
          return (
            <div key={i} className="life-slip" style={{ left: `${left}rem`, top: `${top}rem`, rotate: `${lean + (1 - u) * 34 * (i % 2 ? 1 : -1)}deg`, scale: String(0.18 + 0.82 * u), opacity: clamp(u * 3) }}>
              {i % 2 === 0 && <i className="life-under" style={{ background: SLIPS[(i + 3) % 6].paper }} />}
              <div className="life-paper" style={{ background: slip.paper }}><b style={{ color: slip.ink }}>{slip.who}</b><span>{slip.what}</span></div>
              <i className="life-pin" />
            </div>
          )
        })}
        <p className="life-tag" style={{ left: `${(wide ? 236 : 46) * k}rem`, top: `${(347 + up) * k}rem`, opacity: on(t, 9.3, 0.6) }}>Meera is invented.</p>
        {t > 10.45 && (
          <div className="life-phone" style={{ left: `${lerp(from[0], home[0], big) - pw / 2}rem`, top: `${lerp(from[1], home[1], big) - ph / 2 - Math.sin(Math.PI * big) * 3}rem`, width: `${pw}rem`, scale: String(lerp(0.17, 1, big)), opacity: on(t, 10.45, 0.2) }}>
            <Phone w={pw} tall={560} label="Reading Circle: You were here a while ago. Your thread went slack in The Home-Coming. Pull it straight. So far. A button: Pick up the thread.">
              <Screen>
                <Tassel />
                <p className="life-app" style={{ opacity: on(p, 0.45, 0.4) }}><svg viewBox="0 0 34 26" aria-hidden="true"><path d="M2 20C9 20 9 6 17 6s8 14 0 14S9 20 17 20s8-2 15-2" fill="none" stroke="#f2b01e" strokeWidth="3.200" strokeLinecap="round" /></svg>Reading Circle</p>
                <p className="life-note" style={{ opacity: on(p, 0.7, 0.5), translate: `0 ${(1 - on(p, 0.7, 0.6)) * 0.6}em` }}>You were here a while ago</p>
                <p className="life-hint" style={{ opacity: on(p, 0.95, 0.5) }}>Your thread went slack in The Home-Coming. Pull it straight.</p>
                <Cord d={s < 0 ? `M390 ${yr}L0 ${yl}` : `M0 ${yl}L390 ${yr}`} to={on(t, 11.98, 0.35)} w={s < 0 ? 12 : 11} />
                {t > 12.2 && <Knot x={kx} y={ky} s={2.6 * on(t, 12.2, 0.35)} />}
                <p className="life-sofar" style={{ opacity: on(t, 12.25, 0.4) }}>So far</p>
                <span className="ap-btn life-btn" style={{ opacity: on(t, 12.35, 0.4), translate: `0 ${(1 - on(t, 12.35, 0.5)) * 1}em` }}>Pick up the thread</span>
              </Screen>
                          </Phone>
          </div>
        )}
      </div>
    </>
  )
}
