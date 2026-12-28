// For judges: a needle plays the real app, stop by stop, while the page says what to look at and which Sarvam model is at
// work. Touch the phone and it is yours; give it back and the visit goes on. The replies were recorded from Sarvam.
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { chapters as all, type ChapterId, type In, type ModelStep, type Out } from '../guide/chapters'
import { Backdrop } from '../play/Backdrop'
import { isWide, useWide } from '../play/Journey'
import { AppFrame, APP, FRONT } from '../parts/AppFrame'
import { Head } from '../parts/Bar'
import { Phone } from '../parts/Phone'
import { CODE, LIVE } from '../data/links'
import { MODELS } from '../data/models'
import { OPEN, WAITS } from '../data/open'
import { Asleep } from '../parts/Asleep'
import { Board } from '../parts/Board'
import { stepTo } from './route'
import '../parts/walk.css'
import './judges.css'

/** The needle plays only what the live app offers: the host's visit comes when the host is open to everybody. */
const chapters = all.filter((c) => c.id !== 'host' || OPEN.host === 'open')
type Mode = 'before' | 'playing' | 'held' | 'yours' | 'after'
interface Seen { id: ChapterId; run: number; ready: boolean; tell: string; work: Work[] }
interface Work { key: string; name: string; did: string; ms: number; times: number; wall: string }

const WALLS: Record<string, string> = Object.fromEntries(Object.values(MODELS).map((m) => [m.name.replace(' v4 Flash', '').replace(' v4', ''), m.wall]))
/** One reply's steps, with a model that worked on several parts at once told as one. */
function workOf(steps: ModelStep[], n: number): Work[] {
  const out: Work[] = []
  for (const s of steps) {
    const had = out.find((o) => o.name === s.product)
    if (had && steps.length > 4) { had.times++; had.ms = Math.max(had.ms, s.ms); continue }
    out.push({ key: `${n}-${out.length}`, name: s.product, did: s.did, ms: s.ms, times: 1, wall: WALLS[s.product] ?? '#3d4270' })
  }
  return out.map((o) => (o.times > 1 ? { ...o, did: o.name === 'Sarvam Translate' ? 'Translated the page in three parts at once' : o.did } : o))
}

