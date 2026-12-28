// Steps six to ten: the marking, the second look, the page in other languages, the reader's words, and what is kept.
import { home } from '../data/story'
import { ANSWER, IDGAH, MODELS } from '../data/models'
import { useT } from '../play/Journey'
import { clamp, glide, go, lerp, on, rand, wave } from '../play/time'
import { House } from '../scenes/models-cloth'
import { At, Draw, Signal, Stitched, Tick } from './sarvam-bits'

const WORD = 'roll the log and Makhan over together'
const Marked = ({ k }: { k: number }) => { const [a, b] = home.line.split(WORD); return <>{a}<mark style={{ backgroundSize: `${k * 100}% 100%` }}>{WORD}</mark>{b}</> }

// ---------------- 6. Prism lays your answer beside the line ----------------
// The four outcomes, in the app's own order of meaning; the words under each are cut from Prism's criteria in api/mark.
const HOLES: [string, string][] = [['no_answer', 'no real try'], ['not_yet', 'something else'], ['partly', 'true but vague'], ['right', 'the main point']]
export function Marks({ wide }: { wide: boolean }) {
  const t = useT()
  const g = wide
    ? { w: 36, h: 30, said: { x: 0, y: 0, w: 24 }, line: { x: 0, y: 8.8, w: 33.6 }, holes: { y: 19, w: 8.4, gap: 0.8, h: 5.2 }, verdict: { x: 0, y: 26.4, w: 36 } }
    : { w: 22, h: 13, said: { x: 0, y: 0, w: 17 }, line: { x: 0, y: 3.2, w: 20.6 }, holes: { y: 8.1, w: 5.2, gap: 0.4, h: 2.5 }, verdict: { x: 0, y: 11.1, w: 22 } }
  const sew = go(t, 1.2, 1.1), loop = go(t, 2, 1.2), fall = glide((t - 3.8) / 0.8)
  const hx = (i: number) => i * (g.holes.w + g.holes.gap)
  const L = g.line, lh = wide ? 7.6 : 4.1, e = wide ? 1 : 0.55
  const thread = `M${g.said.w - 0.2} ${wide ? 3 : 1.4}C${g.said.w + 6 * e} ${wide ? 3 : 1.4} ${L.w + 2 * e} ${L.y - 4 * e} ${L.w + 0.6 * e} ${L.y + lh / 2}`
  const around = `M${L.w + 0.6 * e} ${L.y + lh / 2}q0 ${lh / 2 + 0.6 * e} ${-1.6 * e} ${lh / 2 + 0.6 * e}H${L.x + 0.6}q${-1.2 * e} 0 ${-1.2 * e} ${-1.4 * e}V${L.y + 0.4}q0 ${-1.2 * e} ${1.4 * e} ${-1.2 * e}H${L.w - 1}q${1.6 * e} 0 ${1.6 * e} ${2.2 * e}`
  return (
    <>
      <At x={g.said.x} y={g.said.y} w={g.said.w} className="sv-paper sv-said" style={{ opacity: on(t, 0.2, 0.4), translate: `${(1 - go(t, 0.2, 0.9)) * -5}rem 0` }}>
        {wide && <small>What you said</small>}
        <p lang="hi">{ANSWER.said}</p>
      </At>
      <At x={L.x} y={L.y} w={L.w} h={lh} className="sv-paper sv-line sv-six" style={{ opacity: on(t, 0.6, 0.4), translate: `${(1 - go(t, 0.6, 0.9)) * 6}rem 0` }}>
        <small>Line 17</small>
        <p><Marked k={go(t, 2.6, 0.9)} /></p>
      </At>
      <Draw w={g.w} h={g.h} className="sv-over">
        <path d={thread} pathLength={1} strokeDasharray={`${sew} 2`} fill="none" stroke="#f2b01e" strokeWidth={wide ? 0.24 : 0.16} strokeLinecap="round" />
        <path d={around} pathLength={1} strokeDasharray={`${loop} 2`} fill="none" stroke="#f2b01e" strokeWidth={wide ? 0.24 : 0.16} strokeLinecap="round" />
        {sew > 0 && <circle cx={g.said.w - 0.2} cy={wide ? 3 : 1.4} r={wide ? 0.42 : 0.3} fill="#f2b01e" />}
      </Draw>
      {HOLES.map(([id, words], i) => {
        const p = on(t, 1.6 + i * 0.15, 0.5), won = id === 'right' ? on(t, 4.5, 0.4) : 0
        return (
          <At key={id} x={hx(i)} y={g.holes.y} w={g.holes.w} h={g.holes.h} className={`sv-hole ${won > 0.5 ? 'sv-won' : ''}`} from={id === 'right' && wide ? 'choice' : undefined} style={{ opacity: p * (id === 'right' ? 1 : 1 - 0.45 * on(t, 4.5, 0.6)), translate: `0 ${(1 - p) * 1.5}rem` }}>
            <b>{id}</b>{wide && <span>{words}</span>}
          </At>
        )
      })}
      {/* the answer drops into its place */}
      {t > 3.8 && <At x={hx(3) + g.holes.w / 2 - (wide ? 1 : 0.6)} y={lerp(L.y + lh - 0.5, g.holes.y - (wide ? 1.1 : 0.55), fall)} className="sv-drop" style={{ width: wide ? '2rem' : '1.2rem', height: wide ? '2rem' : '1.2rem', scale: String(1 - 0.1 * on(t, 4.6, 0.3)) }} />}
      <At x={g.verdict.x} y={g.verdict.y} w={g.verdict.w} className="sv-verdict" from={wide ? undefined : 'choice'} style={{ opacity: on(t, 6.3, 0.4), translate: `0 ${(1 - on(t, 6.3, 0.6)) * 1}rem` }}>
        <Tick s={wide ? 2.1 : 1.3} />Yes. The book bears you out.
      </At>
    </>
  )
}

