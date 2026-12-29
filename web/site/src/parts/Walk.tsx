// A walk through one thing, one step to a screen: the picture on the left, what goes over the wire on the right,
// and a thread between the two. Every step is a function of its own seconds (useT), so a film can draw any moment:
// open with ?film=1 and call window.walkAt(step, seconds).
import { memo, useEffect, useLayoutEffect, useReducer, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Alone, useT, useWide } from '../play/Journey'
import { clamp, glide, on, reduced } from '../play/time'
import './walk.css'

export interface WalkStep { id: string; /** the short name on its knot */ station: string; title: string; /** seconds until its picture is finished */ dur: number }
/** How long a finished picture stands before Play goes on. */
const HOLD = 2.6

export function Walk({ steps, at, onStep, Body }: { steps: WalkStep[]; /** the step the address asks for */ at: number; onStep: (i: number) => void; Body: ComponentType<{ i: number }> }) {
  const [, draw] = useReducer((n: number) => n + 1, 0)
  const s = useRef({ i: at, t: 0, from: -1, dir: 1, playing: false }).current
  const [film] = useState(() => new URLSearchParams(location.search).has('film'))
  const [still] = useState(() => reduced() && !film)
  const raf = useRef(0), last = useRef(0), told = useRef(onStep), n = steps.length
  told.current = onStep
  const Step = useState(() => memo(Body))[0]

  const tick = (ms: number) => {
    raf.current = 0
    s.t += last.current ? Math.min(0.05, (ms - last.current) / 1000) : 0.016; last.current = ms
    if (s.playing && s.t > steps[s.i].dur + HOLD) { if (s.i < n - 1) show(s.i + 1); else s.playing = false }
    draw()
    if (!raf.current && (s.playing || s.t < steps[s.i].dur + 0.6)) raf.current = requestAnimationFrame(tick)
  }
  const wake = () => { if (!raf.current && !film) { last.current = 0; raf.current = requestAnimationFrame(tick) } }
  const show = (i: number, tell = true) => { if (i === s.i) return; s.from = s.i; s.dir = i > s.i ? 1 : -1; s.i = i; s.t = 0; if (tell) told.current(i) }
  /** A touch or a key: it goes there and stops playing. */
  const go = (i: number) => { s.playing = false; show(clamp(i, 0, n - 1)); draw(); wake() }
  const next = () => go(s.i === n - 1 ? 0 : s.i + 1)
  const back = () => go(s.i - 1)
  const play = () => {
    if (s.playing) s.playing = false
    else {
      s.playing = true
      if (s.t >= steps[s.i].dur) { if (s.i < n - 1) show(s.i + 1); else { show(0); s.t = 0 } }
    }
    draw(); wake()
  }

  useEffect(() => { wake(); return () => { cancelAnimationFrame(raf.current); raf.current = 0 } }, [])
  // The address changed from outside: a link, or the page's name at the top.
  useEffect(() => { if (at !== s.i) { s.playing = false; show(at, false); draw(); wake() } }, [at])
  const keys = useRef<(e: KeyboardEvent) => void>(null)
  keys.current = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable]')) return
    const onControl = !!(e.target as HTMLElement).closest?.('button, a')
    if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); go(s.i + 1) }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); back() }
    else if (e.key === 'Home') { e.preventDefault(); go(0) }
    else if (e.key === 'End') { e.preventDefault(); go(n - 1) }
    else if (e.key === ' ' && !onControl) { e.preventDefault(); play() }
  }
  useEffect(() => { const f = (e: KeyboardEvent) => keys.current?.(e); addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])
  useEffect(() => {
    if (!film) return
    ;(window as any).walkAt = (i: number, t: number) => flushSync(() => { s.i = i; s.t = t; s.from = -1; told.current(i); draw() })
    ;(window as any).walkSteps = steps.map((x) => [x.id, x.dur])
  }, [film, steps])

  const touch = useRef<{ x: number; y: number } | null>(null)
  const dur = steps[s.i].dur, t = still ? Math.max(dur, s.t) : s.t
  const inn = still || film || s.from < 0 ? 1 : glide(t / 0.6), out = !still && !film && s.from >= 0 && t < 0.42 ? s.from : -1
  const part = clamp(t / dur)

  return (
    <div className="wk"
      onPointerDown={(e) => { touch.current = e.pointerType === 'touch' ? { x: e.clientX, y: e.clientY } : null }}
      onPointerUp={(e) => { const a = touch.current; touch.current = null; if (!a) return; const dx = e.clientX - a.x; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(e.clientY - a.y) * 1.5) go(s.i + (dx < 0 ? 1 : -1)) }}>
      {out >= 0 && (
        <div className="wk-layer" key={steps[out].id} inert style={{ opacity: 1 - on(t, 0, 0.36), translate: `${-s.dir * glide(t / 0.42) * 12}rem 0` }}>
          <Alone t={steps[out].dur}><Step i={out} /></Alone>
        </div>
      )}
      <div className="wk-layer" key={steps[s.i].id} style={{ opacity: clamp(inn * 1.5), translate: inn < 1 ? `${s.dir * (1 - inn) * 14}rem 0` : undefined }}>
        <Alone t={t}><Step i={s.i} /></Alone>
      </div>

      <nav className="wk-bar" aria-label="Steps">
        <button className="wk-side" onClick={back} disabled={s.i === 0}><Arrow back />Back</button>
        <button className="wk-play" onClick={play} aria-pressed={s.playing}>
          <svg viewBox="0 0 20 20" aria-hidden="true">{s.playing ? <path d="M6 4V16M14 4V16" stroke="currentColor" strokeWidth="3.600" strokeLinecap="round" /> : <path d="M6 3.500V16.500L16.500 10Z" fill="currentColor" stroke="currentColor" strokeWidth="1.600" strokeLinejoin="round" />}</svg>
          {s.playing ? 'Pause' : 'Play'}
        </button>
        <ol>
          {steps.map((x, k) => (
            <li key={x.id} data-on={k === s.i || undefined} data-past={k < s.i || undefined}>
              <button onClick={() => go(k)} aria-current={k === s.i ? 'step' : undefined} aria-label={`Step ${k + 1} of ${n}: ${x.station}`}>
                <i />{k === s.i && <svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" pathLength={1} strokeDasharray={`${part} 2`} /></svg>}
                <span>{x.station}</span>
              </button>
            </li>
          ))}
        </ol>
        <button className="wk-side" onClick={next}>{s.i === n - 1 ? 'Start again' : 'Next'}<Arrow /></button>
      </nav>
      <p className="wk-sr" aria-live="polite">Step {s.i + 1} of {n}: {steps[s.i].title}</p>
    </div>
  )
}
const Arrow = ({ back }: { back?: boolean }) => <svg viewBox="0 0 20 20" aria-hidden="true" style={back ? { rotate: '180deg' } : undefined}><path d="M4 10H15M10.500 5.500L15 10L10.500 14.500" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" /></svg>

