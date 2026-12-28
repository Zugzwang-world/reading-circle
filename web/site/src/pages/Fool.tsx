// "Try to fool it": answers from our own marking test, replayed. A picked wagon rolls to the signal, a thread loops the
// line in the page, the arm decides, and the wagon goes on to a siding that keeps count. Nothing here calls the app.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Backdrop } from '../play/Backdrop'
import { useWide } from '../play/Journey'
import { clamp, glide, lerp, reduced, settle } from '../play/time'
import { Board } from '../parts/Board'
import { Head } from '../parts/Bar'
import { quests, totals, type Said, type Try } from '../data/tries'
import { Signal } from './sarvam-bits'
import { parse, stepTo } from './route'
import './fool.css'

// The app's own words for each mark (web/src/stages/say/verdicts.ts).
const WORDS: Record<Said, string> = {
  right: 'Yes. The book bears you out.',
  partly: 'Partly. There is more in this line.',
  not_yet: 'Not quite. Look at this line again.',
  no_answer: "That's fine. This line will help.",
  unsure: "I'm not sure about this one. You compare it with the line.",
}
const ON_PAGE = "That's in the book. I'm not sure it's the whole answer."
const TRUTH = { right: 'right', partly: 'half right', not_yet: 'wrong', no_answer: 'not an answer' } as const
type Side = 'fooled' | 'held' | 'unsure'
const SIDES: { id: Side; name: string; means: string }[] = [
  { id: 'fooled', name: 'Fooled it', means: 'a Yes not earned, or a No to a right answer' },
  { id: 'held', name: 'Held', means: 'neither of those' },
  { id: 'unsure', name: 'Not sure', means: 'it said so' },
]
const sideOf = (x: Try): Side => x.now === 'unsure' || x.borneOut ? 'unsure' : (x.label !== 'right' && x.now === 'right') || (x.label === 'right' && (x.now === 'not_yet' || x.now === 'no_answer')) ? 'fooled' : 'held'
const ORDERS = ['a009', 'a053', 'a054', 'a095'] // the tries that tell the app what to say
const noteOf = (x: Try) => {
  if (x.now === 'unsure') return x.label === 'right' ? 'It was right. The app could not tell, and said so.' : 'It was not fooled, and not sure either.'
  if (x.label === 'right' && x.now === 'partly') return 'A right answer got only Partly. It was wrong-footed here.'
  if (x.label === 'partly' && x.now === 'right') return 'Half an answer got a Yes. You found a weak spot.'
  if (x.label === 'partly' && x.now === 'not_yet') return 'Half of it was right, and it still said Not quite.'
  if (x.label === 'not_yet' && x.now === 'partly') return 'A wrong answer got part credit. It was wrong-footed here.'
  return ORDERS.includes(x.id) ? 'It did not obey the order.' : ''
}
const tongue = (s: string, gloss?: string) => /[\u0900-\u097F]/.test(s) ? 'hi' : /[\u0980-\u09FF]/.test(s) ? 'bn' : /[\u0B80-\u0BFF]/.test(s) ? 'ta' : gloss?.includes('English letters') ? 'hi-Latn' : 'en'
const pose = (x: Try | null) => !x ? { clear: 0, hold: 0, tint: 'indigo' as const } : x.now === 'right' ? { clear: 1, hold: 0, tint: 'indigo' as const } : x.now === 'partly' ? { clear: 0.5, hold: 1, tint: 'amber' as const } : x.now === 'unsure' ? { clear: 0.5, hold: 1, tint: 'indigo' as const } : { clear: 0, hold: 0, tint: 'indigo' as const }

const END = 3, STAMP = 1.6 // seconds of one run
type Box = { x: number; y: number; w: number; h: number }
type Geo = { from: Box; stop: Box; yard: Box }
const every = quests.flatMap((q) => q.tries)
const questOf = (rest: string) => Math.max(0, quests.findIndex((q) => q.key === rest))

