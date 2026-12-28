// Steps one to five: the page, the question, the check, the voice, the answer.
// Each picture is a box of W by H rem (wide, or tall for a phone) and a function of its own seconds.
import { Phone, Screen, Tap } from '../parts/Phone'
import { AppAsk } from '../parts/app'
import { home } from '../data/story'
import { ANSWER, MODELS } from '../data/models'
import { useT } from '../play/Journey'
import { clamp, glide, go, lerp, on, rand, wave } from '../play/time'
import { House } from '../scenes/models-cloth'
import { Meera } from '../scenes/life-meera'
import { At, Draw, Signal, Stitched, Tick, typed } from './sarvam-bits'
import '../scenes/life.css'

const WORD = 'roll the log and Makhan over together'
const Marked = ({ k, part = WORD, line = home.line }: { k: number; part?: string; line?: string }) => {
  const [a, b] = line.split(part)
  return <>{a}<mark style={{ backgroundSize: `${k * 100}% 100%` }}>{part}</mark>{b}</>
}

// ---------------- 1. a page, cut into numbered lines ----------------
const L16 = 'His fertile brain, however, rapidly seized upon a new manoeuvre which would discomfit his brother and afford his followers an added amusement.'
export function Page({ wide }: { wide: boolean }) {
  const t = useT()
  const lines: [number, string][] = wide
    ? [[15, 'But his courage failed him at the crisis.'], [16, L16], [17, home.line], [18, home.after]]
    : [[16, home.before], [17, home.line], [18, home.after]]
  const drop = on(t, 0.15, 0.8), apart = go(t, 2, 1), lift = go(t, 3.5, 0.9)
  return (
    <div className="sv-page" style={{ opacity: drop, translate: `0 ${(1 - drop) * -2}rem` }}>
      <p className="sv-page-h" style={{ marginBottom: `${apart * 0.5}rem` }}><b>The Home-Coming</b>Rabindranath Tagore</p>
      {lines.map(([n, text], i) => {
        const hot = n === 17, num = on(t, 2.5 + i * 0.22, 0.4), cut = go(t, 0.9 + i * 0.2, 0.6)
        return (
          <div key={n} className={`sv-strip ${hot ? 'sv-hot' : ''}`} style={{ marginTop: `${apart * (wide ? 0.85 : 0.45)}rem`, translate: `${hot ? lift * (wide ? 0.9 : 0.4) : (i % 2 ? -1 : 1) * apart * 0.25}rem 0`, ['--hot' as string]: hot ? lift : 0 }}>
            {/* the needle cuts along the top of each line before the lines come apart */}
            <i className="sv-cut" style={{ width: `${cut * 100}%`, opacity: 1 - go(t, 2.2, 0.6) }} />
            <b className="sv-num" style={{ opacity: num, scale: String(1 + (1 - num) * 0.8) }}>{n}</b>
            <span>{text}</span>
            {hot && <em className="sv-id" data-from="id" style={{ opacity: on(t, 4, 0.4), translate: `${(1 - on(t, 4, 0.5)) * -1}rem 0` }}>p4.l4</em>}
          </div>
        )
      })}
    </div>
  )
}

