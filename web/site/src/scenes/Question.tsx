// The one thing you do in the app, done here: pick an answer, and watch the thread look for the line that backs it.
// By itself the first answer is picked at 2.6 s. Picking any slip plays its run again from that moment.
import { useState, type CSSProperties } from 'react'
import { AppAsk, AppFound } from '../parts/app'
import { Phone, Screen, Tap } from '../parts/Phone'
import { home } from '../data/story'
import { useT, useWide } from '../play/Journey'
import { clamp, glide, on, reduced, wave } from '../play/time'
import { Slip, Tag, type Answer } from './question-bits'
import { along, draw, useRoom, type Curve } from './question-room'
import './question.css'

const answers: Answer[] = [
  { said: 'भाई समेत लट्ठा लुढ़का दो!', gloss: 'Roll the log, brother and all!', verdict: home.answers[0].verdict, word: 'Yes', dye: '#35693f', next: 'Take the story somewhere', label: 'Answer in Hindi: roll the log, brother and all' },
  { said: home.answers[1].said, verdict: home.answers[1].verdict, word: 'Not quite', dye: '#a82c35', next: 'Try again', label: 'Answer: he told them to go home' },
  { said: home.answers[2].said, verdict: home.answers[2].verdict, word: 'Not sure', dye: '#2b3582', next: 'Take the story somewhere', label: 'Answer: something with the log, I think' },
]
const AUTO = 2.6, ARRIVE = 1.1, FOUND = 2.4, PACE = 1.2, TAG = FOUND + 2.9 / PACE

