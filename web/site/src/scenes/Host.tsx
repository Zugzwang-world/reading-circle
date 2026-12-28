// The host. The story is over and the train stands at a small station at night. Three lines of the book light up, first of
// all the one that two readers saw differently. Then the lantern on the platform speaks: it says both views and asks.
// Meera cuts in, and what stays are her own words.
import { useState } from 'react'
import { Board } from '../parts/Board'
import { Plate, Ticket } from '../parts/Plate'
import { DIFFER, MADE, PICKS, TALK } from '../data/host'
import { OPEN } from '../data/open'
import { useT, useWide } from '../play/Journey'
import { clamp, go, lerp, on, reduced, wave } from '../play/time'
import { Lamp } from './host-lamp'
import { Coach, COACH_H, COACH_W } from './life-coach'
import { Meera, type Pose } from './life-meera'
import { Wave } from './question-bits'
import { useRoom } from './question-room'
import './voice.css'
import './host.css'

const PICK = 1.3, NOTE = PICK + 0.7, SAY = NOTE + 1.3, REST = SAY + 0.35, EACH = 0.5, TELL = REST + 2 * EACH + 0.25, BEGIN = TELL + 1.25, WORD = 0.16
const hello = TALK.hello.split(' '), first = TALK.first.split(' '), then = TALK.then.split(' '), last = TALK.last.split(' ')
/** The talk's own clock starts when the lamp is lit. `cut` is when she speaks up. */
const CUT = 0.45 + hello.length * WORD
const parts = (cut: number) => { const a = cut + 0.3, b = a + first.length * 0.23 + 0.55, c = b + then.length * 0.2 + 0.4, d = c + last.length * 0.26 + 0.7; return { a, b, c, d } }

/** Words that come as they are spoken; `stop` is the moment somebody cut in. */
const Said = ({ words, h, each, stop = 99 }: { words: string[]; h: number; each: number; stop?: number }) => <>{words.map((w, i) => (i * each < stop ? <span key={i} style={{ opacity: on(h, i * each, 0.22) }}>{w} </span> : null))}</>
const ink = (u: number) => `color-mix(in srgb, #191b2e ${40 + 60 * u}%, #a49c86)`
const loud = (t: number, h: number, dur: number) => (h <= 0 || h >= dur ? 0 : (0.35 + 0.65 * Math.abs(Math.sin(t * 12.7) * Math.sin(t * 4.3 + 0.6))) * clamp(h * 6) * clamp((dur - h) * 6))