// ---------------- 2. 105B writes one question ----------------
export function Writes({ wide }: { wide: boolean }) {
  const t = useT()
  const g = wide
    ? { w: 36, h: 30, pg: { x: 0, y: 3, w: 10.5, h: 24.5 }, house: { x: 17, y: 20.5, w: 14, h: 8.5 }, card: { x: 13.5, y: 0.5, w: 22.5 } }
    : { w: 22, h: 13, pg: { x: 0, y: 0.6, w: 5, h: 11.8 }, house: { x: 8.5, y: 8.3, w: 9, h: 4.6 }, card: { x: 6.2, y: 0.4, w: 15.8 } }
  const n = 26, row = (g.pg.h - (wide ? 3.4 : 0.9)) / n
  const lit = on(t, 1.9, 0.5), writes = clamp((t - 2.3) / 2), has = on(t, 2.2, 0.5)
  const hx = g.house.x + g.house.w / 2, hy = g.house.y + g.house.h / 2
  return (
    <>
      <At x={g.pg.x} y={g.pg.y} w={g.pg.w} h={g.pg.h} className="sv-paper sv-mini" style={{ opacity: on(t, 0.1, 0.5) }}>
        {wide && <b>26 numbered lines</b>}
        {Array.from({ length: n }, (_, i) => <i key={i} className={i === 16 ? 'sv-gold' : ''} style={{ top: `${(wide ? 2.7 : 0.5) + i * row}rem`, width: `${(0.45 + 0.5 * rand(i + 2)) * (g.pg.w - 1.4)}rem`, height: `${row * 0.42}rem` }} />)}
      </At>
      {/* the lines go into the house */}
      {Array.from({ length: 9 }, (_, i) => {
        const u = glide((t - 0.6 - i * 0.12) / 0.9)
        if (u <= 0 || u >= 1) return null
        const x0 = g.pg.x + g.pg.w - 1, y0 = g.pg.y + 3 + i * (g.pg.h - 5) / 9
        return <At key={i} className="sv-slip" x={lerp(x0, hx - 1.6, u)} y={lerp(y0, hy, u) - Math.sin(Math.PI * u) * (wide ? 4 : 1.6)} w={wide ? 4 : 2.4} h={wide ? 0.85 : 0.5} style={{ rotate: `${(rand(i) - 0.5) * 50 * Math.sin(Math.PI * u)}deg`, opacity: u > 0.85 ? (1 - u) / 0.15 : 1 }} />
      })}
      <div style={{ opacity: on(t, 0.3, 0.5) }}>
        <House x={g.house.x} y={g.house.y} w={g.house.w} h={g.house.h} wall={MODELS['105b'].wall} roof={MODELS['105b'].roof} name="Sarvam 105B" job="writes it" lit={lit} />
      </div>
      {/* and a question comes out */}
      <At x={g.card.x} y={g.card.y} w={g.card.w} className="sv-paper sv-qcard" from="q" style={{ opacity: has, translate: `0 ${(1 - go(t, 2.2, 0.8)) * (wide ? 6 : 2)}rem` }}>
        <p className="sv-q">{typed(home.question, writes)}</p>
        <p className="sv-a" style={{ opacity: on(t, 4.9, 0.5) }}><small>Its answer</small>Roll the log with Makhan still on it.</p>
        <p className="sv-a sv-proof" style={{ opacity: on(t, 5.6, 0.5) }}><small>Proved by line</small><b>17</b></p>
      </At>
    </>
  )
}

// ---------------- 3. Prism checks that the page answers it ----------------
export function Checks({ wide }: { wide: boolean }) {
  const t = useT()
  const g = wide ? { w: 36, h: 30, cw: 22.5, ly: 16.7, post: 31, top: 8, foot: 29, arm: 6.6 } : { w: 22, h: 13, cw: 15.6, ly: 7.2, post: 19.8, top: 2.6, foot: 13, arm: 2.8 }
  const clear = glide((t - 4.3) / 0.6), found = go(t, 3.4, 0.8), sew = go(t, 2, 1.6)
  const stamp = on(t, 4.9, 0.4)
  // the thread leaves the answer's foot, comes down to the line and goes round it
  const e = wide ? 1 : 0.55, tx = 3 * e, ty = wide ? 12.2 : 4.2, bx = -0.6 * e, bw = g.cw + 0.6 * e, by = g.ly - 0.6 * e, bh = g.ly + (wide ? 9.6 : 5.9)
  const tie = `M${tx} ${ty}C${tx} ${ty + 3 * e} ${tx + 4 * e} ${by - 3 * e} ${tx + 4 * e} ${by}H${bw - e}q${1.6 * e} 0 ${1.6 * e} ${1.6 * e}V${bh - 1.6 * e}q0 ${1.6 * e} ${-1.6 * e} ${1.6 * e}H${bx + e}q${-1.4 * e} 0 ${-1.4 * e} ${-1.6 * e}V${by + 1.4 * e}q0 ${-1.4 * e} ${1.4 * e} ${-1.4 * e}H${tx + 4 * e}`
  return (
    <>
      <Draw w={g.w} h={g.h}>
        <g style={{ translate: `0 ${(1 - go(t, 0.2, 1)) * 5}px` }} opacity={on(t, 0.2, 0.5)}><Signal x={g.post} top={g.top} foot={g.foot} arm={g.arm} clear={clear} /></g>
      </Draw>
      <At x={g.post - 0.9} y={g.top} w={1.8} h={1.8} from={wide ? 'proved' : undefined} />
      <At x={0} y={wide ? 1 : 0} w={g.cw} className="sv-paper sv-card" style={{ opacity: on(t, 0.4, 0.5), translate: `${(1 - go(t, 0.4, 1)) * -5}rem 0` }}>
        {wide && <p className="sv-q">{home.question}</p>}
        <p className="sv-a"><small>Answer</small><span><mark style={{ backgroundSize: `${found * 100}% 100%` }}>Roll the log with Makhan</mark> still on it.</span></p>
      </At>
      <At x={0} y={g.ly} w={g.cw} className="sv-paper sv-line" style={{ opacity: on(t, 1, 0.5), translate: `${(1 - go(t, 1, 1)) * -5}rem 0` }}>
        <small>Line 17 of the page</small>
        <p><Marked k={found} part="roll the log and Makhan" /></p>
      </At>
      {/* a thread from the answer, round the line that proves it */}
      <Draw w={g.w} h={g.h} className="sv-over">
        <path d={tie} pathLength={1} strokeDasharray={`${sew} 2`} fill="none" stroke="#f2b01e" strokeWidth={wide ? 0.24 : 0.15} strokeLinecap="round" />
        {sew > 0 && <circle cx={tx} cy={ty} r={wide ? 0.4 : 0.26} fill="#f2b01e" />}
      </Draw>
      <At x={g.post} y={wide ? g.top + 3.4 : g.top + 2.6} className="sv-plate" style={{ opacity: on(t, 0.9, 0.5) }}><b>{wide ? 'Sarvam Prism' : 'Prism'}</b></At>
      <At x={wide ? 24 : 13.2} y={wide ? 23.4 : 13} className="sv-stamp sv-yes" from={wide ? undefined : 'proved'} style={{ opacity: stamp, scale: String(1.5 - stamp * 0.5), rotate: '-5deg' }}><Tick s={wide ? 2 : 1.3} /><span>The page<br />answers it</span></At>
    </>
  )
}

