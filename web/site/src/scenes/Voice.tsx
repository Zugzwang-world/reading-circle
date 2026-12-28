// In your own voice. Ravi rambles at a line, and his words are pegged to the thread as they come. What he did not mean
// to say lets go of its peg; the rest closes up. One yes, and the note runs down the thread to Meera's window, where it
// opens in her language, in a copy of his voice.
import { useRef, useState } from 'react'
import { Plate, Ticket } from '../parts/Plate'
import { OPEN } from '../data/open'
import { CLIPS, GLOSS, HEARD, RAMBLE } from '../data/voice'
import { useT, useWide } from '../play/Journey'
import { clamp, glide, go, lerp, on, rand, reduced, wave } from '../play/time'
import { Coach, COACH_H, COACH_W } from './life-coach'
import { Meera, type Pose } from './life-meera'
import { Wave } from './question-bits'
import { useRoom } from './question-room'
import { Ravi } from './voice-ravi'
import { along, strand } from './voice-strand'
import './voice.css'

const FIRST = 1.7, EACH = 0.215, spoken = (i: number) => FIRST + i * EACH + (i > 9 ? 0.25 : 0)
const TIDY = spoken(RAMBLE.length) + 0.35, CLOSE = TIDY + 0.75, ASK = CLOSE + 1.15, YES = ASK + 1.25, RUN = YES + 0.35, THERE = RUN + 1.75, HEAR = THERE + 0.95
const LOOSE = RAMBLE.map((r, i) => (r.keep ? -1 : i)).filter((i) => i >= 0)

/** Where each word hangs: while he speaks, and once the rest has let go. In rem from the start of the thread. */
function hang(rows: number[][], k: number, gap: number) {
  const out: { x: number; row: number }[] = []
  rows.forEach((row, r) => { let x = 0; for (const i of row) { out[i] = { x, row: r }; x += RAMBLE[i].n * k + gap } })
  return out
}
const upTo = (a: number, b: number) => Array.from({ length: b - a }, (_, i) => a + i), kept = (row: number[]) => row.filter((i) => RAMBLE[i].keep)