// ---------------- 7. Not sure? It looks a second time ----------------
// A real one of ours (a012 of the trial): the two numbers are what Prism gave.
const POINT = 0.876, PAGE = 0.946
export function Again({ wide }: { wide: boolean }) {
  const t = useT()
  const g = wide ? { w: 36, h: 30, post: 32.6, top: 7.6, foot: 29, arm: 6.6 } : { w: 22, h: 13, post: 20, top: 2.4, foot: 13, arm: 3 }
  const a = go(t, 2.4, 1.2), b = go(t, 3.1, 1.2), pass = glide((t - 5) / 0.6)
  const clear = lerp(0.5, 1, pass), hold = 1 - on(t, 5, 0.3)
  const yes = on(t, 5.6, 0.4)
  // wide: two glass tubes that fill from below. tall: the same two, lying down.
  const tube = (i: number, k: number, v: number, name: string, pin: string) => {
    if (wide) {
      const x = 3.4 + i * 12, y0 = 11, hgt = 13, mark = y0 + hgt * (1 - 0.7)
      return (
        <div key={name}>
          <At x={x} y={y0} w={6} h={hgt} className="sv-tube"><i style={{ height: `${v * k * 100}%` }} className={v * k >= 0.7 ? 'sv-over07' : ''} /></At>
          <At x={x - 0.8} y={mark} w={7.6} className="sv-mark" style={{ opacity: on(t, 1.6, 0.4) }} />
          <At x={x + 6.2} y={y0 + hgt * (1 - v * k) - 1.1} className="sv-val" from={pin} style={{ opacity: on(t, 2.4 + i * 0.7, 0.3) }}>{(v * k).toFixed(2)}</At>
          <At x={x - 2} y={y0 + hgt + 0.7} w={10} className="sv-tl">{name}</At>
        </div>
      )
    }
    const y = 5.2 + i * 3.9, wdt = 13.2
    return (
      <div key={name}>
        <At x={0} y={y} w={wdt} className="sv-tl sv-left">{name}</At>
        <At x={0} y={y + 1.5} w={wdt} h={1.5} className="sv-tube sv-flat"><i style={{ width: `${v * k * 100}%` }} className={v * k >= 0.7 ? 'sv-over07' : ''} /></At>
        <At x={wdt * 0.7} y={y + 1.15} h={2.2} className="sv-mark sv-up" style={{ opacity: on(t, 1.6, 0.4) }} />
        <At x={wdt + 0.6} y={y + 1.35} className="sv-val" from={pin}>{(v * k).toFixed(2)}</At>
      </div>
    )
  }
  return (
    <>
      <Draw w={g.w} h={g.h}>
        <g opacity={on(t, 0.3, 0.5)}><Signal x={g.post} top={g.top} foot={g.foot} arm={g.arm} clear={clear} hold={hold} /></g>
      </Draw>
      <At x={0} y={0} w={wide ? 23.5 : 16} className="sv-paper sv-coin" style={{ opacity: on(t, 0.2, 0.4), translate: `${(1 - go(t, 0.2, 0.9)) * -5}rem 0` }}>
        {wide && <small>From our test, on <i>The Cabuliwallah</i></small>}
        <p>“The coin.”</p>
        <span>Why did the mother pounce on the child?</span>
      </At>
      {tube(0, a, POINT, 'got the main point', 'point')}
      {tube(1, b, PAGE, 'the page bears it out', 'page')}
      {wide && <At x={2.5} y={14.9 - 0.75} className="sv-need" style={{ opacity: on(t, 1.8, 0.4) }}>0.7</At>}
      <At x={wide ? 23.2 : 17.4} y={wide ? 21 : 13} className={`sv-stamp ${yes > 0 ? 'sv-yes' : 'sv-wait'}`} style={{ opacity: Math.max(on(t, 0.9, 0.4) * (1 - on(t, 5, 0.2)), yes), rotate: '-4deg', scale: yes > 0 ? String(1.4 - yes * 0.4) : undefined }}>
        {yes > 0 ? <><Tick s={wide ? 2 : 1.2} /><span>Yes</span></> : <span>Not sure yet</span>}
      </At>
    </>
  )
}