// ---------------- one step's layout ----------------
export interface Link { /** joins [data-from=id] in the picture to [data-to=id] in the lens */ id: string; at: number }

export function StepView({ title, act, lens, links = [], w, h, children }: { title: string; act?: ReactNode; lens: ReactNode; links?: Link[]; /** the picture's own size in rem; it is scaled to the room there is */ w: number; h: number; children: ReactNode }) {
  const t = useT()
  return (
    <>
      <div className="wk-step">
        <div className="wk-left">
          <div className="wk-head">
            <h2 className="h2" style={{ opacity: on(t, 0.05, 0.5), translate: `0 ${(1 - on(t, 0.05, 0.6)) * 0.8}rem` }}>{title}</h2>
            {act}
          </div>
          <div className="wk-picbox"><Fit w={w} h={h}>{children}</Fit></div>
        </div>
        {lens}
      </div>
      {links.length > 0 && <Threads links={links} />}
    </>
  )
}

/** A box of w by h rem, made as large as its place allows and set in the middle of it. */
export function Fit({ w, h, max = 1.5, children }: { w: number; h: number; max?: number; children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null), [at, set] = useState({ k: 1, x: 0, y: 0, seen: false })
  useLayoutEffect(() => {
    const f = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), W = el.current!.clientWidth / rem, H = el.current!.clientHeight / rem
      const k = Math.min(W / w, H / h, max)
      set({ k, x: (W - w * k) / 2, y: (H - h * k) / 2, seen: true })
    }
    f(); const watch = new ResizeObserver(f); watch.observe(el.current!); addEventListener('resize', f)
    return () => { watch.disconnect(); removeEventListener('resize', f) }
  }, [w, h, max])
  return (
    <div className="wk-fit" ref={el}>
      <div className="wk-fitted" style={{ width: `${w}rem`, height: `${h}rem`, transform: `translate(${at.x}rem, ${at.y}rem) scale(${at.k})`, visibility: at.seen ? undefined : 'hidden' }}>{children}</div>
    </div>
  )
}

// ---------------- the lens: what goes over the wire ----------------
export interface Row { at: number; /** «words» are shown in turmeric */ s: string; k?: 'url' | 'out' | 'com' | 'gap'; pin?: string }