// ---------------- 4. Bulbul says it aloud ----------------
export function Speaks({ wide }: { wide: boolean }) {
  const t = useT()
  const talk = clamp((t - 2) / 0.3) * (1 - clamp((t - 6) / 0.4)), heard = go(t, 2.1, 1.3)
  const g = wide
    ? { w: 36, h: 30, ph: { x: 20.6, y: 0.4, w: 15.2 }, me: { x: -0.9, y: 4.6, w: 17.6 }, wave: { x0: 19.8, x1: 14.8, y: 11.6, h: 5.6 } }
    : { w: 22, h: 13, ph: { x: 14.6, y: 0, w: 7.2 }, me: { x: -0.4, y: 1.2, w: 9.6 }, wave: { x0: 13.8, x1: 8.8, y: 5.4, h: 3 } }
  const bob = wave(t, 3.2) * 1.5
  return (
    <>
      <At x={g.ph.x} y={g.ph.y} from="audio" style={{ opacity: on(t, 0.1, 0.5), translate: `0 ${(1 - go(t, 0.1, 1)) * 3}rem` }}>
        <Phone w={g.ph.w} tall={wide ? 780 : 640} label="The app asks the question aloud">
          <Screen><AppAsk t={t} speakAt={99} question={home.question} /><Tap x={4.6} y={wide ? 21.6 : 17.4} at={(t - 1.2) / 0.8} /></Screen>
        </Phone>
      </At>
      <At x={g.me.x} y={g.me.y} style={{ opacity: on(t, 0.3, 0.6) }}>
        <svg viewBox="-102 -76 204 268" style={{ width: `${g.me.w}rem`, height: `${g.me.w * 268 / 204}rem`, display: 'block', overflow: 'visible' }} role="img" aria-label="Meera, an invented reader, listens">
          <Meera s={1} look={0.25 + 0.6 * go(t, 2, 1)} smile={0.3 + 0.7 * go(t, 3, 1.5)} open={1} sink={0} reach={0} bob={bob} page={1} flip={0} />
        </svg>
      </At>
      <At x={g.me.x + (wide ? 1.6 : 0.6)} y={g.me.y + g.me.w * 1.2} w={g.me.w - (wide ? 3.2 : 1.2)} h={wide ? 1.2 : 0.7} className="sv-sill" />
      {wide && <At x={g.me.x + 5.6} y={g.me.y + g.me.w * 1.2 + 1.8} className="sv-note">Meera is invented.</At>}
      <Draw w={g.w} h={g.h}>
        <Stitched t={t} live={talk} x0={g.wave.x0} x1={g.wave.x1} y={g.wave.y} h={g.wave.h} n={wide ? 15 : 11} p={heard} />
      </Draw>
      <At x={g.wave.x1 - (wide ? 0.2 : 0)} y={g.wave.y - g.wave.h / 2 - (wide ? 2.6 : 1.8)} className="sv-chip" style={{ opacity: on(t, 2.3, 0.4) }}>AI voice</At>
    </>
  )
}