// ---------------- 8. The page crosses into eleven languages ----------------
const TONGUES: [string, string][] = [['English', 'en-IN'], ['हिन्दी', 'hi-IN'], ['বাংলা', 'bn-IN'], ['தமிழ்', 'ta-IN'], ['తెలుగు', 'te-IN'], ['मराठी', 'mr-IN'], ['ગુજરાતી', 'gu-IN'], ['ಕನ್ನಡ', 'kn-IN'], ['മലയാളം', 'ml-IN'], ['ਪੰਜਾਬੀ', 'pa-IN'], ['ଓଡ଼ିଆ', 'od-IN']]
const DYES = ['#232a63', '#b8323a', '#1f7f86', '#54386f', '#376b45', '#a8366a', '#6b4c2e', '#3b4a9a', '#8f2a35', '#1f6e78', '#7a5230']
export function Tongues({ wide }: { wide: boolean }) {
  const t = useT()
  const g = wide ? { w: 36, h: 30, cols: 4, cw: 8.5, gx: 0.66, ch: 3.9, gy: 0.6, y: 6.4 } : { w: 22, h: 13, cols: 4, cw: 5.2, gx: 0.4, ch: 1.9, gy: 0.3, y: 6.3 }
  const from = wide ? { x: 26, y: 1.2 } : { x: 9, y: 4.6 }
  const struck = go(t, 5.2, 0.6), fixed = on(t, 6, 0.6)
  return (
    <>
      {wide && (
        <At x={0} y={0} w={36} h={4.8} className="sv-paper sv-eight" style={{ opacity: on(t, 0.2, 0.4) }}>
          <b className="sv-num">17</b><p>{home.line}</p><em className="sv-id" data-from="id">p4.l4</em>
        </At>
      )}
      {TONGUES.map(([name, code], i) => {
        const col = i % g.cols, row = Math.floor(i / g.cols), u = glide((t - 0.9 - i * 0.13) / 0.9)
        const x = col * (g.cw + g.gx), y = g.y + row * (g.ch + g.gy)
        return (
          <At key={code} x={lerp(from.x, x, u)} y={lerp(from.y, y, u) - Math.sin(Math.PI * u) * (wide ? 2 : 0.8)} w={g.cw} h={g.ch} className={`sv-ticket ${i === 0 ? 'sv-orig' : ''}`} style={{ opacity: clamp(u * 3), background: DYES[i], rotate: `${(rand(i + 4) - 0.5) * 3}deg` }} from={!wide && i === 8 ? 'id' : undefined}>
            <b>{name}</b><small>p4.l4</small>
          </At>
        )
      })}
      <At x={3 * (g.cw + g.gx)} y={g.y + 2 * (g.ch + g.gy)} w={g.cw} h={g.ch} className="sv-same" style={{ opacity: on(t, 2.6, 0.5) }}>same id<br />in every one</At>
      {/* one Prism caught, from our test */}
      <At x={0} y={wide ? 20.4 : 0.2} w={wide ? 36 : 22} className="sv-paper sv-idgah" style={{ opacity: on(t, 4, 0.5), translate: `0 ${(1 - go(t, 4, 0.9)) * 3}rem` }}>
        <small>A line Prism caught in our test (Premchand, <i>Idgah</i>)</small>
        <p className="sv-was"><s style={{ backgroundSize: `${struck * 100}% .14em` }}>“{IDGAH.wrong}”</s>{wide && <span>Sarvam Translate</span>}</p>
        <p className="sv-now" style={{ opacity: fixed, translate: `0 ${(1 - fixed) * 0.6}rem` }}><Tick s={wide ? 1.3 : 1} />{IDGAH.right}{wide && <span>105B</span>}</p>
      </At>
    </>
  )
}