const rich = (s: string) => s.split(/[«»]/).map((p, i) => (i % 2 ? <b key={i}>{p}</b> : p))
export function Lens({ product, model, note, rows, foot }: { product: string; model: string; /** where the values come from */ note: string; rows: Row[]; foot?: ReactNode }) {
  const t = useT()
  return (
    <section className="wk-lens" aria-label="What goes over the wire" style={{ opacity: on(t, 0, 0.4) }}>
      <header><h3>{product}</h3><code>{model}</code><span>{note}</span></header>
      <div className="wk-code">
        {rows.map((r, i) => {
          if (r.k === 'gap') return <div className="wk-gap" key={i} />
          const k = on(t, r.at, 0.4)
          return <div key={i} className={`wk-row ${r.k ? `wk-${r.k}` : ''}`} data-to={r.pin} style={k >= 1 ? undefined : { opacity: clamp(k * 3), clipPath: `inset(-.3em ${(1 - k) * 100}% -.3em -.3em)` }}>{rich(r.s)}</div>
        })}
      </div>
      {foot}
    </section>
  )
}

// ---------------- the threads ----------------
export function Threads({ links }: { links: Link[] }) {
  const t = useT(), wide = useWide(), svg = useRef<SVGSVGElement>(null), [, again] = useReducer((n: number) => n + 1, 0)
  // The picture is measured and scaled after the first drawing, so the threads are laid once more then.
  useEffect(() => { const id = setTimeout(again, 80), f = () => setTimeout(again, 60); addEventListener('resize', f); return () => { clearTimeout(id); removeEventListener('resize', f) } }, [])
  useLayoutEffect(() => {
    const el = svg.current!, root = el.parentElement!, box = root.getBoundingClientRect()
    el.setAttribute('viewBox', `0 0 ${box.width || 1} ${box.height || 1}`)
    links.forEach((l, i) => {
      const g = el.children[i] as SVGGElement, a = root.querySelector(`[data-from="${l.id}"]`), b = root.querySelector(`[data-to="${l.id}"]`)
      if (!a || !b || t < l.at) { g.style.display = 'none'; return }
      const A = a.getBoundingClientRect(), B = b.getBoundingClientRect()
      if (!A.width || !B.width) { g.style.display = 'none'; return }
      g.style.display = ''
      const x2 = B.left - box.left - (wide ? 7 : 3), y2 = B.top + B.height / 2 - box.top
      let d: string
      if (wide) {
        const x1 = A.right - box.left, y1 = A.top + A.height / 2 - box.top, dx = Math.max(40, (x2 - x1) * 0.55)
        d = `M${x1} ${y1}C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`
      } else {
        // upright: down to the lens, then along its stitched edge to the row, so that no code is crossed
        const L = root.querySelector('.wk-lens')!.getBoundingClientRect(), hem = L.left - box.left + 5, edge = L.top - box.top
        const x1 = A.left - box.left + Math.min(A.width / 2, 24), y1 = A.bottom - box.top
        d = `M${x1} ${y1}C${x1} ${edge - 8} ${hem} ${Math.min(y1 + 24, edge - 24)} ${hem} ${edge + 6}V${y2 - 9}Q${hem} ${y2} ${x2} ${y2}`
      }
      const [shade, line, knotA, knotB, bead] = g.children as unknown as SVGElement[]
      const p = glide((t - l.at) / 0.7), dash = p >= 0.999 ? 'none' : `${p} 2`
      for (const path of [shade, line]) { path.setAttribute('d', d); path.style.strokeDasharray = dash }
      const P = line as SVGPathElement, long = P.getTotalLength()
      const s = P.getPointAtLength(0), e = P.getPointAtLength(long)
      knotA.setAttribute('cx', `${s.x}`); knotA.setAttribute('cy', `${s.y}`)
      knotB.setAttribute('cx', `${e.x}`); knotB.setAttribute('cy', `${e.y}`); knotB.style.display = p > 0.97 ? '' : 'none'
      const u = (t - l.at - 0.7) / 0.9
      if (u > 0 && u < 1) { const m = P.getPointAtLength(long * glide(u)); bead.style.display = ''; bead.setAttribute('cx', `${m.x}`); bead.setAttribute('cy', `${m.y}`) } else bead.style.display = 'none'
    })
  })
  return (
    <svg className="wk-threads" ref={svg} aria-hidden="true">
      {links.map((l) => (
        <g key={l.id} style={{ display: 'none' }}>
          <path className="wk-shade" pathLength={1} /><path className="wk-line" pathLength={1} />
          <circle className="wk-knot" /><circle className="wk-knot" /><circle className="wk-bead" />
        </g>
      ))}
    </svg>
  )
}
