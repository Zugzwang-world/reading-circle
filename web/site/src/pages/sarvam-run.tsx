// The eleventh step of "What Sarvam does": every Sarvam product the app uses, as it really ran in our own test. Twelve
// tickets; the one that is lit shows what went in, what came back, how long it took, and the line of code that asks.
import { useEffect, useRef, useState } from 'react'
import { MODELS, stateOf } from '../data/models'
import { WAITS } from '../data/open'
import { RAN, RUN, codeOf, type Ran } from '../data/run'
import { EACH } from '../data/steps'
import { useT } from '../play/Journey'
import { clamp, on } from '../play/time'

const waits = (r: Ran) => r.id in MODELS && stateOf(r.id as keyof typeof MODELS) !== 'open'

function Hear({ sound }: { sound: NonNullable<Ran['sound']> }) {
  const el = useRef<HTMLAudioElement>(null), [plays, set] = useState(false)
  return (
    <button className="btn sr-hear" onClick={() => { const a = el.current!; if (a.paused) { a.currentTime = 0; void a.play().catch(() => {}) } else a.pause() }}>
      <svg viewBox="0 0 20 20" aria-hidden="true">{plays ? <path d="M6 4V16M14 4V16" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" /> : <path d="M6 3.5V16.5L16.5 10Z" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />}</svg>
      {plays ? 'Stop' : sound.says}
      <audio ref={el} src={sound.src} preload="none" onPlay={() => set(true)} onPause={() => set(false)} onEnded={() => set(false)} />
    </button>
  )
}

export function RunStep() {
  const t = useT(), [picked, pick] = useState<number | null>(null)
  const i = picked ?? clamp(Math.floor((t - 0.8) / EACH), 0, RAN.length - 1), r = RAN[i]
  // Left and right are for the steps; up to the reader which ticket they look at.
  const list = useRef<HTMLUListElement>(null)
  useEffect(() => { if (picked === null) return; const f = () => pick(null); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [picked])
  return (
    <div className="wk-step sr-step">
      <div className="wk-left">
        <div className="wk-head">
          <h2 className="h2" style={{ opacity: on(t, 0.05, 0.5), translate: `0 ${(1 - on(t, 0.05, 0.6)) * 0.8}rem` }}>Each of them ran. Here is what it did.</h2>
          <p className="sr-when">Our own test run on Sarvam, {RUN.on}. Tap one.</p>
        </div>
        <ul className="sr-list" ref={list}>
          {RAN.map((x, k) => (
            <li key={x.id} style={{ opacity: on(t, 0.15 + k * 0.05, 0.4), translate: `0 ${(1 - on(t, 0.15 + k * 0.05, 0.5)) * 1.2}rem` }}>
              <button onClick={() => pick(k)} aria-pressed={k === i}>
                <b>{x.name}</b><span>{x.big}<small>{x.unit}</small></span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <section className="wk-lens sr-lens" aria-label={`${r.name} in our test run`} style={{ opacity: on(t, 0, 0.4) }}>
        <header><h3>{r.name}</h3><code>{r.model}</code><span>{RUN.short}</span></header>
        <div className="sr-body" key={r.id}>
          <p className="sr-job">{r.job}</p>
          <p className="sr-big"><b>{r.big}<small>{r.unit === 's' ? 'seconds' : r.unit}</small></b><span>{r.of}</span></p>
          <dl>
            <div><dt>Went in{r.picture && `: ${r.went[0].toLowerCase()}${r.went.slice(1)}`}</dt><dd lang={r.goes}>{r.picture ? <img src={r.picture.src} alt={r.picture.alt} width="720" height="292" /> : r.went}</dd></div>
            <div className="sr-out"><dt>Came back</dt><dd lang={r.comes}>{r.came}</dd></div>
          </dl>
          <div className="sr-acts">
            {r.sound && <Hear sound={r.sound} />}
            <a className="sr-code" href={codeOf(r)} target="_blank" rel="noreferrer"><code>{r.file.split('/').at(-1)}</code> line {r.line}<span className="sr-on">, on GitHub</span></a>
          </div>
          {waits(r) && <p className="sr-wait">{WAITS.short}. It ran on our own computer.</p>}
        </div>
      </section>
    </div>
  )
}

/** One line under a step's lens: how that model did in the run, and where the code is. */
export function RanLine({ r }: { r: Ran }) {
  return (
    <p className="sr-line"><b>{r.big} {r.unit}</b>, {r.of} in our test run of {RUN.short}. <a href={codeOf(r)} target="_blank" rel="noreferrer">The code</a></p>
  )
}