// ---------------- 9. Your words cross too ----------------
const HI = ['भा', 'ई', 'स', 'मे', 'त', 'ल', 'ठ्ठा', 'दो'], TA = ['த', 'மி', 'ழ்', 'ச', 'ம', 'க', 'ல', 'அ']
const CARS: [string, string][] = [['Mayura', MODELS.mayura.wall], ['Sarvam Translate', MODELS.translate.wall], ['Sarvam 105B', MODELS['105b'].wall]]
export function Words({ wide }: { wide: boolean }) {
  const t = useT()
  const g = wide
    ? { w: 36, h: 30, me: { x: 0, y: 8.2, w: 10.6 }, you: { x: 27.6, y: 8.2, w: 8.4 }, post: 24.6, top: 9.4, foot: 23.6, arm: 3, car: { x0: 9.4, x1: 12.6, w: 9, ys: [3.8, 11.7, 19.6] }, mid: 14.2 }
    : { w: 22, h: 13, me: { x: 0, y: 1.2, w: 7 }, you: { x: 16.6, y: 1.2, w: 5.4 }, post: 14.9, top: 2.4, foot: 8.8, arm: 1.6, car: { x0: 6.6, x1: 8.2, w: 4.4, ys: [1, 3.8, 6.6] }, mid: 4.6 }
  const clear = glide((t - 4.8) / 0.5), sent = go(t, 5.2, 1)
  return (
    <>
      <Draw w={g.w} h={g.h}>
        {/* three tracks, one signal */}
        {g.car.ys.map((y, i) => <path key={i} d={`M${g.me.x + g.me.w - 0.5} ${g.mid}C${g.me.x + g.me.w + 1.4} ${g.mid} ${g.me.x + g.me.w} ${y + 1.6} ${g.me.x + g.me.w + 2} ${y + 1.6}H${g.post - 4}C${g.post - 1} ${y + 1.6} ${g.post - 2} ${g.mid} ${g.post} ${g.mid}H${g.you.x + 0.5}`} fill="none" stroke="#f2b01e" strokeWidth={wide ? 0.2 : 0.12} strokeDasharray={`${go(t, 0.5 + i * 0.1, 1.2) * 60} 99`} opacity=".9" />)}
        <g opacity={on(t, 0.4, 0.5)}><Signal x={g.post} top={g.top} foot={g.foot} arm={g.arm} clear={clear} /></g>
      </Draw>
      {CARS.map(([name, dye], i) => {
        const u = glide((t - 1.4 - i * 0.35) / 1.8), y = g.car.ys[i]
        return <At key={name} x={lerp(g.car.x0, g.car.x1, u)} y={y} w={g.car.w} h={wide ? 3.3 : 2.4} className="sv-car" style={{ background: dye, opacity: clamp(u * 4) }}><b>{wide ? name : name.replace('Sarvam ', '')}</b></At>
      })}
      <At x={g.me.x} y={g.me.y} w={g.me.w} className="sv-paper sv-mine" style={{ opacity: on(t, 0.2, 0.4), translate: `${(1 - go(t, 0.2, 0.9)) * -4}rem 0` }}>
        <small>{wide ? 'Your note, at line 17' : 'Line 17'}</small>
        <p lang="hi">{ANSWER.said}</p>
        <b>हिन्दी</b>
      </At>
      <At x={g.you.x} y={g.you.y} w={g.you.w} className="sv-paper sv-theirs" from="out" style={{ opacity: 0.35 + 0.65 * sent }}>
        <small>{wide ? 'For a friend' : 'Friend'}</small>
        <p lang="ta">தமிழ்</p>
        <svg viewBox="0 0 80 34" aria-hidden="true">{[5, 16, 27].map((y, i) => <path key={y} d={`M2 ${y}q6 -5 12 0t12 0t12 0t12 0t12 0${i < 2 ? 't12 0' : ''}`} fill="none" stroke="#3b4a9a" strokeWidth="3" strokeLinecap="round" pathLength={1} strokeDasharray={`${go(t, 5.8 + i * 0.3, 0.6)} 2`} />)}</svg>
        <b style={{ opacity: on(t, 6.8, 0.5) }}>in a spoken tone</b>
      </At>
      {/* letters change script on the way over */}
      {HI.map((h, i) => {
        const u = glide((t - 1.2 - i * 0.28) / 2.4)
        if (u <= 0 || u >= 1 || !wide) return null
        const x = lerp(g.me.x + 5, g.you.x + 3, u), y = g.me.y - 1 - Math.sin(Math.PI * u) * (5 + rand(i) * 1.6) + wave(t, 1.4, i / 7) * 0.2
        return <At key={i} x={x} y={y} className="sv-letter" style={{ opacity: Math.min(1, u * 6, (1 - u) * 6), rotate: `${(rand(i + 2) - 0.5) * 30}deg`, color: u < 0.5 ? '#ffd373' : '#fff' }}>{u < 0.5 ? h : TA[i]}</At>
      })}
      <At x={0} y={wide ? 26 : 10} w={wide ? 36 : 22} className="sv-typed" style={{ opacity: on(t, 6.6, 0.5), translate: `0 ${(1 - go(t, 6.6, 0.9)) * 2}rem` }}>
        <span>Typed in English letters?</span><code>bhai samet lattha…</code><span>Mayura reads it as Hindi.</span>
      </At>
    </>
  )
}