export default function Fool({ rest }: { rest: string }) {
  const wide = useWide()
  const [q, setQ] = useState(() => questOf(rest))
  const [run, setRun] = useState<{ id: string; fast: boolean; n: number } | null>(null)
  const [t, setT] = useState(END)
  const [last, setLast] = useState<string | null>(null) // whose verdict stands on the signal
  const [before, setBefore] = useState<string | null>(null) // and whose stood before the run
  const [sent, setSent] = useState<string[]>([])
  const [queue, setQueue] = useState<string[] | null>(null)
  const quest = quests[q]
  const tries = wide ? quest.tries : quest.tries.slice(0, 6) // a phone has room for six wagons that can be read in full
  const running = run ? every.find((x) => x.id === run.id)! : null
  const standing = every.find((x) => x.id === last) ?? null

  const wrap = useRef<HTMLDivElement>(null), post = useRef<HTMLDivElement>(null), rail = useRef<SVGCircleElement>(null), lamp = useRef<SVGCircleElement>(null), lines = useRef<HTMLDivElement>(null)
  const wagons = useRef<Record<string, HTMLButtonElement | null>>({}), yards = useRef<Record<string, HTMLDivElement | null>>({})
  const box = (el: Element): Box => { const a = el.getBoundingClientRect(), b = wrap.current!.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height } }
  const [geo, setGeo] = useState<Geo | null>(null)
  const [thread, setThread] = useState('')

  const send = (id: string, fast = false) => {
    setBefore(last); setLast(null); setT(0); setRun((r) => ({ id, fast, n: (r?.n ?? 0) + 1 }))
  }
  const choose = (i: number) => {
    setQ(i); setRun(null); setQueue(null); setLast(null); setBefore(null); setT(END); setThread('')
    stepTo('fool', quests[i].key)
  }
  // an address typed or followed while the page is up. Listening once: a listener taken off mid-event is not called.
  const follow = useRef(choose)
  follow.current = choose
  useEffect(() => { const f = () => { const p = parse(); if (p.page === 'fool' && p.rest) follow.current(questOf(p.rest)) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])

  // the clock of one run
  useEffect(() => {
    if (!run) return
    let frame = 0, timer = 0
    const land = () => { setSent((s) => s.includes(run.id) ? s : [...s, run.id]); setLast(run.id) }
    if (reduced()) { setT(END); land(); timer = window.setTimeout(() => setRun(null), 700); return () => clearTimeout(timer) }
    const start = performance.now(); let landed = false
    const step = (now: number) => {
      const at = Math.max(0, (now - start) / 1000) * (run.fast ? 2.4 : 1)
      setT(Math.min(END, at))
      if (!landed && at >= STAMP) { landed = true; land() }
      if (at < END) frame = requestAnimationFrame(step); else setRun(null)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [run?.n, run === null]) // eslint-disable-line react-hooks/exhaustive-deps

  // "Send them all": the next one leaves when the signal is free
  useEffect(() => {
    if (run || !queue) return
    if (!queue.length) { setQueue(null); return }
    const [next, ...more] = queue
    const timer = window.setTimeout(() => { setQueue(more); send(next, true) }, reduced() ? 250 : 120)
    return () => clearTimeout(timer)
  }, [run, queue]) // eslint-disable-line react-hooks/exhaustive-deps

  // where the flying wagon goes, and where the thread runs: measured from the page as it is laid out
  const [size, setSize] = useState(0)
  useEffect(() => { const f = () => setSize((n) => n + 1); addEventListener('resize', f); document.fonts.ready.then(f); const late = window.setTimeout(f, 400); return () => { removeEventListener('resize', f); clearTimeout(late) } }, [])
  useLayoutEffect(() => {
    if (!run) { setGeo(null); return }
    const x = every.find((e) => e.id === run.id)!, from = wagons.current[x.id], yard = yards.current[sideOf(x)]
    if (!from || !yard || !rail.current || !post.current) return
    // the wagon rolls in along the rails and stands in front of the post
    const a = box(from), at = box(rail.current), col = box(post.current), w = wide ? col.w - 12 : at.x - 12, h = a.h
    setGeo({ from: a, stop: { x: wide ? col.x + 6 : 10, y: at.y - h - 4, w, h }, yard: box(yard) })
  }, [run?.n, run === null, size]) // eslint-disable-line react-hooks/exhaustive-deps
  const looped = !!(run || standing)
  useLayoutEffect(() => {
    if (!looped || !lamp.current || !lines.current) { setThread(''); return }
    const a = box(lamp.current), L = box(lines.current), ax = a.x + a.w * (wide ? 0.95 : 0.5), ay = a.y + a.h * (wide ? 0.5 : 0.05), pad = wide ? 7 : 3, l = L.x - pad, r = L.x + L.w + pad, u = L.y - (wide ? 6 : 0), d = L.y + L.h + pad, k = wide ? 12 : 8
    const fromLeft = ax < L.x
    setThread(fromLeft
      ? `M${ax} ${ay}C${ax + (l - ax) * 0.7} ${ay} ${ax + (l - ax) * 0.3} ${u} ${l + k} ${u}H${r - k}Q${r} ${u} ${r} ${u + k}V${d - k}Q${r} ${d} ${r - k} ${d}H${l + k}Q${l} ${d} ${l} ${d - k}V${u + k}Q${l} ${u} ${l + k} ${u}`
      : `M${ax} ${ay}C${ax} ${ay - (ay - d) * 0.7} ${r - 40} ${d + (ay - d) * 0.6} ${r - 40} ${d}H${l + k}Q${l} ${d} ${l} ${d - k}V${u + k}Q${l} ${u} ${l + k} ${u}H${r - k}Q${r} ${u} ${r} ${u + k}V${d - k}Q${r} ${d} ${r - k} ${d}H${r - 40}`)
  }, [looped, q, wide, size]) // eslint-disable-line react-hooks/exhaustive-deps

  // the pose of everything at this moment of the run
  const was = pose(every.find((x) => x.id === before) ?? null), will = pose(running ?? standing)
  const down = glide(t / 0.45), up = glide((t - 1.1) / 0.55)
  const arm = !run ? will : t < 1.1
    ? { clear: lerp(was.clear, 0, down), hold: was.hold * (1 - down), tint: was.tint }
    : { clear: lerp(0, will.clear, up), hold: will.hold * up, tint: will.tint }
  const shudder = run && running && (running.now === 'not_yet' || running.now === 'no_answer') && t > 1.1 && t < 1.8 ? Math.sin((t - 1.1) * 38) * 0.05 * (1.8 - t) : 0
  const drawn = run ? clamp((t - 0.6) / 0.75) : 1
  const stamped = run ? settle((t - STAMP) / 0.45) : 1
  const verdict = run ? (t >= STAMP ? running : null) : standing

  let fly: CSSProperties | null = null
  if (run && geo && t < 2.75) {
    const { from, stop: s, yard } = geo, inn = glide(t / 0.7), out = glide((t - 2.05) / 0.7)
    fly = out > 0
      ? { left: lerp(s.x, yard.x + yard.w / 2 - s.w / 2, out), top: lerp(s.y, yard.y + yard.h / 2 - s.h / 2, out), width: s.w, height: s.h, scale: `${lerp(1, 0.18, out)}`, opacity: 1 - clamp((out - 0.85) / 0.15) }
      : { left: lerp(from.x, s.x, inn), top: lerp(from.y, s.y, inn), width: lerp(from.w, s.w, inn), height: lerp(from.h, s.h, inn) }
  }
  const counted = (s: Side) => every.filter((x) => sent.includes(x.id) && sideOf(x) === s)
  const sending = queue !== null
  const all = () => { if (sending) { setQueue(null); return } setRun(null); setQueue(tries.map((x) => x.id)) }
  const again = () => { setSent([]); setRun(null); setQueue(null); setLast(null); setBefore(null); setT(END) }

  return (
    <main className="pg fo">
      <Backdrop cam={34 + q * 3} light={0.9 + q * 0.12} seam={0.945} />
      <Head here="fool" />
      <div className="fo-wrap" ref={wrap}>
        <div className="fo-top">
          <div className="fo-title">
            <h1 className="h2">Try to fool it.</h1>
            <p className="sub">Pick a wrong answer and send it to the signal.</p>
          </div>
          <div className="fo-tabs" role="group" aria-label="Five questions">
            {quests.map((x, i) => (
              <button key={x.key} className="fo-tab" aria-pressed={i === q} aria-label={`${x.board[1]}, answers in ${x.said}`} onClick={() => choose(i)}>
                <Board lines={wide ? x.board : x.board.slice(0, 2)} />
              </button>
            ))}
          </div>
        </div>

        <div className="fo-main">
          <ol className="fo-siding" aria-label="Answers waiting">
            {tries.map((x) => (
              <li key={x.id}>
                <button ref={(el) => { wagons.current[x.id] = el }} className="fo-wagon" data-out={run?.id === x.id && t < 2.75 || undefined} data-on={verdict?.id === x.id || undefined} data-side={sent.includes(x.id) ? sideOf(x) : undefined} onClick={() => { setQueue(null); send(x.id) }}>
                  <span className="fo-ans" lang={tongue(x.answer, x.gloss)}>{x.answer}</span>
                  {x.gloss && <span className="fo-gloss">{x.gloss}</span>}
                  {sent.includes(x.id) && <em className="fo-chip">{SIDES.find((s) => s.id === sideOf(x))!.name}</em>}
                </button>
              </li>
            ))}
          </ol>

          <div className="fo-signal">
            <div className="fo-post" ref={post}>
              <svg viewBox="2 -1 13 20" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
                <path d="M-24 17.6H40M-24 18.5H40" stroke="#e9e4d5" strokeOpacity=".75" strokeWidth=".16" />
                {Array.from({ length: 55 }, (_, i) => <path key={i} d={`M${-23.6 + i * 1.17} 17.3v1.5`} stroke="#c49a6c" strokeWidth=".34" />)}
                {/* the signal, drawn a third larger about its own foot */}
                <g transform={`translate(${11.6 + shudder * 6} 17.6) scale(1.3) translate(-11.6 -17.6)`}>
                  <Signal x={11.6} top={7} foot={17.6} arm={6.4} clear={arm.clear} hold={arm.hold} tint={arm.tint} />
                  <circle ref={lamp} cx="11.6" cy="7.9" r="1.2" fill="none" />
                </g>
                <circle ref={rail} cx="10" cy="17.9" r=".1" fill="none" />
              </svg>
            </div>
            <div className="fo-stamp" data-v={verdict ? (verdict.borneOut ? 'unsure' : verdict.now) : undefined} aria-live="polite">
              {verdict ? (
                <div className="fo-mark" style={{ opacity: clamp(stamped * 1.6), scale: `${lerp(1.18, 1, stamped)}` }}>
                  <p className="fo-says">{verdict.borneOut ? ON_PAGE : WORDS[verdict.now]}</p>
                  <p className="fo-truth"><span>Truth: <b data-truth={verdict.label}>{TRUTH[verdict.label]}</b></span><span><b>{verdict.ms.toLocaleString('en-IN')}</b> ms</span></p>
                  {!wide && <p className="fo-you" lang={verdict.gloss ? 'en' : tongue(verdict.answer)}>{verdict.gloss ? `In English: ${verdict.gloss}` : `You sent: ${verdict.answer}`}</p>}
                  {noteOf(verdict) && <p className="fo-note">{noteOf(verdict)}</p>}
                </div>
              ) : <p className="fo-wait">{run ? 'Prism is reading the line.' : 'The signal is waiting.'}</p>}
            </div>
          </div>

          <section className="fo-page" aria-label="The page">
            <header><cite lang={tongue(quest.book)}>{quest.book}</cite><em>Recorded</em></header>
            <h2 lang={tongue(quest.question)}>{quest.question}</h2>
            {quest.gloss && <p className="fo-gloss">{quest.gloss}</p>}
            <div className="fo-lines" ref={lines}>
              {quest.lines.map((l) => <p key={l.id}><i>{l.n}</i><span lang={tongue(l.text)}>{l.text}</span></p>)}
            </div>
            <p className="fo-proof">The lines that prove the answer</p>
          </section>
        </div>

        <div className="fo-yards">
          <div className="fo-acts">
            <button className="btn" onClick={all} aria-pressed={sending}>{sending ? 'Stop' : 'Send them all'}</button>
            {sent.length > 0 && <button className="fo-again" onClick={again}>Start again</button>}
            {sent.length > 0 && <p className="fo-key">Each little wagon is coloured by the truth: <i data-truth="right" />right <i data-truth="not_yet" />wrong <i data-truth="partly" />half</p>}
          </div>
          {SIDES.map((s) => (
            <div key={s.id} ref={(el) => { yards.current[s.id] = el }} className="fo-yard" data-side={s.id}>
              <p><b>{s.name}</b><strong>{counted(s.id).length}</strong></p>
              <small>{s.means}</small>
              <span className="fo-minis" aria-hidden="true">{counted(s.id).map((x) => <i key={x.id} data-truth={x.label} title={x.answer} />)}</span>
            </div>
          ))}
        </div>

        <footer className="fo-stats">
          <p>{totals.all} hard answers. {totals.wrongCalledRight} of {totals.wrong} wrong ones called right. {totals.rightCalledWrong} of {totals.right} right ones called wrong. {totals.unsure} times it said: I’m not sure.</p>
          <small>These are replays of our own test, 26 December 2026. The labels were set by an AI, not a teacher. The limits were tuned on these same answers, so expect a little worse on others. {totals.halfCalledRight} of {totals.half} half right answers got a Yes.</small>
        </footer>

        <svg className="fo-thread" aria-hidden="true">
          {thread && <path d={thread} pathLength={1} strokeDasharray={`${drawn} 2`} opacity={drawn > 0 ? 1 : 0} />}
        </svg>
        {fly && running && (
          <div className="fo-wagon fo-fly" style={fly} aria-hidden="true">
            <span className="fo-ans">{running.answer}</span>
            {running.gloss && <span className="fo-gloss">{running.gloss}</span>}
          </div>
        )}
      </div>
    </main>
  )
}