export default function Question() {
  const t = useT(), wide = useWide(), { W, H } = useRoom()
  const [chosen, setChosen] = useState<{ i: number; at: number; over: number | null } | null>(null)
  const run = chosen && t >= chosen.at - 0.001 ? chosen : t >= AUTO ? { i: 0, at: AUTO, over: null } : null
  const since = run ? t - run.at : -1, i = run?.i ?? 0, a = answers[i]
  const pick = (k: number) => setChosen({ i: k, at: reduced() ? t - 30 : t, over: run && since > FOUND ? run.i : null })

  // where everything stands, in rem
  const T = H * 0.88, extra = clamp(T - 47.3, 0, 20)
  const pw = wide ? clamp((T - 4.4) / 1.933, 21.5, 26) : 14.4
  const ph = pw * (wide ? 1.933 : 36.5 / 26)
  const px = wide ? W - 6.8 - pw : 0.4, py = wide ? T + 0.7 - ph : T + 0.3 - ph
  const sw = wide ? 28.5 : (W - 2.7 - 1) / 3, sh = wide ? 5.85 + extra * 0.08 : 6.7
  const stop = wide ? 22.2 + extra * 0.38 : 13.4
  const slips = [0, 1, 2].map((k) => (wide ? { x: [6, 8.6, 6.8][k], y: stop + k * (sh + 0.62 + extra * 0.05), turn: [-1.7, 1.1, -0.8][k] } : { x: 1.35 + k * (sw + 0.5), y: stop + [0, 0.25, 0.05][k], turn: [-1.8, 1, -0.9][k] }))
  const knot = wide ? { x: (37.8 + px) / 2, y: stop + 1.1 } : { x: (px + pw + W) / 2, y: 23.6 }
  const tw = wide ? Math.min(20.5, px - 39.6) : W - (px + pw) - 0.9, th = wide ? 10.2 : 8.9

  // the thread: from the slip's tail into the phone, with a knot where the verdict is hung
  const entry = wide ? { x: px + 0.4, y: py + (0.75 + 32.5) * (pw / 26) } : { x: px + pw - 0.4, y: knot.y + 0.6 }
  const waiting: Curve = wide ? [knot, { x: knot.x + 6, y: knot.y }, { x: px - 6.5, y: entry.y }, entry] : [knot, { x: knot.x - 1, y: knot.y }, { x: entry.x + 1.4, y: entry.y }, entry]
  const from = (k: number): Curve => {
    const s = slips[k]
    if (wide) { const tail = { x: s.x + sw + 1.2, y: s.y + sh / 2 + 0.2 }; return [tail, { x: tail.x + 6, y: tail.y }, { x: knot.x - 7, y: knot.y }, knot] }
    const tail = { x: s.x + sw / 2 - 0.15, y: s.y + sh + 0.85 }, end = { x: clamp(tail.x, px + 3, px + pw - 3), y: py + 0.5 }
    return [tail, { x: tail.x, y: tail.y + 1 }, { x: end.x, y: end.y - 1.4 }, end]
  }
  const way = wide ? [from(i), waiting] : [from(i)]

  const pulled = run ? glide((since - 0.1) / 0.75) : 0
  const flight = run ? glide((since - 0.3) / 0.85) : 0, flying = run !== null && since > 0.3 && flight < 1
  const stamp = run ? on(since, TAG, 0.45) : 0
  const tFound = (since - FOUND) * PACE
  const tAsk = !run ? Math.min(t, 1.5) : since < ARRIVE ? 2.6 - (ARRIVE - since) : 2.6 + (since - ARRIVE) * 1.35
  const found = (k: number, at: number) => <AppFound t={at} said={answers[k].said} verdict={answers[k].verdict} next={answers[k].next} loose={k > 0} />
  const more = run ? on(since, 5.6, 0.6) : 0

  const at = flying ? along(way, flight) : null, s = slips[i], near = clamp(flight * 2.2)
  const ghost = at && { x: (s.x + sw / 2) * (1 - near) + at.x * near, y: (s.y + sh / 2) * (1 - near) + at.y * near }

  return (
    <>
      <div className="wd qu-w">
        <h2 className="h2 qu-h">{['One question.', 'Out loud.'].map((l, k) => <span key={l} style={{ opacity: on(t, 0.15 + k * 0.3, 0.5), translate: `0 ${(1 - on(t, 0.15 + k * 0.3, 0.8)) * 1.4}rem` }}>{l}</span>)}</h2>
        <p className="sub" style={{ opacity: on(t, 0.7) }}>Pick an answer and watch the thread look for the line.</p>
      </div>

      <svg className="qu-thread" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {/* the thread waits, its loose end hanging from the knot */}
        <path className="qu-cord" d={draw([waiting])} pathLength={1} strokeDasharray={`${on(t, 0.8, 0.9)} 2`} />
        {!run && <path className="qu-cord" d={`M${knot.x} ${knot.y}q-2.200 .3 -2.600 2.600q-.2 1.400 -1.400 1.300`} opacity={on(t, 1.4)} />}
        {run && <path className="qu-cord" d={draw([from(i)])} pathLength={1} strokeDasharray={`${pulled} 2`} />}
        {(!run || since < 0.9) && <circle cx={knot.x} cy={knot.y} r=".6" className="qu-knot" opacity={on(t, 1.4)} />}
        {run && since >= 0.9 && <g transform={`translate(${knot.x} ${knot.y}) scale(${0.052 * on(since, 0.9, 0.35) + 0.01})`}><rect x="-11" y="-10" width="22" height="20" rx="8" fill="#f2b01e" stroke="#b97a00" strokeWidth="1.600" /><path d="M-8 -6L2 9M-2 -9L8 6" stroke="#b97a00" strokeWidth="2.400" strokeLinecap="round" /></g>}
      </svg>

      <div className="qu-slips" role="group" aria-label="Three answers a reader might give">
        {answers.map((b, k) => {
          const g = slips[k], mine = run?.i === k, in0 = on(t, 0.95 + k * 0.18, 0.55)
          const nudge = !mine && run ? Math.sin(Math.PI * clamp((since - 5.7 - k * 0.14) / 0.6)) : 0
          return (
            <button key={k} type="button" className={`qu-slip ${wide ? '' : 'qu-narrow'}`} aria-pressed={mine} aria-label={b.label} onClick={() => pick(k)}
              style={{ left: `${g.x}rem`, top: `${g.y}rem`, width: `${sw}rem`, height: `${sh}rem`, opacity: in0, transform: `translate(${(1 - in0) * (wide ? -5 : 0)}rem, ${(1 - in0) * (wide ? 0 : 2) - nudge * 0.4}rem) rotate(${g.turn}deg)` }}>
              <Slip a={b} i={k} w={sw} h={sh} narrow={!wide} picked={mine} playing={mine ? clamp((since - 0.05) / 1.2) : 0} t={t} />
              {!chosen && k === 0 && <Tap x={wide ? 2.650 : 3} y={wide ? 2.6 : 4.4} at={(t - AUTO + 0.32) / 0.8} />}
            </button>
          )
        })}
      </div>

      {ghost && (
        <div className={`qu-slip qu-ghost ${wide ? '' : 'qu-narrow'}`} aria-hidden="true" style={{ left: `${ghost.x - sw / 2}rem`, top: `${ghost.y - sh / 2}rem`, width: `${sw}rem`, height: `${sh}rem`, scale: String(1 - flight * 0.86), rotate: `${s.turn * (1 - flight)}deg`, opacity: 1 - clamp((flight - 0.75) / 0.25) }}>
          <Slip a={a} i={i} w={sw} h={sh} narrow={!wide} picked playing={clamp((since - 0.05) / 1.2)} t={t} />
        </div>
      )}

      <div className={`qu-phone ${wide ? '' : 'qu-small'}`} style={{ left: `${px}rem`, top: `${py}rem`, opacity: on(t, 0.4, 0.7), translate: `0 ${(1 - on(t, 0.4, 1)) * 4}rem` }}>
        <Phone w={pw} tall={wide ? 780 : 560} label={`The app asks: ${home.question} ${run ? `The reader answers, the line of the book is shown, and the app says: ${a.verdict}` : ''}`}>
          <Screen><AppAsk t={tAsk} said={a.said} /></Screen>
          {run && run.over !== null && <Screen show={1 - on(since, 0, 0.3)}><div className="qu-fill">{found(run.over, 9)}</div></Screen>}
          {run && <Screen show={on(since, FOUND, 0.35)}><div className="qu-fill">{found(i, tFound)}</div></Screen>}
        </Phone>
      </div>

      {run && stamp > 0 && (
        <div className="qu-tag" style={{ left: `${knot.x - tw / 2}rem`, top: `${knot.y - 0.2}rem`, opacity: clamp(stamp * 2.5), transformOrigin: `${tw / 2}rem 0`, rotate: `${(1 - on(since, TAG, 0.9)) * -9 + wave(t, 5.2) * 0.8}deg`, scale: String(1 + (1 - stamp) * 0.22) }}>
          <Tag word={a.word} dye={a.dye} w={tw} h={th} narrow={!wide} />
        </div>
      )}
      <p className="qu-sr" role="status">{run && since >= TAG ? a.verdict : ''}</p>

      <p className="qu-rest" style={{ '--x': `${wide ? px - 24.4 : px + pw + 0.4}rem`, '--y': `${wide ? knot.y - 8.6 : 35.2}rem`, '--w': `${wide ? 20 : W - px - pw - 0.9}rem`, opacity: on(t, 8.3, 0.6) } as CSSProperties}>When it can’t be sure, it says so.</p>
      {run && more > 0 && (
        <p className={`qu-try ${wide ? '' : 'qu-narrow'}`} style={{ opacity: more, left: wide ? `${knot.x - 5}rem` : `${slips[i === 2 ? 0 : 2].x + sw / 2 - 4}rem`, top: wide ? `${knot.y + 13}rem` : `${stop + sh + 0.4}rem` }}>
          <svg viewBox="0 0 30 20" aria-hidden="true"><path d={wide ? 'M28 12C20 12 12 11 3 10M8.500 5L2.500 10L8 15.500' : 'M27 17C16 19 7 14 7 3M2.500 8L7 2.500L12 7.500'} /></svg>Try another
        </p>
      )}
    </>
  )
}
