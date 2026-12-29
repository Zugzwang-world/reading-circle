// For judges: a needle plays the real app, stop by stop, while a guide says what to look at and the page shows which Sarvam
// model is at work. After every stop you try it yourself, open another book or go on. Touch the phone at any time and it is
// yours. The replies were recorded from Sarvam.
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { chapters as all, type Chapter, type ChapterId, type In, type ModelStep, type Out } from '../guide/chapters'
import { Guide } from '../guide/Guide'
import { longer, PEOPLE } from '../data/people'
import { Clip, Quotes } from '../parts/Person'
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
import { Closing } from '../parts/Closing'
import { stepTo } from './route'
import '../parts/walk.css'
import './judges.css'

/** The needle plays only what the live app offers: the host's visit comes when the host is open to everybody. */
const chapters = all.filter((c) => c.id !== 'host' || OPEN.host === 'open')
/** person: somebody who tried this stop speaks. choose: the stop is over, and what comes next is up to the visitor. close: after the last stop, the numbers and the plans, without the guide. */
type Mode = 'before' | 'playing' | 'held' | 'person' | 'choose' | 'yours' | 'close' | 'after'
/** The closing page's own address: #judges/numbers. */
const NUMBERS = 'numbers'
interface Seen { id: ChapterId; run: number; ready: boolean; /** the guide has begun this stop */ begun?: boolean; /** opened for the visitor to try, without the needle */ own?: boolean; work: Work[] }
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
/** How long the choice stays before the tour goes on by itself, in seconds. */
const WAIT = 5
/** The first choice is explained, which takes a little longer. */
const takes = (c: Chapter) => c.dur + longer(PEOPLE[c.id]) + WAIT + (c === chapters[0] ? 6 : 0)
const NUMBER = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve']
const halves = Math.round(chapters.reduce((n, c) => n + takes(c), 0) / 30), minutes = `${NUMBER[Math.floor(halves / 2)].toLowerCase()}${halves % 2 ? ' and a half' : ''}`
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`

const QUESTIONS: { q: string; a: string; to: string; go: string }[] = [
  { q: 'Does it work?', a: 'Open any of the 23 books and read to the last page.', to: LIVE, go: 'Open the live app' },
  { q: 'Is Sarvam at its heart?', a: 'One answer, followed through ten steps, and our real figures.', to: '#sarvam', go: 'What Sarvam does' },
  { q: 'Is it useful?', a: 'Books get dropped halfway. This is for getting to the last page.', to: '#life', go: 'The problem' },
  { q: 'Is it original?', a: 'It can say “I’m not sure”. Try to make it wrong.', to: '#fool', go: 'Try to fool it' },
  { q: 'Is it polished?', a: 'The README, the code and every commit.', to: CODE, go: 'Open the code' },
]

export default function Judges({ rest }: { rest: string }) {
  const wide = useWide(), [short, setShort] = useState(false), [mode, setMode] = useState<Mode>(() => (rest === NUMBERS ? 'close' : chapters.some((x) => x.id === rest) ? 'held' : 'before')), [sound, setSound] = useState(true)
  /** The line under the headline: what the guide is saying, or what to look at while the guide is quiet. */
  const [line, setLine] = useState(''), [part, setPart] = useState<'meet' | 'clip' | 'heard'>('meet'), [paused, setPaused] = useState(false), waits = useRef(paused), [books, setBooks] = useState(0)
  const guide = useRef<Guide>(null); guide.current ??= new Guide(setLine)
  const told = useRef({ choice: false, yours: false }), /** When a hand last moved over the choice: a judge who is about to choose is not hurried. */ moved = useRef(0), full = useRef<HTMLButtonElement>(null)
  const list = useMemo(() => (short ? chapters.filter((c) => c.short) : chapters), [short])
  const [at, setAt] = useState(() => (rest === NUMBERS ? chapters.length - 1 : Math.max(0, chapters.findIndex((c) => c.id === rest))))
  const c = list[Math.min(at, list.length - 1)], next = list[at + 1]
  const [, draw] = useReducer((n: number) => n + 1, 0)
  const runs = useRef(new Map<ChapterId, number>()), seen = useRef(new Map<string, Seen>()), wins = useRef(new Map<string, Window>())
  const keyOf = (id: ChapterId) => `${id}-${runs.current.get(id) ?? 0}`
  const stateOf = (id: ChapterId): Seen => { const k = keyOf(id); let s = seen.current.get(k); if (!s) seen.current.set(k, (s = { id, run: 0, ready: false, work: [] })); return s }
  const here = stateOf(c.id), key = keyOf(c.id)
  const send = (k: string, m: In) => wins.current.get(k)?.postMessage(m, '*')

  /** Goes to a stop from its beginning. */
  const go = useCallback((i: number, how: Mode = 'playing', of = list) => {
    if (i < 0) return
    const g = guide.current!; g.stop(); setLine(''); setPaused(false); setPart('meet'); setBooks(0); moved.current = 0
    if (i >= of.length) { setMode('close'); stepTo('judges', NUMBERS); return }
    const id = of[i].id, k = `${id}-${runs.current.get(id) ?? 0}`
    const had = seen.current.get(k); if (had && (had.run || had.begun || had.own)) runs.current.set(id, (runs.current.get(id) ?? 0) + 1) // it has been played or tried, so it starts fresh
    setAt(i); setMode(how); stepTo('judges', id)
  }, [list])
  const numbers = () => go(list.length)
  /** The very end: the phone is the visitor's, and the guide says goodbye. */
  const finish = () => { const g = guide.current!; g.wake(); g.stop(); setLine(''); setMode('after'); stepTo('judges', ''); g.say('end-a') }
  const forward = () => { if (mode === 'close') finish(); else if (mode !== 'after') go(at + 1) }
  const backward = () => { if (mode === 'after') numbers(); else go(mode === 'close' ? list.length - 1 : Math.max(0, at - 1)) }
  /** The stop again from its beginning, in the visitor's hands. */
  const tryIt = () => { guide.current!.stop(); runs.current.set(c.id, (runs.current.get(c.id) ?? 0) + 1); stateOf(c.id).own = true; setMode('yours') }
  const anotherBook = () => { guide.current!.stop(); setBooks((n) => n + 1); setMode('yours') }
  const start = (isShort: boolean) => { guide.current!.wake(); const of = isShort ? chapters.filter((x) => x.short) : chapters; setShort(isShort); go(0, 'playing', of) }

  // What the app's window says.
  const p = PEOPLE[c.id]; waits.current = paused
  /** The needle is done with a stop. */
  const arrived = () => { if (short) return go(at + 1); setPart(p?.clip ? 'meet' : 'heard'); setMode(p ? 'person' : 'choose') }
  /** Beside a person who gave another lazy answer the phone shows the page of the story, not what the app made of ours. */
  const pageOf = p && c.id === 'weak' ? `page-${key}` : ''
  const live = useRef({ key, mode, at, go, arrived, pageOf, tryIt, forward, backward }); live.current = { key, mode, at, go, arrived, pageOf, tryIt, forward, backward }
  const toggle = useRef(() => {})
  useEffect(() => {
    const f = (e: MessageEvent<Out>) => {
      const d = e.data; if (d?.rc !== 1) return
      const k = [...wins.current].find(([, w]) => w === e.source)?.[0], s = k && seen.current.get(k); if (!s) return
      if (d.is === 'ready') s.ready = true
      if (d.is === 'model') s.work = [...s.work, ...workOf(d.steps, s.work.length)]
      if (k === live.current.pageOf && d.is === 'took') live.current.tryIt()
      if (k === live.current.key) {
        const g = guide.current!
        if (d.is === 'tell') setLine(d.text)
        if (d.is === 'say') g.say(d.id)
        if (d.is === 'hush') void g.over().then(() => send(k, { rc: 1, do: 'quiet' }))
        if (d.is === 'took') setMode('yours')
        if (d.is === 'key') { if (d.key === ' ') toggle.current(); else live.current.go(live.current.at + (d.key === 'ArrowRight' ? 1 : -1)) }
        if ((d.is === 'done' || d.is === 'lost') && live.current.mode === 'playing') { const was = k; setTimeout(() => { if (live.current.key !== was || live.current.mode !== 'playing') return; if (d.is === 'done') live.current.arrived(); else live.current.go(live.current.at + 1) }, d.is === 'done' ? 400 : 0) }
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
    if (mode === 'after' || mode === 'close') send(key, { rc: 1, do: 'stop' })
  }, [mode, key, here.ready])
  useEffect(() => { send(key, { rc: 1, do: 'sound', on: sound }); guide.current!.mute(!sound) }, [sound])

  // The guide begins with the stop, and does not wait for the app to open.
  useEffect(() => {
    const g = guide.current!
    if (mode === 'held') g.hold(true)
    if (mode === 'playing') { g.hold(false); if (!here.begun) { here.begun = true; g.say(`${c.id}-a`) } g.ready([`${c.id}-b`, ...(next ? [`${next.id}-a`] : [])]) }
    if (mode === 'yours') { g.stop(); setLine(''); if (!told.current.yours) { told.current.yours = true; g.say('any-yours') } }
  }, [mode, key])
  // Somebody who tried this stop: the guide introduces them, their clip plays, and the guide sums up what they said.
  useEffect(() => {
    if (mode !== 'person') return
    const g = guide.current!; let here = true
    if (part === 'meet') { if (p?.meet) g.say(p.meet); void g.over().then(() => here && setPart('clip')) }
    if (part === 'clip') setLine('')
    if (part === 'heard') { if (p?.heard) g.say(p.heard); void g.over().then(() => here && setMode('choose')) }
    return () => { here = false }
  }, [mode, part])
  useEffect(() => { if (mode === 'person' || mode === 'choose') guide.current!.hold(paused) }, [paused])
  // Then it is up to the visitor. If nobody touches anything, the tour goes on by itself.
  useEffect(() => {
    if (mode !== 'choose') return
    const g = guide.current!; let here = true, left = WAIT * 1000, was = 0, clock = 0
    if (p) g.say('any-next'); else if (!told.current.choice) { told.current.choice = true; g.say('any-choice') }
    void g.over().then(() => {
      if (!here) return
      was = performance.now()
      clock = window.setInterval(() => {
        const t = performance.now()
        if (!waits.current && t - moved.current > (moved.current ? 4000 : 0)) left -= t - was
        was = t; full.current?.style.setProperty('--full', String(1 - left / (WAIT * 1000)))
        if (left <= 0) live.current.go(live.current.at + 1)
      }, 100)
    })
    return () => { here = false; clearInterval(clock) }
  }, [mode, key])
  // Its address was typed, or followed, while this page was open.
  useEffect(() => { if (rest === NUMBERS && live.current.mode !== 'close') numbers() }, [rest])
  // Nobody is looking: it waits.
  useEffect(() => {
    const f = () => { if (!document.hidden) return; const m = live.current.mode; if (m === 'playing') setMode('held'); if (m === 'person' || m === 'choose') setPaused(true) }
    document.addEventListener('visibilitychange', f); return () => { document.removeEventListener('visibilitychange', f); guide.current!.stop() }
  }, [])

  const back = () => go(at) // from its beginning, with the needle
  toggle.current = () => { if (mode === 'before' || mode === 'after' || mode === 'close') start(false); else if (mode === 'yours') back(); else if (mode === 'person' || mode === 'choose') setPaused(!paused); else { guide.current!.wake(); setMode(mode === 'playing' ? 'held' : 'playing') } }
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest?.('button, a, input, textarea') && e.key === ' ') return
      if (e.key === ' ' && live.current.mode !== 'close') { e.preventDefault(); toggle.current() } // there it scrolls
      if (e.key === 'ArrowRight') live.current.forward()
      if (e.key === 'ArrowLeft') live.current.backward()
    }
    addEventListener('keydown', f); return () => removeEventListener('keydown', f)
  }, [])

  const tall = wide ? 780 : 640, before = mode === 'before', after = mode === 'after', close = mode === 'close', ended = after || close
  const showsBooks = mode === 'yours' && books > 0, speaking = !!p && (mode === 'person' || mode === 'choose'), front = showsBooks ? `books-${books}` : speaking && pageOf ? pageOf : key
  const shown: { k: string; src: string; name: string }[] = ended ? [] : [c, ...(here.ready && next && !before && mode !== 'yours' ? [next] : [])].map((x) => ({ k: keyOf(x.id), src: `${APP}?visit=${x.id}${stateOf(x.id).own ? '&yours' : ''}${x.hash}`, name: x.station }))
  if (showsBooks) { if (!seen.current.has(front)) seen.current.set(front, { id: 'shelf', run: 0, ready: false, own: true, work: [] }); shown.push({ k: front, src: `${APP}?visit=shelf&yours#/`, name: 'all books' }) }
  if (pageOf && !before && !ended && mode !== 'yours') { if (!seen.current.has(pageOf)) seen.current.set(pageOf, { id: 'weak', run: 0, ready: false, work: [] }); shown.push({ k: pageOf, src: `${APP}?visit=weak#/read/home-coming/s1?stage=read`, name: 'the page' }) }
  const speaks = !!p && ((mode === 'person' && part !== 'meet') || mode === 'choose'), running = (mode === 'playing' || mode === 'person' || mode === 'choose') && !paused
  useEffect(() => { for (const k of wins.current.keys()) send(k, { rc: 1, do: 'person', on: speaking }) }, [speaking, key])
  const day = (!before && !ended && !!c.day) || ended
  const used = useMemo(() => { const m = new Map<string, number>(); for (const s of seen.current.values()) if (s.run) for (const w of s.work) if (WALLS[w.name]) m.set(w.name, (m.get(w.name) ?? 0) + w.times); return m }, [here.work.length, key, here.run])
  const beside = c.id === 'shelf' ? { title: 'Six kinds of book, six endings', rows: KINDS } : c.id === 'circle' ? { title: 'What Sarvam does with a note', rows: NOTE } : c.id === 'host' ? { title: 'How a talk is made', rows: TALK } : null
  const work = before ? [] : here.work.slice(isWide() ? -4 : -1)

  return (
    <main className="pg jd" data-tone={day ? 'day' : 'night'} data-mode={mode}>
      <Backdrop cam={before ? 0 : close ? 32 : after ? 35 : 2 + at * 3} light={before ? 0.1 : ended ? 4 : c.light} train={before ? 0.36 : close ? (wide ? 0.255 : 0.3) : after ? 0.4 : 0.2 + (at / Math.max(1, list.length - 1)) * 0.2} size={wide ? 1 : 0.5} clear />
      <Head here="judges" day={day} />

      {close && <Closing act={<button className="btn" onClick={finish}>Now it is yours<Arrow /></button>} />}
      {!close && <div className="jd-words" key={before ? 'before' : after ? 'after' : c.id}>
        {before && <>
          <h1 className="h2">See the whole app in about {minutes} minutes.</h1>
          <p className="sub">A guide talks you through it while a needle plays the real app, with replies recorded from Sarvam. It sounds best with your sound on.</p>
          <div className="act">
            <button className="btn" onClick={() => start(false)}><Play />Play all of it</button>
            <button className="btn btn-2" onClick={() => start(true)}>Only one minute</button>
            <button className="jd-straight" onClick={numbers}>Or go straight to the numbers</button>
          </div>
          <Asleep />
        </>}
        {after && <>
          <h1 className="h2">Now it is yours.</h1>
          {line && <p className="sub jd-tell" key={line} aria-live="polite">{line}</p>}
          <ol className="jd-five">{QUESTIONS.map((x, i) => <li key={x.q}><a href={x.to} {...(x.to.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}><i>{i + 1}</i><span><b>{x.q}</b><small>{x.a}</small></span><em>{x.go}<Arrow /></em></a></li>)}</ol>
          <Asleep />
        </>}
        {!before && !ended && <>
          {speaks ? <Quotes p={p} /> : <h1 className="h2">{showsBooks ? 'Pick any of the 23.' : c.title}</h1>}
          <p className="sub jd-tell" key={line} aria-live="polite">{line || (mode === 'yours' ? 'It is in your hands now. Go anywhere.' : mode === 'held' ? c.first : '')}</p>
          {mode === 'yours' && <div className="act"><button className="btn" onClick={back}><Play />Give it back</button><button className="btn btn-2" onClick={() => go(at + 1)}>Go on<Arrow /></button></div>}
          {mode === 'choose' && <div className="act jd-choice" onPointerMove={(e) => { if (e.movementX || e.movementY) moved.current = performance.now() }} onFocus={() => { moved.current = performance.now() }}>
            <button className="btn" onClick={tryIt}><Hand />Try it yourself</button>
            <button className="btn btn-2" onClick={anotherBook}>Another book</button>
            <button className="btn btn-2 jd-on" ref={full} onClick={() => go(at + 1)}>Go on<Arrow /></button>
          </div>}
        </>}
      </div>}

      <div className="jd-stand"><Phone className="jd-phone" tall={tall}>
        {shown.map((x) => <AppFrame key={x.k} seen={x.k === front} tall={tall} title={`Reading Circle, the app: ${x.name}`} src={x.src} onFrame={(el) => { if (el?.contentWindow) wins.current.set(x.k, el.contentWindow); else if (!el) wins.current.delete(x.k) }} />)}
        {after && <AppFrame title="Reading Circle, the app" src={`${FRONT}#/`} tall={tall} />}
      </Phone></div>

      {before && wide && (
        <aside className="jd-times" aria-label="The stops">
          <Board lines={[`${NUMBER[chapters.length]} stops`]} />
          <ol>{chapters.map((x, i) => <li key={x.id}><button onClick={() => { guide.current!.wake(); setShort(false); go(i, 'playing', chapters) }}><time>{clock(chapters.slice(0, i).reduce((n, y) => n + takes(y), 0))}</time><span>{x.station}</span></button></li>)}</ol>
          {COMING.length > 0 && <div className="jd-soon"><b>{WAITS.short}</b>{COMING.map(([k, name]) => <a key={k} href={`#${k}`}>{name}</a>)}</div>}
        </aside>
      )}
      {!before && !ended && p?.clip && (mode === 'person' || mode === 'choose') && (
        <aside className="jd-person" aria-label="Somebody who tried it" key={`person-${key}`}>
          <Clip p={p} on={mode === 'person' && part === 'clip' && !paused} sound={sound} onOver={() => { if (live.current.mode === 'person') setPart('heard') }} onWatch={(open) => { setPaused(open); if (open) setPart('heard') }} />
        </aside>
      )}
      {!before && !ended && !speaking && !showsBooks && beside && wide && (
        <aside className="jd-work jd-kinds" aria-label={beside.title} key={`beside-${c.id}`}>
          <h2>{beside.title}</h2>
          <ol>{beside.rows.map(([n, m, dye], i) => <li key={n} style={{ '--wall': dye, animationDelay: `${0.5 + i * 0.16}s` } as React.CSSProperties}><b>{n}</b><span>{m}</span></li>)}</ol>
        </aside>
      )}
      {!before && !ended && !speaking && !showsBooks && !beside && (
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
        <button className="wk-side" onClick={backward} disabled={before || (at === 0 && !ended)}><Arrow back />Back</button>
        <button className="wk-play" onClick={() => toggle.current()} aria-pressed={running}>{running ? <Pause /> : <Play />}{running ? 'Pause' : ended ? 'Play again' : 'Play'}</button>
        <ol>{list.map((x, i) => (
          <li key={x.id} data-on={(!before && !ended && i === at) || undefined} data-past={ended || (!before && i < at) || undefined}>
            <button onClick={() => { guide.current!.wake(); go(i) }} aria-current={i === at ? 'step' : undefined} aria-label={`Stop ${i + 1} of ${list.length}: ${x.station}`}>
              <i />{!before && !ended && i === at && mode !== 'yours' && <svg viewBox="0 0 36 36" aria-hidden="true" key={key}><circle className="jd-ring" cx="18" cy="18" r="15" pathLength={1} style={{ animationDuration: `${x.dur}s`, animationPlayState: mode === 'playing' && here.begun ? 'running' : 'paused' }} /></svg>}
              <span>{x.station}</span>
            </button>
          </li>))}</ol>
        <button className="wk-side jd-sound" onClick={() => setSound(!sound)} aria-pressed={sound}><Sound on={sound} />{sound ? 'Sound on' : 'Sound off'}</button>
        <button className="wk-side" onClick={() => { guide.current!.wake(); if (before) start(false); else forward() }} disabled={after}>Next<Arrow /></button>
      </nav>
    </main>
  )
}
const Play = () => <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.500V16.500L16.500 10Z" fill="currentColor" stroke="currentColor" strokeWidth="1.600" strokeLinejoin="round" /></svg>
const Hand = () => <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 10.500V4.200a1.300 1.300 0 0 1 2.600 0V9V7.800a1.300 1.300 0 0 1 2.600 0V9.300a1.300 1.300 0 0 1 2.500 0V13c0 3-1.700 5-4.700 5c-2.500 0-3.800-1.200-5-3.300L3.300 11.900c-.7-1.300 1-2.400 2-1.300Z" fill="none" stroke="currentColor" strokeWidth="1.700" strokeLinejoin="round" strokeLinecap="round" /></svg>
const Pause = () => <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4V16M14 4V16" stroke="currentColor" strokeWidth="3.600" strokeLinecap="round" /></svg>
const Arrow = ({ back }: { back?: boolean }) => <svg viewBox="0 0 20 20" aria-hidden="true" style={back ? { rotate: '180deg' } : undefined}><path d="M4 10H15M10.500 5.500L15 10L10.500 14.500" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" /></svg>
const Sound = ({ on }: { on: boolean }) => <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8V12H6L10.500 15.500V4.500L6 8Z" fill="currentColor" stroke="currentColor" strokeWidth="1.400" strokeLinejoin="round" />{on ? <path d="M13.500 7Q15.500 10 13.500 13M16 5Q19 10 16 15" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" /> : <path d="M13.500 8L17.500 12M17.500 8L13.500 12" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" />}</svg>