/** The app's own six kinds of book, and what each does after a page (web/src/screens/shelf/kinds.ts). */
const KINDS: [string, string, string][] = [['Novel', 'Take the story somewhere', '#b8323a'], ['Scripture', 'One verse, many readers', '#c98a0b'], ['Textbook', 'A picture of what you missed', '#3f7a4e'], ['Children’s', 'Draw what you saw', '#d2447a'], ['Hindi stories', 'What the line really means', '#1f7f86'], ['Self-help', 'Try it, then tell', '#7a5230']]
/** What Sarvam's models do with one note (web/lib/closely.ts, and the app's own microphone and voice). */
const NOTE: [string, string, string][] = [['Saaras', 'Writes down a note you say', MODELS.saaras.wall], ['Three translate it', 'Mayura, Translate and 105B, side by side', MODELS.mayura.wall], ['Prism', 'Throws out what changes the meaning', MODELS.prism.wall], ['Bulbul', 'Reads it to your friend', MODELS.bulbul.wall]]
/** How a talk with the host is made (web/lib/homework.ts and hostcheck.ts, web/src/stages/done/host). */
const TALK: [string, string, string][] = [['Cowork', 'Picks three lines, with a question at each', '#7a4a9a'], ['Checked first', 'Every quote, word for word', '#3d4270'], ['Voice Agents', 'Talks with you, and listens', '#1d5a63'], ['Back to the line', 'You leave what you said for your circle', '#b8323a']]
/** What has no visit yet, because it is not open in the live app. The timetable says so, and leads to its stop on the ride. */
const COMING = ([['voice', 'In your own voice'], ['host', 'The host']] as const).filter(([k]) => OPEN[k] === 'soon')
const NUMBER = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve']
const halves = Math.round(chapters.reduce((n, c) => n + c.dur + 1, 0) / 30), minutes = `${NUMBER[Math.floor(halves / 2)].toLowerCase()}${halves % 2 ? ' and a half' : ''}`
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`

const QUESTIONS: { q: string; a: string; to: string; go: string }[] = [
  { q: 'Does it work?', a: 'Open any of the 23 books and read to the last page.', to: LIVE, go: 'Open the live app' },
  { q: 'Is Sarvam at its heart?', a: 'One answer, followed through ten steps.', to: '#sarvam', go: 'What Sarvam does' },
  { q: 'Is it useful?', a: 'Books get dropped halfway. This is for getting to the last page.', to: '#life', go: 'The problem' },
  { q: 'Is it original?', a: 'It can say “I’m not sure”. Try to make it wrong.', to: '#fool', go: 'Try to fool it' },
  { q: 'Is it polished?', a: 'The README, the code and every commit.', to: CODE, go: 'Open the code' },
]

export default function Judges({ rest }: { rest: string }) {
  const wide = useWide(), [short, setShort] = useState(false), [mode, setMode] = useState<Mode>(() => (chapters.some((x) => x.id === rest) ? 'held' : 'before')), [sound, setSound] = useState(true)
  const list = useMemo(() => (short ? chapters.filter((c) => c.short) : chapters), [short])
  const [at, setAt] = useState(() => Math.max(0, chapters.findIndex((c) => c.id === rest)))
  const c = list[Math.min(at, list.length - 1)], next = list[at + 1]
  const [, draw] = useReducer((n: number) => n + 1, 0)
  const runs = useRef(new Map<ChapterId, number>()), seen = useRef(new Map<string, Seen>()), wins = useRef(new Map<string, Window>())
  const keyOf = (id: ChapterId) => `${id}-${runs.current.get(id) ?? 0}`
  const stateOf = (id: ChapterId): Seen => { const k = keyOf(id); let s = seen.current.get(k); if (!s) seen.current.set(k, (s = { id, run: 0, ready: false, tell: '', work: [] })); return s }
  const here = stateOf(c.id), key = keyOf(c.id)
  const send = (k: string, m: In) => wins.current.get(k)?.postMessage(m, '*')

  /** Goes to a stop from its beginning. */
  const go = useCallback((i: number, how: Mode = 'playing', of = list) => {
    if (i < 0) return
    if (i >= of.length) { setMode('after'); stepTo('judges', ''); return }
    const id = of[i].id, k = `${id}-${runs.current.get(id) ?? 0}`
    if (seen.current.get(k)?.run) runs.current.set(id, (runs.current.get(id) ?? 0) + 1) // it has been played, so it starts fresh
    setAt(i); setMode(how); stepTo('judges', id)
  }, [list])
  const start = (isShort: boolean) => { const of = isShort ? chapters.filter((x) => x.short) : chapters; setShort(isShort); go(0, 'playing', of) }

  // What the app's window says.
  const live = useRef({ key, mode, at, go }); live.current = { key, mode, at, go }
  const toggle = useRef(() => {})
  useEffect(() => {
    const f = (e: MessageEvent<Out>) => {
      const d = e.data; if (d?.rc !== 1) return
      const k = [...wins.current].find(([, w]) => w === e.source)?.[0], s = k && seen.current.get(k); if (!s) return
      if (d.is === 'ready') s.ready = true
      if (d.is === 'tell') s.tell = d.text
      if (d.is === 'model') s.work = [...s.work, ...workOf(d.steps, s.work.length)]
      if (k === live.current.key) {
        if (d.is === 'took') setMode('yours')
        if (d.is === 'key') { if (d.key === ' ') toggle.current(); else live.current.go(live.current.at + (d.key === 'ArrowRight' ? 1 : -1)) }
        if ((d.is === 'done' || d.is === 'lost') && live.current.mode === 'playing') { const was = k; setTimeout(() => { if (live.current.key === was && live.current.mode === 'playing') live.current.go(live.current.at + 1) }, d.is === 'done' ? 500 : 0) }
      }
      draw()
    }
    addEventListener('message', f)
    // each window is asked until it answers, so it does not matter which of the two was there first
    const ask = setInterval(() => { for (const [k, w] of wins.current) if (!seen.current.get(k)?.ready) w.postMessage({ rc: 1, do: 'hello' } satisfies In, '*') }, 150)
    return () => { removeEventListener('message', f); clearInterval(ask) }
  }, [])

  useEffect(() => {
    if (!here.ready) return
    if (mode === 'playing') { const wait = setTimeout(() => { here.run = 1; send(key, { rc: 1, do: 'sound', on: sound }); send(key, { rc: 1, do: 'play' }) }, here.run ? 0 : 650); return () => clearTimeout(wait) }
    if (mode === 'held') send(key, { rc: 1, do: 'pause' })
    if (mode === 'after') send(key, { rc: 1, do: 'stop' })
  }, [mode, key, here.ready])
  useEffect(() => { send(key, { rc: 1, do: 'sound', on: sound }) }, [sound])

  const back = () => go(at) // from its beginning, with the needle
  toggle.current = () => { if (mode === 'before' || mode === 'after') start(false); else if (mode === 'yours') back(); else setMode(mode === 'playing' ? 'held' : 'playing') }
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest?.('button, a, input, textarea') && e.key === ' ') return
      if (e.key === ' ') { e.preventDefault(); toggle.current() }
      if (e.key === 'ArrowRight') live.current.go(live.current.at + 1)
      if (e.key === 'ArrowLeft') live.current.go(Math.max(0, live.current.at - 1))
    }
    addEventListener('keydown', f); return () => removeEventListener('keydown', f)
  }, [])

  const tall = wide ? 780 : 640, before = mode === 'before', after = mode === 'after'
  const shown: { id: ChapterId; k: string; hash: string; name: string }[] = after ? [] : [c, ...(here.ready && next && !before ? [next] : [])].map((x) => ({ id: x.id, k: keyOf(x.id), hash: x.hash, name: x.station }))
  const day = (!before && !after && !!c.day) || after
  const used = useMemo(() => { const m = new Map<string, number>(); for (const s of seen.current.values()) if (s.run) for (const w of s.work) if (WALLS[w.name]) m.set(w.name, (m.get(w.name) ?? 0) + w.times); return m }, [here.work.length, key, here.run])
  const beside = c.id === 'shelf' ? { title: 'Six kinds of book, six endings', rows: KINDS } : c.id === 'circle' ? { title: 'What Sarvam does with a note', rows: NOTE } : c.id === 'host' ? { title: 'How a talk is made', rows: TALK } : null
  const work = before ? [] : here.work.slice(isWide() ? -4 : -1)

  return (
    <main className="pg jd" data-tone={day ? 'day' : 'night'} data-mode={mode}>
      <Backdrop cam={before ? 0 : after ? 26 : 2 + at * 3} light={before ? 0.1 : after ? 4 : c.light} train={before ? 0.36 : after ? 0.4 : 0.2 + (at / Math.max(1, list.length - 1)) * 0.2} size={wide ? 1 : 0.5} clear />
      <Head here="judges" day={day} />

      <div className="jd-words" key={before ? 'before' : after ? 'after' : c.id}>
        {before && <>
          <h1 className="h2">See the whole app in about {minutes} minutes.</h1>
          <p className="sub">A needle plays the real app, with replies recorded from Sarvam. Touch the phone and it is yours.</p>
          <div className="act">
            <button className="btn" onClick={() => start(false)}><Play />Play all of it</button>
            <button className="btn btn-2" onClick={() => start(true)}>Only one minute</button>
          </div>
          <Asleep />
        </>}
        {after && <>
          <h1 className="h2">Now it is yours.</h1>
          <ol className="jd-five">{QUESTIONS.map((x, i) => <li key={x.q}><a href={x.to} {...(x.to.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}><i>{i + 1}</i><span><b>{x.q}</b><small>{x.a}</small></span><em>{x.go}<Arrow /></em></a></li>)}</ol>
          <Asleep />
        </>}
        {!before && !after && <>
          <h1 className="h2">{c.title}</h1>
          <p className="sub jd-tell" key={here.tell} aria-live="polite">{mode === 'yours' ? 'It is in your hands now. Go anywhere.' : here.tell || c.first}</p>
          {mode === 'yours' && <div className="act"><button className="btn" onClick={back}><Play />Give it back</button><a className="btn btn-2" href="#read">Open any book</a></div>}
        </>}
      </div>

      <div className="jd-stand"><Phone className="jd-phone" tall={tall}>
        {shown.map((x) => <AppFrame key={x.k} seen={x.id === c.id} tall={tall} title={`Reading Circle, the app: ${x.name}`} src={`${APP}?visit=${x.id}${x.hash}`} onFrame={(el) => { if (el?.contentWindow) wins.current.set(x.k, el.contentWindow); else if (!el) wins.current.delete(x.k) }} />)}
        {after && <AppFrame title="Reading Circle, the app" src={`${FRONT}#/`} tall={tall} />}
      </Phone></div>

      {before && wide && (
        <aside className="jd-times" aria-label="The stops">
          <Board lines={[`${NUMBER[chapters.length]} stops`]} />
          <ol>{chapters.map((x, i) => <li key={x.id}><button onClick={() => { setShort(false); go(i, 'playing', chapters) }}><time>{clock(chapters.slice(0, i).reduce((n, y) => n + y.dur + 1, 0))}</time><span>{x.station}</span></button></li>)}</ol>
          {COMING.length > 0 && <div className="jd-soon"><b>{WAITS.short}</b>{COMING.map(([k, name]) => <a key={k} href={`#${k}`}>{name}</a>)}</div>}
        </aside>
      )}
      {!before && !after && beside && wide && (
        <aside className="jd-work jd-kinds" aria-label={beside.title} key={`beside-${c.id}`}>
          <h2>{beside.title}</h2>
          <ol>{beside.rows.map(([n, m, dye], i) => <li key={n} style={{ '--wall': dye, animationDelay: `${0.5 + i * 0.16}s` } as React.CSSProperties}><b>{n}</b><span>{m}</span></li>)}</ol>
        </aside>
      )}
      {!before && !after && !beside && (
        <aside className="jd-work" aria-label="Which Sarvam model is at work">
          {wide && <h2>Sarvam at work</h2>}
          <ol>{work.map((w) => (
            <li key={`${key}-${w.key}`} style={{ '--wall': w.wall } as React.CSSProperties}>
              <b>{w.name}{w.times > 1 && <u>×{w.times}</u>}</b><span>{w.did}</span>{w.ms > 0 && <time>{(w.ms / 1000).toFixed(1)} s</time>}
            </li>))}
            {!work.length && <li className="jd-none"><span>The first call is on its way.</span></li>}
          </ol>
          {wide && <>
            {used.size > 0 && <p className="jd-sum">{[...used].map(([n, k]) => <span key={n} style={{ '--wall': WALLS[n] } as React.CSSProperties}><i />{n.replace('Sarvam ', '')} {k}</span>)}</p>}
            <p className="jd-rec">Sarvam’s replies were recorded on 25 and 26 December, with their real times.</p>
          </>}
        </aside>
      )}

      <nav className="wk-bar" aria-label="Stops of the visit">
        <button className="wk-side" onClick={() => go(Math.max(0, at - 1))} disabled={before || (at === 0 && !after)}><Arrow back />Back</button>
        <button className="wk-play" onClick={() => toggle.current()} aria-pressed={mode === 'playing'}>{mode === 'playing' ? <Pause /> : <Play />}{mode === 'playing' ? 'Pause' : after ? 'Play again' : 'Play'}</button>
        <ol>{list.map((x, i) => (
          <li key={x.id} data-on={(!before && !after && i === at) || undefined} data-past={after || (!before && i < at) || undefined}>
            <button onClick={() => go(i)} aria-current={i === at ? 'step' : undefined} aria-label={`Stop ${i + 1} of ${list.length}: ${x.station}`}>
              <i />{!before && !after && i === at && mode !== 'yours' && <svg viewBox="0 0 36 36" aria-hidden="true" key={key}><circle className="jd-ring" cx="18" cy="18" r="15" pathLength={1} style={{ animationDuration: `${x.dur}s`, animationPlayState: mode === 'playing' && here.run ? 'running' : 'paused' }} /></svg>}
              <span>{x.station}</span>
            </button>
          </li>))}</ol>
        <button className="wk-side jd-sound" onClick={() => setSound(!sound)} aria-pressed={sound}><Sound on={sound} />{sound ? 'Sound on' : 'Sound off'}</button>
        <button className="wk-side" onClick={() => (before ? start(false) : after ? start(false) : go(at + 1))}>Next<Arrow /></button>
      </nav>
    </main>
  )
}
const Play = () => <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.500V16.500L16.500 10Z" fill="currentColor" stroke="currentColor" strokeWidth="1.600" strokeLinejoin="round" /></svg>
const Pause = () => <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4V16M14 4V16" stroke="currentColor" strokeWidth="3.600" strokeLinecap="round" /></svg>
const Arrow = ({ back }: { back?: boolean }) => <svg viewBox="0 0 20 20" aria-hidden="true" style={back ? { rotate: '180deg' } : undefined}><path d="M4 10H15M10.500 5.500L15 10L10.500 14.500" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" /></svg>
const Sound = ({ on }: { on: boolean }) => <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8V12H6L10.500 15.500V4.500L6 8Z" fill="currentColor" stroke="currentColor" strokeWidth="1.400" strokeLinejoin="round" />{on ? <path d="M13.500 7Q15.500 10 13.500 13M16 5Q19 10 16 15" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" /> : <path d="M13.500 8L17.500 12M17.500 8L13.500 12" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" />}</svg>