// ---------------- 5. You answer in your own language ----------------
export function Answers({ wide }: { wide: boolean }) {
  const t = useT()
  const g = wide
    ? { w: 36, h: 30, me: { x: -0.6, y: 5.4, w: 16 }, house: { x: 21.4, y: 18.4, w: 13.4, h: 8.6 }, mouth: { x: 8.8, y: 13.8 }, words: { x: 13.6, y: 0.6, w: 22.4 } }
    : { w: 22, h: 13, me: { x: -0.4, y: 1.4, w: 8.4 }, house: { x: 12.4, y: 8, w: 9, h: 4.8 }, mouth: { x: 5, y: 5.7 }, words: { x: 7.6, y: 0.2, w: 14.4 } }
  const talk = clamp((t - 2.2) / 0.25) * (1 - clamp((t - 5.4) / 0.3))
  const hx = g.house.x + g.house.w / 2, hy = g.house.y + 1
  const mx = g.mouth.x + (wide ? 1.8 : 0.8), my = g.mouth.y
  const path = `M${mx} ${my}C${mx + (wide ? 8 : 4)} ${my} ${hx - (wide ? 8 : 5)} ${hy + (wide ? 4 : 1.8)} ${g.house.x} ${hy + (wide ? 4 : 1.8)}`
  const string = go(t, 1, 1)
  // The string hums while Meera speaks: a small wave laid along the curve.
  const hum = Array.from({ length: 41 }, (_, i) => {
    const u = i / 40, v = 1 - u, a: [number, number] = [mx, my], b: [number, number] = [mx + (wide ? 8 : 4), my], c: [number, number] = [hx - (wide ? 8 : 5), hy + (wide ? 4 : 1.8)], d: [number, number] = [g.house.x, hy + (wide ? 4 : 1.8)]
    const at = [0, 1].map((k) => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k])
    return `${at[0].toFixed(2)} ${(at[1] + Math.sin(u * 38 - t * 22) * Math.sin(Math.PI * u) * (wide ? 0.9 : 0.45) * talk).toFixed(2)}`
  }).join('L')
  const part = (at: number) => on(t, at, 0.35)
  return (
    <>
      <At x={g.me.x} y={g.me.y} style={{ opacity: on(t, 0.1, 0.6) }}>
        <svg viewBox="-102 -76 204 268" style={{ width: `${g.me.w}rem`, height: `${g.me.w * 268 / 204}rem`, display: 'block', overflow: 'visible' }} role="img" aria-label="Meera, an invented reader, speaks">
          <Meera s={1} look={0.85} smile={0.25 + talk * 0.6 * Math.abs(Math.sin(t * 8))} open={1} sink={0} reach={0} bob={wave(t, 2.4) * 1.5} page={1} flip={0} />
        </svg>
      </At>
      <At x={g.me.x + (wide ? 1.3 : 0.5)} y={g.me.y + g.me.w * 1.2} w={g.me.w - (wide ? 2.6 : 1)} h={wide ? 1.2 : 0.7} className="sv-sill" />
      {wide && <At x={g.me.x + 4.2} y={g.me.y + g.me.w * 1.2 + 1.8} className="sv-note">Meera is invented.</At>}
      <Draw w={g.w} h={g.h}>
        <path d={`M${hum}`} pathLength={1} strokeDasharray={`${string} 2`} fill="none" stroke="#f2b01e" strokeWidth={wide ? 0.24 : 0.16} strokeLinecap="round" />
        {string > 0.02 && <circle cx={mx} cy={my} r={wide ? 0.42 : 0.3} fill="#f2b01e" />}
      </Draw>
      {/* the book's names ride along the string to Saaras */}
      {wide && ['Phatik', 'Makhan', 'Bishamber'].map((name, i) => {
        const u = glide((t - 1.3 - i * 0.3) / 1.5), x = lerp(mx + 1, g.house.x - 1.5, u), y = lerp(my, hy + 4, u * u) - 1.9
        return u > 0 && u < 1 && <At key={name} x={x} y={y} className="sv-chip sv-name" style={{ opacity: Math.min(1, u * 5, (1 - u) * 6) }}>{name}</At>
      })}
      <div style={{ opacity: on(t, 0.4, 0.5) }}>
        <House x={g.house.x} y={g.house.y} w={g.house.w} h={g.house.h} wall={MODELS.saaras.wall} roof={MODELS.saaras.roof} name="Saaras v4" job="writes it down" lit={on(t, 1.9, 0.5)} />
      </div>
      {wide && <At x={g.house.x} y={g.house.y + g.house.h + 0.4} w={g.house.w} className="sv-note sv-mid" style={{ opacity: on(t, 1.5, 0.5) }}>told the book’s names</At>}
      <At x={g.words.x} y={g.words.y} w={g.words.w} className="sv-paper sv-heard" from="said" style={{ opacity: on(t, 2.7, 0.3), translate: `0 ${(1 - go(t, 2.7, 0.8)) * 3}rem` }}>
        <p lang="hi"><span style={{ opacity: part(2.9) }}>भाई समेत </span><span style={{ opacity: part(3.9) }}>लट्ठा </span><span style={{ opacity: part(4.8) }}>लुढ़का दो!</span></p>
        <small style={{ opacity: on(t, 5.7, 0.5) }}>“Roll the log, brother and all.”</small>
      </At>
      <span className="sv-sr">{ANSWER.said}</span>
    </>
  )
}