export default function Voice() {
  const t = useT(), wide = useWide(), { W, H } = useRoom()
  const [lang, setLang] = useState<{ i: number; at: number } | null>(null), [raw, setRaw] = useState(false)
  const audio = useRef<HTMLAudioElement | null>(null)
  const T = H * 0.88, k = wide ? 0.066 : Math.min(0.0475, (W - 2.7) / COACH_W), cw = COACH_W * k, ch = COACH_H * k, top = T + 0.15 - ch

  // the two coaches: on a laptop hers rolls in beside his, on a phone the train moves on by one window
  const come = go(t, RUN - 0.55, 1.9), raviX = wide ? 4.6 : lerp((W - cw) / 2, -cw - 4, come), meeraX = wide ? lerp(W + 6, W - 5 - cw, come) : lerp(W + 4, (W - cw) / 2, come)
  const turned = (far: number) => (far / (23 * k)) * (180 / Math.PI)

  // the thread his words hang on
  const s = wide ? 1 : 0.7, gap = wide ? 0.5 : 0.36, x0 = wide ? 35.2 : 1.7, step = wide ? 5.75 : 3.75
  const yA = wide ? Math.max(19.7, T - 28.2) : 13.3
  const saying = hang(wide ? [upTo(0, 10), upTo(10, 18)] : [upTo(0, 5), upTo(5, 10), upTo(10, 18)], s, gap), tidy = hang([kept(upTo(0, 10)), kept(upTo(10, 18))], s, gap)
  const close = go(t, CLOSE, 0.95), fold = wide ? 0 : on(t, RUN - 0.2, 0.5) // on a phone his words fold away as the note leaves
  const lift = wide ? go(t, RUN - 0.6, 1.3) : go(t, RUN - 0.3, 1), cardY = wide ? Math.min(7.5, top - 12.2) : 12.1, cardX = wide ? W - 5 - cw - 0.6 : 1.35, cardW = wide ? cw + 1.2 : W - 2.7, cardH = wide ? 10.9 : 9.9
  const phone = { x: raviX + (162 + 122) * k, y: top + 262 * k }
  const bend = wide ? 57.5 : W - 1, yEnd = lerp(yA, cardY + 0.2, lift)
  const line = wide
    ? `M${phone.x} ${phone.y}C${phone.x + 3} ${phone.y - 5} ${x0 - 4.4} ${yA + 5} ${x0 - 1.3} ${yA}L${bend} ${yA}C${bend + 3.4} ${yA} ${bend + 0.4} ${yEnd} ${bend + 4} ${yEnd}L${W + 30} ${yEnd}`
    : `M${phone.x} ${phone.y}C${phone.x + 5} ${phone.y - 9} ${W + 3} ${yA + 14} ${W - 0.6} ${yA + 5}C${W - 2.4} ${yA - 1.2} ${W - 6} ${yA} ${W - 8} ${yA}L-20 ${yA}`
  // his yes sends a strand of his own dye down the same thread; it moves with his voice while she hears it
  const wound = wide ? go(t, YES + 0.15, THERE - YES - 0.15) : go(t, YES - 0.1, 0.9), hears = clamp((t - HEAR) * 3) * clamp((HEAR + 3.3 - t) * 3)
  const coil = wound > 0.004 && (wide || t < RUN + 1) ? strand(along(wide
    ? [[phone, { x: phone.x + 3, y: phone.y - 5 }, { x: x0 - 4.4, y: yA + 5 }, { x: x0 - 1.3, y: yA }], [{ x: x0 - 1.3, y: yA }, { x: bend, y: yA }], [{ x: bend, y: yA }, { x: bend + 3.4, y: yA }, { x: bend + 0.4, y: yEnd }, { x: bend + 4, y: yEnd }], [{ x: bend + 4, y: yEnd }, { x: Math.max(bend + 5, cardX + 0.4), y: yEnd }]]
    : [[phone, { x: phone.x + 5, y: phone.y - 9 }, { x: W + 3, y: yA + 14 }, { x: W - 0.6, y: yA + 5 }], [{ x: W - 0.6, y: yA + 5 }, { x: W - 2.4, y: yA - 1.2 }, { x: W - 6, y: yA }, { x: W - 8, y: yA }], [{ x: W - 8, y: yA }, { x: -3, y: yA }]]),
  wound, t * 1.1, wide ? 0.52 : 0.4, (at) => hears * 0.9 * Math.sin(t * 13 - at * 40) * Math.sin(t * 5 + 1)) : null
  const rowEnd = (r: number) => { const at = (h: typeof saying, on_: (i: number) => boolean) => Math.max(0, ...RAMBLE.map((w, i) => (h[i]?.row === r && on_(i) ? h[i].x + w.n * s : 0))); return lerp(at(saying, () => true), r < 2 ? at(tidy, () => true) : 0, close) + 0.9 }
  const sewn = on(t, FIRST - 0.75, 0.8)

  const talk = t > FIRST - 0.1 && t < spoken(RAMBLE.length - 1) + 0.3 ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13.5) * Math.sin(t * 5.1 + 1)) : 0
  const now = lang && t >= lang.at - 0.001 ? HEARD[lang.i] : HEARD[0], h = t - (lang && t >= lang.at - 0.001 ? lang.at : HEAR), words = now.words.split(' ')
  const clip = CLIPS[now.code as 'ta'], played = clamp(h / 3.1), open = on(t, THERE, 0.75)
  const pick = (i: number) => { setLang({ i, at: reduced() ? t - 30 : t }); const c = CLIPS[HEARD[i].code as 'ta']; audio.current?.pause(); if (c) { audio.current = new Audio(`voice/${c}`); void audio.current.play().catch(() => {}) } }

  // the note on its way: a small folded cloth with his voice behind it
  const run = go(t, RUN, THERE - RUN), going = t > RUN && run < 0.999, sq = wide ? 3 : 2.4
  const from = wide ? { x: 47, y: yA + 4 } : { x: W / 2, y: yA + 4 }, to = { x: cardX + cardW / 2, y: cardY + 2 }
  const at = { x: lerp(from.x, to.x, run), y: lerp(from.y, to.y, run) - Math.sin(Math.PI * run) * (wide ? 2.4 : -5) }
  const slipW = wide ? Math.min(22.5, W - 5 - cw - x0 - 0.2) : W - 3.2, slipY = wide ? Math.min(yA + 17.2, T - 10.2) : T - 9.6, asked = on(t, ASK, 0.6) * (wide ? 1 : 1 - on(t, RUN + 0.05, 0.4))

  return (
    <>
      <div className="wd vo-w">
        <h2 className="h2 vo-h">{['Say it in Hindi.', `She hears you in ${now.english}.`].map((l, i) => <span key={i} style={{ opacity: on(t, 0.15 + i * 0.3), translate: `0 ${(1 - on(t, 0.15 + i * 0.3, 0.9)) * 1.4}rem` }}>{l}</span>)}</h2>
        <p className="sub" style={{ opacity: on(t, 0.8) }}>Your own words, checked, at the same line.</p>
      </div>
      <Ticket state={OPEN.voice} show={on(t, 1.1)} style={wide ? { left: '40.5rem', top: '8.4rem' } : { right: '.8rem', top: '3.4rem' }} />

      <svg className="vo-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <g opacity={1 - fold * (wide ? 0 : 1)}>
          {[1, 2].map((r) => (r === 2 && wide) || rowEnd(r) < 1.2 ? null : <path key={r} className="vo-cord" d={`M${x0 - 1.3} ${yA}C${x0 - 2.6} ${yA + step * r * 0.5} ${x0 - 2.4} ${yA + step * r} ${x0 - 0.6} ${yA + step * r}L${x0 + rowEnd(r)} ${yA + step * r}`} pathLength={1} strokeDasharray={`${on(t, spoken(r * (wide ? 10 : 5)) - 0.6, 0.6)} 2`} opacity={r === 2 ? 1 - close : 1} />)}
        </g>
        <g opacity={1 - (wide ? 0 : on(t, RUN + 0.2, 0.6))}>
          {coil && <path className="vo-coil" d={coil.all} />}
          <path className="vo-cord" d={line} pathLength={1} strokeDasharray={sewn >= 1 ? undefined : `${sewn} 2`} />
          {coil && <path className="vo-coil" d={coil.front} />}
        </g>
        {sewn > 0.4 && <rect className="vo-knot" x={x0 - 1.85} y={yA - 0.48} width="1.1" height=".96" rx=".36" opacity={1 - fold} />}
      </svg>

      <figure className="vo-coach" style={{ left: `${raviX}rem`, top: `${top}rem`, width: `${cw}rem`, height: `${ch}rem` }} role="img" aria-label="Ravi, an invented reader, at a lit window of the night train. He looks up from his book and talks to his phone.">
        <Coach t={t} cx={162} up={0} pose={{ s: 1, reach: go(t, 1.05, 0.8) * (1 - go(t, YES + 0.5, 0.8)) } as Pose} lit={on(t, FIRST - 0.7, 0.3)} buzz={0} count={0} dim={0} gone={0}
          own={{ id: 'vo-a', cover: '#1d5a63', cloth: 'neelkhadi', roll: wide ? 0 : -turned(come * (W + cw)), who: <Ravi s={1} look={go(t, 0.9, 0.7)} smile={on(t, YES, 0.5)} open={1} sink={0} reach={go(t, 1.05, 0.8) * (1 - go(t, YES + 0.5, 0.8))} bob={wave(t, 2.6) * 1.6 + (talk ? Math.sin(t * 6) * 1.5 : 0)} page={12} flip={0} talk={talk} />,
            screen: <g transform="translate(284 318)" opacity={on(t, FIRST - 0.4, 0.3)}>{[-9, -5.4, -1.800, 1.800, 5.400, 9].map((x, i) => { const v = 3 + (talk ? 15 * Math.abs(Math.sin(t * (7 + i) + i * 1.700)) : 0); return <rect key={x} x={x - 1.200} y={-30 - v / 2} width="2.400" height={v} rx="1.200" fill="#b8323a" /> })}</g> }} />
      </figure>
      {come > 0.01 && (
        <figure className="vo-coach" style={{ left: `${meeraX}rem`, top: `${top}rem`, width: `${cw}rem`, height: `${ch}rem` }} role="img" aria-label="Meera, an invented reader, at the next window. The note reaches her line, and she looks up and smiles.">
          <Coach t={t} cx={220} up={0} pose={{ s: -1, reach: 0 } as Pose} lit={on(t, THERE - 0.2, 0.3)} buzz={0} count={0} dim={0} gone={0}
            own={{ id: 'vo-b', cover: '#a92e36', cloth: 'kantha', roll: turned(meeraX - (wide ? W - 5 - cw : (W - cw) / 2)), who: <Meera s={-1} look={go(t, THERE - 0.1, 0.8)} smile={on(t, HEAR + 0.4, 0.6)} open={1} sink={0} reach={0} bob={wave(t, 2.2) * 2.2} page={12} flip={0} /> }} />
        </figure>
      )}

      <p className="vo-inv" style={{ left: `${(wide ? raviX : meeraX) + 138 * k}rem`, top: `${top + 378 * k}rem`, width: `${152 * k}rem`, height: `${36 * k}rem`, opacity: wide ? 1 : come }}>Ravi and Meera are invented.</p>

      {/* what he says, word by word, pegged to the thread */}
      <div className="vo-words" role="img" aria-label={`He says: ${RAMBLE.map((r) => r.w).join(' ')} Left on the thread: ${RAMBLE.filter((r) => r.keep).map((r) => r.w).join(' ')}`}>
        {RAMBLE.map(({ w, n, keep }, i) => {
          const a = t - spoken(i); if (a < 0) return null
          const free = LOOSE.indexOf(i), f = keep ? -1 : t - TIDY - free * 0.09, was = saying[i], will = keep ? tidy[i] : was
          let x = x0 + lerp(was.x, will.x, keep ? close : 0), y = yA + step * lerp(was.row, will.row, keep ? close : 0), turn = Math.sin(a * 7.5) * 13 * Math.exp(-a * 2.6) + (keep ? wave(t, 3.4, i / 7) * 1.1 : 0), squash = 1
          if (f > 0) {
            const floor = T - 1.3 - rand(i) * 0.9 + 0.3, fall = 0.34 * Math.sqrt((floor - y) / 8), u = Math.min(1, f / (fall * 2)), land = wide ? x0 - 0.5 + rand(i + 4) * 17 : x + (rand(i + 4) - 0.5) * 3
            y = lerp(y, floor, u * u); x = lerp(x, land, u); turn = turn + u * (rand(i + 9) - 0.5) * 80; squash = 1 - 0.45 * clamp((u - 0.86) / 0.14)
          }
          const gone = fold && keep ? fold : 0, show = clamp(a * 7) * (f > 0 && !wide ? 1 - clamp((f - 1.1) * 2) : 1) * (1 - gone)
          if (show <= 0.004) return null
          return (
            <span key={i} className="vo-word" data-loose={(f > -0.35 && !keep) || undefined} data-down={f > 0 || undefined} lang="hi" style={{ left: `${x}rem`, top: `${y}rem`, width: `${n * s}rem`, rotate: `${turn}deg`, scale: `${1 - gone * 0.7} ${squash * (1 - gone * 0.7)}`, opacity: show }}>
              <i className="vo-peg" /><b>{w}</b>
            </span>
          )
        })}
      </div>
      <Plate name="Dictate" did={wide ? 'keeps what you meant' : undefined} lit={on(t, TIDY, 0.3)} show={on(t, FIRST + 0.5) * (1 - fold)} style={wide ? { left: `${x0 + 0.2}rem`, top: `${yA - 3.1}rem` } : { right: '1.35rem', top: `${yA + step * 2 + (1 - close) * step + 0.3}rem` }} />
      {wide && (
        <div className="vo-gloss" style={{ left: `${x0 - 0.3}rem`, top: `${yA + step * 2 - 0.5}rem`, width: `${slipW}rem`, opacity: on(t, CLOSE + 0.6) }}>
          <p>{raw ? RAMBLE.map((r, i) => (r.keep ? <span key={i} lang="hi">{r.w} </span> : <s key={i} lang="hi">{r.w}</s>)) : GLOSS}</p>
          <button type="button" onClick={() => setRaw(!raw)}>{raw ? 'What it says' : 'What he really said'}</button>
        </div>
      )}

      {/* one yes */}
      {asked > 0.003 && (
        <div className="vo-slip" style={{ left: `${wide ? x0 - 0.4 : 1.6}rem`, top: `${slipY}rem`, width: `${slipW}rem`, opacity: asked, rotate: `${-1 + (1 - asked) * 7}deg`, translate: `0 ${(1 - on(t, ASK, 0.7)) * 5}rem` }}>
          <b>Let Meera hear this in your own voice?</b>
          <span className="vo-yes"><svg viewBox="0 0 30 30" aria-hidden="true"><rect x="2" y="2" width="26" height="26" rx="6" fill={on(t, YES, 0.15) > 0.5 ? '#3f7a4e' : '#fff'} stroke="#191b2e" strokeWidth="2.400" /><path d="M8 15.500L13 20.500L22.500 9.500" fill="none" stroke="#fff" strokeWidth="3.800" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${on(t, YES + 0.05, 0.35)} 2`} /></svg><span>Yes, it is my own voice and I am over 18</span></span>
          <small>Take it back at any time. Gone after 14 days.</small>
        </div>
      )}

      {/* on its way, along the thread */}
      {going && (
        <div className="vo-run" style={{ left: `${at.x}rem`, top: `${at.y}rem`, opacity: clamp(run * 9) * clamp((1 - run) * 12) }}>
          <span className="vo-tail" style={{ width: `${wide ? 11 : 7}rem` }}><Wave len={wide ? 11 : 7} seed={11} high={2.2} phase={-t * 18} /></span>
          <svg viewBox="0 0 30 30" style={{ width: `${sq}rem`, height: `${sq}rem`, rotate: `${-14 + run * 28}deg` }} aria-hidden="true"><path d="M2 3L28 2V28L2 27Z" fill="#1f7f86" /><path d="M2 3L15 16L28 2" fill="none" stroke="#0f4b51" strokeWidth="1.800" /><path d="M5 6V24H25V5" fill="none" stroke="#f5f3ec" strokeOpacity=".75" strokeWidth="1.300" strokeDasharray="3 2" /></svg>
        </div>
      )}

      {/* it opens above her window, in her language */}
      {open > 0.003 && (
        <div className="vo-card" style={{ left: `${cardX}rem`, top: `${cardY + (wide ? 0 : 1.75)}rem`, width: `${cardW}rem`, height: `${cardH}rem`, scale: `1 ${glide(open)}` }}>
          <div className="vo-tabs" role="group" aria-label="Meera reads in" style={{ opacity: on(t, THERE + 0.6) }}>{HEARD.map((l, i) => <button key={l.code} type="button" lang={l.code} aria-label={l.english} aria-pressed={l === now} onClick={() => pick(i)}>{l.name}</button>)}</div>
          {wide && <span className="vo-eleven" style={{ opacity: on(t, THERE + 0.9) }}>11 languages</span>}
          <div className="vo-paper">
            <p className="vo-heard" lang={now.code} style={{ fontSize: `${now.size * (wide ? 1 : 0.84)}rem` }}>{words.map((w, i) => <span key={`${now.code}${i}`} style={{ opacity: on(h, 0.1 + (i / words.length) * 2.7, 0.35), translate: `0 ${(1 - on(h, 0.1 + (i / words.length) * 2.7, 0.45)) * 0.5}rem` }}>{w} </span>)}</p>
            <div className="vo-play"><Wave len={cardW - (wide ? 9 : 5.200)} seed={11} high={wide ? 1.7 : 1.4} phase={played > 0 && played < 1 ? -t * 16 : 0} played={played} dye="#1f7f86" />{clip && <button type="button" onClick={() => pick(HEARD.indexOf(now))}>Hear it</button>}</div>
            <p className="vo-label" style={{ opacity: on(t, HEAR + 0.3) }}>Sarvam compared this with his Hindi.<br />An AI copy of Ravi’s voice, made with his yes.</p>
          </div>
        </div>
      )}
      <Plate name="Prism" did={wide ? 'keeps the closest' : undefined} lit={on(t, RUN + 0.5, 0.3)} show={on(t, RUN + 0.3)} style={wide ? { left: `${cardX + 0.6}rem`, top: `${cardY + cardH + 0.15}rem` } : { left: '1.8rem', top: `${cardY + 1.75 + cardH + 0.25}rem` }} />
      <Plate name="Content Studio" did={wide ? 'his voice' : undefined} lit={on(t, HEAR, 0.3)} show={on(t, THERE + 0.3)} style={wide ? { left: `${cardX + 14.6}rem`, top: `${cardY + cardH + 0.15}rem` } : { right: '1.8rem', top: `${cardY + 1.75 + cardH + 0.25}rem` }} />
    </>
  )
}