export default function Host() {
  const t = useT(), wide = useWide(), { W, H } = useRoom()
  const [again, setAgain] = useState<{ at: number; cut: number } | null>(null)
  const live = again && t >= again.at ? again : null, q = live ? t - live.at : t - BEGIN, cut = live ? live.cut : CUT, k = parts(cut)
  const T = H * 0.88, s = wide ? 0.066 : Math.min(0.0475, (W - 2.7) / COACH_W), cw = COACH_W * s, ch = COACH_H * s, top = T + 0.15 - ch, coachX = wide ? W - 5 - cw : W - cw + 3.4

  // the lamp: pressed while it speaks, it stops; pressed at rest, the talk is heard again
  const press = () => {
    if (q > 0.45 && q < cut) setAgain({ at: live ? live.at : BEGIN, cut: q })
    else if (q > k.d) setAgain({ at: reduced() ? t - 30 : t, cut: CUT })
  }
  const lit = on(q, -0.1, 0.5), host = Math.max(loud(t, q - 0.4, cut - 0.4), loud(t, q - k.b, then.length * 0.2 + 0.1)), she = Math.max(loud(t, q - k.a, first.length * 0.23), loud(t, q - k.c, last.length * 0.26))
  const listen = clamp(on(q, cut, 0.3) * (1 - on(q, k.b - 0.15, 0.3)) + on(q, k.c - 0.2, 0.3) * (1 - on(q, k.d, 0.5)))
  const talking = q > 0 && q < k.d + 0.2, over = on(q, k.d, 0.6), second = q > k.b - 0.1

  // where things stand
  const pageW = wide ? 34 : W - 2.7, pageX = wide ? 6 : 1.35, pageY = wide ? Math.max(20.5, T - 28.2) : 12.6, pageH = wide ? T - 1.4 - pageY : 25.6, lowH = wide ? 3.95 : 3.6, highH = pageH - 1.7 - 2 * lowH - (wide ? 1.5 : 1.9), small = wide ? 0 : go(t, TELL + 0.1, 0.7)
  const lampX = wide ? 49.2 : 4.9, lampS = wide ? 0.112 : 0.083, lampY = wide ? T - 32.6 : T - 20.2, post = wide ? 56 : 0.55, come = wide ? 1 : go(t, TELL - 0.1, 1.1)
  const talkX = wide ? 42.5 : 1.35, talkW = wide ? W - 5.4 - talkX : W - 2.7, talkY = wide ? Math.min(6.9, top - 14) : 12.4
  const ties = [...DIFFER.notes.map((n, i) => ({ y: pageY + highH * (0.56 + 0.17 * i), at: NOTE + i * 0.45, dye: n.cord })), ...PICKS.map((_, i) => ({ y: pageY + 1.7 + highH + lowH * i + 1.6, at: REST + i * EACH, dye: '#f2b01e' }))]
  // which of the two views the host is saying just now
  const says = [TALK.one, TALK.other].map((w, i) => on(q, 0.45 + w * WORD, 0.3) * (1 - on(q, 0.45 + [TALK.other, TALK.other + 8][i] * WORD, 0.4)) * (cut > 0.45 + w * WORD ? 1 : 0))

  return (
    <>
      <div className="wd ho-w">
        <h2 className="h2 vo-h">{['You disagree.', 'The host starts there.'].map((l, i) => <span key={l} style={{ opacity: on(t, 0.15 + i * 0.3), translate: `0 ${(1 - on(t, 0.15 + i * 0.3, 0.9)) * 1.4}rem` }}>{l}</span>)}</h2>
        <p className="sub" style={{ opacity: on(t, 0.8) }}>An AI host. It never says who is right.</p>
      </div>
      <Ticket state={OPEN.host} show={on(t, 1.1)} style={wide ? { left: `${lampX - 8.6}rem`, top: `${T - 3.4}rem`, zIndex: 4 } : { right: '.8rem', top: '3.4rem' }} />

      {/* the platform: a post, its hook, and the name of this station */}
      <svg className="vo-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" style={{ translate: wide ? undefined : `${(1 - come) * -12}rem 0` }}>
        <path d={wide ? `M${post} ${T + 0.3}V${lampY - 1.6}` : `M${post} ${T + 0.3}V${lampY - 1.2}`} stroke="#14121f" strokeWidth={wide ? 1 : 0.8} strokeLinecap="round" /><path d={`M${post} ${T + 0.2}V${lampY - 1}`} stroke="#f5f3ec" strokeOpacity=".4" strokeWidth=".12" strokeDasharray=".6 .5" />
        <path d={`M${post} ${lampY + 2.6}Q${lerp(post, lampX, 0.45)} ${lampY - 0.6} ${lampX} ${lampY - 0.4}`} fill="none" stroke="#14121f" strokeWidth=".55" strokeLinecap="round" /><path d={`M${post} ${lampY - 0.7}H${lampX}V${lampY}`} fill="none" stroke="#14121f" strokeWidth=".6" strokeLinejoin="round" strokeLinecap="round" />
        {/* each line that was picked is tied to the lamp */}
        {wide && ties.map(({ y, at, dye }, i) => {
          // the two notes' threads cross on their way, and arrive as one
          const x0 = pageX + pageW - 0.4, y1 = lampY + 170 * lampS - 0.7, d = i < 2 ? `M${x0} ${y}C${x0 + 3.4} ${y} ${x0 + 3} ${y1 + (i ? -5 : 3)} ${lampX - 5.5} ${y1 + (i ? -1.2 : 0.5)}S${lampX - 3.6} ${y1} ${lampX - 2.5} ${y1}` : `M${x0} ${y}C${x0 + 4} ${y} ${lampX - 7} ${y1 + i} ${lampX - 2.2 + i * 0.3} ${y1 + 0.3}`
          const busy = i < 2 ? says[i] : 0
          return <g key={i} opacity={i < 2 ? 1 : 1 - 0.7 * on(t, TELL, 0.6) * (1 - over)}><path className="vo-cord" style={{ stroke: dye }} d={d} pathLength={1} strokeDasharray={`${on(t, at + 0.25, 0.7)} 2`} />{busy > 0.02 && <path d={d} fill="none" stroke="#fff" strokeOpacity={busy} strokeWidth=".32" strokeLinecap="round" strokeDasharray="1.200 2.200" strokeDashoffset={-t * 7} />}</g>
        })}
        <g transform={`translate(${lampX} ${lampY}) scale(${lampS})`}><Lamp t={t} v={host} lit={lit} listen={listen} left={1 - 0.62 * clamp(q / k.d)} side={-1} /></g>
      </svg>
      <button type="button" className="ho-press" onClick={press} aria-label={talking ? 'Cut in: the host stops and listens' : 'See the talk again'} style={{ left: `${lampX - 5.5 * (lampS / 0.112)}rem`, top: `${lampY + 1}rem`, width: `${11 * (lampS / 0.112)}rem`, height: `${18 * (lampS / 0.112)}rem`, visibility: come > 0.9 ? undefined : 'hidden' }} />
      {wide && <div className="ho-board" style={{ left: `${post - 4.300}rem`, top: `${T - 9.4}rem`, opacity: on(t, 0.4) }}><Board lines={['समाप्त', 'The end', 'সমাপ্ত']} /></div>}

      <figure className="vo-coach" style={{ left: `${coachX + (1 - come) * 22}rem`, top: `${top}rem`, width: `${cw}rem`, height: `${ch}rem` }} role="img" aria-label="Meera at her window, her book shut. She turns to the lantern on the platform and talks to it.">
        <Coach t={t} cx={220} up={0} pose={{ s: -1, reach: 0 } as Pose} lit={0} buzz={0} count={0} dim={0} gone={wide ? 0 : 1}
          own={{ id: 'ho', cover: '#a92e36', cloth: 'kantha', who: <Meera s={-1} look={go(t, TELL, 0.8)} smile={clamp(0.4 + 0.6 * over)} open={0} sink={1} reach={0} bob={wave(t, 2.4) * 1.8 + (she ? Math.sin(t * 6.4) * 1.4 : 0)} page="End" flip={0} talk={she} /> }} />
      </figure>
      <p className="vo-inv" style={{ left: `${coachX + (1 - come) * 22 + 138 * s}rem`, top: `${top + 378 * s}rem`, width: `${152 * s}rem`, height: `${36 * s}rem`, opacity: come }}>Invented readers, an invented talk.</p>

      {/* the homework: the line two readers saw differently, and two more, each with its reason */}
      <div className="ho-page" style={{ left: `${pageX}rem`, top: `${pageY}rem`, width: `${pageW}rem`, height: `${pageH}rem`, opacity: on(t, 0.5) * (1 - small), translate: `0 ${(1 - on(t, 0.5, 0.8)) * -2 - small * 3}rem`, visibility: small > 0.99 ? 'hidden' : undefined }}>
        <i className="vo-peg" style={{ left: '40%' }} /><i className="vo-peg" style={{ left: '60%' }} />
        <div className="ho-in">
          <p className="ho-of">The Home-Coming<span>Rabindranath Tagore</span></p>
          <div className="ho-line ho-two" style={{ top: '1.8rem', height: `${highH - 0.55}rem` }}>
            <p style={{ backgroundSize: `${on(t, PICK, 0.5) * 100}% 100%`, color: ink(on(t, PICK, 0.5)) }}>{DIFFER.line}</p>
            <div>{DIFFER.notes.map((n, i) => { const u = on(t, NOTE + i * 0.45, 0.7); return (
              <section key={n.who} style={{ background: n.dye, opacity: clamp(u * 3), translate: `${(1 - u) * (i ? 4 : -4)}rem 0`, rotate: `${(i ? 0.9 : -0.9) * (1 + 6 * (1 - u))}deg`, scale: String(1 + 0.05 * says[i]) }}><small>{n.who}</small><b lang={n.lang}>{n.words}</b><q>{n.gloss}</q></section>) })}
            </div>
          </div>
          {PICKS.map((p, i) => {
            const at = REST + i * EACH, u = on(t, at, 0.4), dim = 1 - 0.55 * on(t, TELL, 0.6) * (1 - over)
            return (
              <div key={i} className="ho-line" style={{ top: `${1.7 + highH + i * lowH}rem`, height: `${lowH - 0.3}rem`, opacity: dim }}>
                <p style={{ backgroundSize: `${u * 100}% 100%`, color: ink(u) }}>{wide ? p.line : p.short}</p>
                <span style={{ opacity: on(t, at + 0.2, 0.35), translate: `${(1 - on(t, at + 0.2, 0.45)) * 1.2}rem 0` }}><svg viewBox="0 0 20 18" aria-hidden="true"><rect x="1" y="1" width="18" height="16" rx="6" fill={p.tie} stroke="#191b2e" strokeOpacity=".5" strokeWidth="1.500" /><path d="M5 4L12 14M10 3L16 12" stroke="#191b2e" strokeOpacity=".45" strokeWidth="2.200" /></svg>{p.ask}</span>
              </div>
            )
          })}
          <p className="ho-made" style={{ opacity: on(t, SAY + 0.2) }}>{MADE}</p>
        </div>
      </div>
      <Plate name="Cowork" did={wide ? 'picks three lines' : 'picks three lines'} lit={on(t, SAY, 0.3)} show={on(t, 0.9) * (1 - small)} style={wide ? { left: `${pageX + pageW - 16.6}rem`, top: `${pageY - 1.55}rem` } : { right: '1.8rem', top: `${pageY - 1.05}rem` }} />

      {/* said before it starts */}
      <p className="ho-tell" style={{ left: `${wide ? 60 : 2.2}rem`, top: `${wide ? talkY + 1.4 : 18.4}rem`, width: `${wide ? W - 5.4 - 60 : W - 4.4}rem`, opacity: on(t, TELL, 0.5) * (1 - on(t, BEGIN - 0.1, 0.3)), rotate: `${1 + (1 - on(t, TELL, 0.6)) * 6}deg` }}>You will be talking with an AI for two minutes at most.</p>

      {/* the talk, and what stays of it */}
      <div className="ho-talk" style={{ left: `${talkX}rem`, top: `${talkY}rem`, width: `${talkW}rem` }}>
        <div className="ho-host" style={{ opacity: on(q, 0.2, 0.4) * (1 - over), scale: String(0.96 + 0.04 * on(q, 0.2, 0.5)), visibility: q > 0 && over < 0.99 ? undefined : 'hidden' }}><em>Host</em><p>{second ? <Said key="b" words={then} h={q - k.b} each={0.2} /> : <><Said words={hello} h={q - 0.45} each={WORD} stop={cut - 0.45} />{q > cut && cut < CUT - 0.2 ? '…' : ''}</>}</p></div>
        <div className="ho-she" style={{ opacity: on(q, k.a - 0.1, 0.25) * (1 - over), visibility: q > k.a - 0.1 && over < 0.99 ? undefined : 'hidden' }}><p>{q > k.c - 0.1 ? <Said key="d" words={last} h={q - k.c} each={0.26} /> : <Said words={first} h={q - k.a} each={0.23} />}</p><Wave len={wide ? 8 : 7} seed={q > k.c - 0.1 ? 23 : 21} high={wide ? 1.5 : 1.1} phase={she ? -t * 16 : 0} /></div>
        {over > 0.003 && (
          <div className="ho-kept" style={{ opacity: over }}>
            {([['Your first words', TALK.first], ['Your last words', TALK.last]] as const).map(([a, b], i) => <div key={a} style={{ rotate: `${[-1.2, 0.9][i] + (1 - on(q, k.d + i * 0.18, 0.7)) * 8}deg`, translate: `0 ${(1 - on(q, k.d + i * 0.18, 0.7)) * 3}rem` }}><small>{a}</small><b>{b}</b></div>)}
            <a className="btn ho-go" href="#voice" style={{ opacity: on(q, k.d + 0.6), translate: `0 ${(1 - on(q, k.d + 0.6, 0.6)) * 1}rem` }}>Leave this at the line</a>
            {wide && <p style={{ opacity: on(q, k.d + 1) }}>Press the lamp to see it again. Press while it talks, and it stops for you.</p>}
          </div>
        )}
      </div>
      <Plate name="Voice Agents" did={wide ? 'talks, and listens' : undefined} lit={on(q, 0.1, 0.3)} show={on(t, BEGIN - 0.5) * (wide ? 1 : come)} style={wide ? { left: `${lampX - 7.8}rem`, top: `${lampY + 19.3}rem` } : { left: '.7rem', top: `${T - 5.3}rem` }} />
    </>
  )
}