// ---------------- 10. Nothing you say is kept on our server ----------------
const SHELF = ['a page in हिन्दी', 'its voice', 'one question']
export function Kept({ wide }: { wide: boolean }) {
  const t = useT()
  const g = wide
    ? { w: 36, h: 30, phone: { x: 0, y: 5.6, w: 8.6, h: 17 }, server: { x: 12.4, y: 3, w: 11.6, h: 9 }, sarvam: { x: 26.4, y: 3, w: 9.6, h: 9 }, wire: 15.4, shelf: { x: 11.4, y: 21.4, w: 24.6 } }
    : { w: 22, h: 13, phone: { x: 0, y: 0, w: 4.4, h: 12 }, server: { x: 5.8, y: 0, w: 8.4, h: 5 }, sarvam: { x: 15, y: 0, w: 7, h: 5 }, wire: 6.7, shelf: { x: 5.4, y: 9, w: 16.6 } }
  const P = g.phone.x + g.phone.w, S = g.sarvam.x + g.sarvam.w / 2
  const out = glide((t - 1) / 1.8), back = glide((t - 3.4) / 1.6), x = back > 0 ? lerp(S, P + 0.4, back) : lerp(P + 0.4, S, out)
  const moving = out > 0 && back < 1
  return (
    <>
      <Draw w={g.w} h={g.h}>
        <path d={`M${P - 0.3} ${g.wire}H${S}`} fill="none" stroke="#f2b01e" strokeWidth={wide ? 0.24 : 0.16} pathLength={1} strokeDasharray={`${go(t, 0.4, 1)} 2`} strokeLinecap="round" />
        <path d={`M${S} ${g.wire}V${g.sarvam.y + g.sarvam.h}`} stroke="#f2b01e" strokeWidth={wide ? 0.2 : 0.14} strokeDasharray=".5 .4" opacity={on(t, 1, 0.5)} />
        <path d={`M${g.server.x + g.server.w / 2} ${g.wire + 0.5}V${g.shelf.y - 0.3}`} stroke="#f5f3ec" strokeWidth={wide ? 0.14 : 0.1} strokeDasharray=".35 .45" opacity={0.6 * on(t, 2.4, 0.5)} />
      </Draw>
      <div style={{ opacity: on(t, 0.3, 0.5) }}>
        <House x={g.server.x} y={g.server.y} w={g.server.w} h={g.server.h} wall="#4a5185" roof="#2c3160" name="Our server" job={wide ? 'passes it on' : undefined} lit={1} />
        <House x={g.sarvam.x} y={g.sarvam.y} w={g.sarvam.w} h={g.sarvam.h} wall="#8f2a35" roof="#5f1c28" name="Sarvam" job={wide ? 'understands it' : undefined} lit={on(t, 2.6, 0.5)} />
      </div>
      <At x={g.phone.x} y={g.phone.y} w={g.phone.w} h={g.phone.h} className="sv-mobile" from="kept" style={{ opacity: on(t, 0.2, 0.4) }}>
        <b>{wide ? 'Your browser' : 'Yours'}</b>
        <svg viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M20 0C6 18 34 30 20 48S8 78 22 100" fill="none" stroke="#f2b01e" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
        </svg>
        {[0, 1, 2].map((i) => <i key={i} style={{ top: `${32 + i * 21}%`, left: `${[52, 40, 36][i]}%`, scale: String(on(t, 5 + i * 0.35, 0.4)) }} />)}
      </At>
      {moving && (
        <At x={x - (wide ? 3 : 1.6)} y={g.wire - (wide ? 3.9 : 2)} w={wide ? 6 : 3.2} h={wide ? 3.2 : 1.7} className="sv-parcel">
          {back > 0 ? <b>Yes.</b> : <svg viewBox="0 0 6 3" aria-hidden="true" style={{ width: '100%', height: '100%' }}><Stitched t={t} live={1} x0={0.5} x1={5.5} y={1.5} h={2.4} n={11} dye="#a8366a" /></svg>}
        </At>
      )}
      {wide && <At x={g.shelf.x} y={g.wire + 1.4} w={5} className="sv-note" style={{ opacity: on(t, 3, 0.5), textAlign: 'right' }}>does not stop here</At>}
      <At x={g.shelf.x} y={g.shelf.y} w={g.shelf.w} className="sv-shelf" style={{ opacity: on(t, 2.6, 0.4) }}>
        <div>{SHELF.map((s, i) => { const u = on(t, 3 + i * 0.4, 0.5); return <span key={s} style={{ opacity: u, translate: `0 ${(1 - u) * -2}rem` }}>{s}</span> })}</div>
        <small>{wide ? 'Kept on the server: the same for every reader' : 'Kept: the same for every reader'}</small>
      </At>
    </>
  )
}
