// One long ride. Scrolling moves the train from stop to stop; at a stop its scene plays by itself, then rests.
// Everything on screen is a function of two numbers: where we are on the line, and how long we have been at this stop.
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType } from 'react'
import { Land } from '../world/land'
import { css, lightAt } from '../world/light'
import { Line, type LineHandle } from '../world/Line'
import { clamp, glide, lerp, on, reduced } from './time'
import { parse } from '../pages/route'

export interface Shot {
  /** How far along the line, in screens. Each stop is further than the one before. */ cam: number
  /** Where the light is, 0 night to 4 morning. */ light: number
  /** The horizon and the track, as parts of the height. */ horizon: number; seam: number
  /** The engine's nose across the screen, 0 to 1, and how large the train is. */ train: number; size: number
  /** How long the train keeps rolling after it has come in, seconds, and how fast. */ roll?: number; speed?: number
}
export interface SceneDef { id: string; /** seconds until it rests */ dur: number; tone: 'night' | 'day'; board: string[]; shot: (wide: boolean) => Shot; C: ComponentType; /** a scene that people play with stays alive after it rests */ alive?: boolean; /** the scene has its own station board, or wants none */ noBoard?: boolean }

interface Clock { t: number; subs: Set<(t: number) => void> }
const Ctx = createContext<{ clock: Clock; i: number } | null>(null)
/** The scene's own seconds. The component is drawn again on each frame while the scene plays. */
export function useT(): number {
  const { clock } = useContext(Ctx)!, [t, set] = useState(clock.t)
  useLayoutEffect(() => { set(clock.t); clock.subs.add(set); return () => void clock.subs.delete(set) }, [clock])
  return t
}
/** Wide like a laptop, or tall like a phone. */
export const isWide = () => innerWidth / innerHeight > 0.9
export function useWide(): boolean {
  const [w, set] = useState(isWide)
  useEffect(() => { const f = () => set(isWide()); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  return w
}
/** Places a person types in. */
const FIELDS = 'input, textarea, select, [contenteditable]'
/** How many screens of scrolling one stop takes: a part standing still, then one screen of travel. */
const HOLD = 0.45, STEP = 1 + HOLD
export interface Drive { go: (i: number) => void; next: () => void; back: () => void; at: number; ride: boolean; setRide: (on: boolean) => void }

export function Journey({ scenes, children }: { scenes: SceneDef[]; children?: (d: Drive) => React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null), paper = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), line = useRef<LineHandle>(null)
  const layers = useRef<(HTMLElement | null)[]>([])
  // The first stop opens a second in, so nobody meets an empty night.
  const clocks = useMemo(() => scenes.map((_, i): Clock => ({ t: i ? 0 : 1.15, subs: new Set() })), [scenes])
  const [at, setAt] = useState(0), [ride, setRide] = useState(false), api = useRef<Drive>(null!)
  const riding = useRef(false); riding.current = ride

  useEffect(() => {
    const box = paper.current!, still = reduced(), ask = new URLSearchParams(location.search), film = ask.has('film')
    let land: Land | null = null; try { land = new Land(canvas.current!) } catch { canvas.current!.style.display = 'none' }
    if (land && ask.has('flat')) land.sharp = 0.3 // a rough landscape, for quick stills
    let W = 1, H = 1, wide = true, shots: Shot[] = [], pos = 0, raf = 0, last = 0, now = -1, idle = 0, slow = 0, tween: null | { from: number; to: number; t0: number; ms: number } = null, dead = false, lastDir = 1, lastY = scrollY
    const top = () => (root.current?.getBoundingClientRect().top ?? 0) + scrollY
    const size = () => { W = box.clientWidth; H = box.clientHeight; wide = W / H > 0.9; shots = scenes.map((s) => s.shot(wide)); land?.size(W, H, devicePixelRatio || 1); line.current?.size(W, H); wake() }
    /** Screens scrolled, turned into a place on the line: whole numbers are stops. */
    const place = (y: number) => { const s = clamp(y / H, 0, (scenes.length - 1) * STEP + HOLD), i = Math.min(scenes.length - 1, Math.floor(s / STEP)), f = clamp((s - i * STEP - HOLD) / 1); return i === scenes.length - 1 ? i : i + f }
    const yOf = (i: number) => top() + (i * STEP + (i ? HOLD * 0.5 : 0)) * H
    const rolled = (i: number, t: number) => { const s = shots[i], r = s.roll ?? 4, v = s.speed ?? 0.1; const u = clamp(t / r); return v * r * (u - u ** 3 / 3) * 1.5 }

    const draw = () => {
      const i = Math.min(scenes.length - 1, Math.floor(pos + 1e-4)), f = clamp(pos - i), j = Math.min(scenes.length - 1, i + 1), g = glide(f), a = shots[i], b = shots[j]
      const cur = f < 0.5 ? i : j
      if (cur !== now) { now = cur; setAt(cur) }
      const camA = a.cam + rolled(i, clocks[i].t), camB = b.cam + rolled(j, clocks[j].t), cam = lerp(camA, camB, g)
      const seam = lerp(a.seam, b.seam, g), zoom = lerp(a.size, b.size, g), light = lightAt(lerp(a.light, b.light, g))
      if (!wide) { light.sun[3] *= clamp(lerp(a.light, b.light, g) - 2); light.sun[2] *= 0.7 } // no moon behind the words of a phone
      const open = i === 0 ? (still ? 1 : glide((clocks[0].t - 0.25) / 2.6)) : 1
      land?.draw({ cam, horizon: lerp(a.horizon, b.horizon, g), zoom: 1 + 0.05 * Math.sin(g * Math.PI), t: clocks[cur].t, open, seam }, light)
      const first = i === 0 ? lerp(-0.06, a.train, still ? 1 : glide((clocks[0].t - 0.35) / 3.2)) : a.train
      // Between two stops that keep the train out of the picture it still comes by: up from behind, and back again.
      const by = a.train < 0 && b.train < 0 && i !== j ? 1.06 * Math.sin(Math.PI * clamp((f - 0.07) / 0.6)) : 0
      line.current?.draw({ cam, seam: seam * H, x: (lerp(first, b.train, g) + by) * W, size: zoom * parseFloat(getComputedStyle(document.documentElement).fontSize) / 16, bank: css(light.bank), t: clocks[cur].t, open })
      layers.current.forEach((el, k) => {
        if (!el) return
        const d = pos - k, show = Math.abs(d) < 0.62, o = d >= 0 ? 1 - on(d, 0.02, 0.42) : on(1 + d, 0.52, 0.42)
        el.style.visibility = show && o > 0.004 ? 'visible' : 'hidden'; el.style.opacity = String(o)
        el.style.transform = d === 0 ? 'none' : `translate3d(${(-Math.sign(d) * glide(Math.min(1, Math.abs(d) * 1.35)) * 34).toFixed(2)}rem, 0, 0)`
        el.style.pointerEvents = Math.abs(d) < 0.1 ? 'auto' : 'none'; el.toggleAttribute('inert', Math.abs(d) > 0.45)
      })
      return cur
    }
    const tick = (ms: number) => {
      raf = 0; if (dead || !root.current) return // the page can be gone before its clean-up runs
      const dt = Math.min(0.05, last ? (ms - last) / 1000 : 0.016); last = ms
      if (tween) { const u = clamp((ms - tween.t0) / tween.ms); scrollTo({ top: lerp(tween.from, tween.to, glide(u)), behavior: 'instant' }); if (u >= 1) tween = null }
      const goal = place(scrollY - top()), d = goal - pos; pos = still || Math.abs(d) < 0.0008 ? goal : pos + d * (1 - Math.exp(-dt * 11))
      const cur = Math.min(scenes.length - 1, Math.round(pos)), near = Math.abs(pos - cur) < 0.32, s = scenes[cur], c = clocks[cur]
      const out = root.current!.getBoundingClientRect().bottom < 0
      let moving = pos !== goal || !!tween
      if (near && !out && (c.t < s.dur || s.alive)) { c.t = still ? Math.max(s.dur, c.t + dt) : c.t + dt; c.subs.forEach((f) => f(c.t)); moving = true }
      if (near && riding.current && c.t > s.dur + 1.1 && !tween) { if (cur < scenes.length - 1) go(cur + 1); else setRide(false) }
      // Nobody is left standing between two stops.
      const y = scrollY; if (Math.abs(y - lastY) > 0.5) { lastDir = Math.sign(y - lastY); idle = 0; lastY = y } else idle += dt
      const between = pos % 1
      if (!tween && idle > 0.22 && idle < 0.5 && between > 0.012 && between < 0.988 && pos < scenes.length - 1 && !touching) go(lastDir > 0 ? (between > 0.16 ? Math.ceil(pos) : Math.floor(pos)) : between < 0.84 ? Math.floor(pos) : Math.ceil(pos), 700)
      const t0 = performance.now(); draw(); const cost = performance.now() - t0
      if (land && dt > 0.034 && cost > 0) { slow++; if (slow > 30 && land.sharp > 0.45) { land.sharp *= 0.75; slow = 0; land.size(W, H, devicePixelRatio || 1) } } else slow = Math.max(0, slow - 0.5)
      if ((moving || idle < 0.6 || riding.current) && !document.hidden && !film) wake(); else last = 0
    }
    const wake = () => { if (!raf && !dead && !film) raf = requestAnimationFrame(tick) }
    let touching = false; const down = () => { touching = true; tween = null }, up = () => { touching = false; idle = 0; wake() }
    const wheel = () => { tween = null; if (riding.current) setRide(false) }
    const go = (i: number, ms?: number) => {
      const to = yOf(clamp(i, 0, scenes.length - 1)), from = scrollY
      if (still || film) { scrollTo({ top: to, behavior: 'instant' }); wake(); return }
      tween = { from, to, t0: performance.now(), ms: ms ?? Math.min(2600, 1250 + 260 * Math.max(0, Math.abs(i - pos) - 1)) }; wake()
    }
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest?.(FIELDS)) return
      if (!root.current || root.current.getBoundingClientRect().bottom < H * 0.6) return
      const c = Math.round(pos), space = e.key === ' ' && !(e.target as HTMLElement).closest?.('button, a')
      if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key) || (space && !e.shiftKey)) { if (c < scenes.length - 1) { e.preventDefault(); go(c + 1) } }
      else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key) || space) { e.preventDefault(); go(c - 1) }
    }
    api.current = { go, next: () => go(Math.round(pos) + 1), back: () => go(Math.round(pos) - 1), at: 0, ride: false, setRide }
    addEventListener('scroll', wake, { passive: true }); addEventListener('resize', size); addEventListener('keydown', key); addEventListener('wheel', wheel, { passive: true }); addEventListener('touchstart', down, { passive: true }); addEventListener('touchend', up); document.addEventListener('visibilitychange', wake)
    size()
    // The address can name a stop (#stall). Pages have their own names; anything else is the first stop.
    const stopOf = (hash: string) => Math.max(0, scenes.findIndex((s) => s.id === hash.slice(1)))
    const k = stopOf(location.hash)
    if (location.hash && !parse().page && !film) { scrollTo({ top: k ? yOf(k) : 0, behavior: 'instant' }); pos = k; for (let n = 0; n < k; n++) clocks[n].t = scenes[n].dur }
    const toStop = (hash: string) => { if (parse(hash).page) return; setRide(false); go(stopOf(hash)) }
    const hashed = () => toStop(location.hash)
    // a link to the stop the address already names changes nothing by itself
    const again = (e: MouseEvent) => { const a = (e.target as HTMLElement).closest?.('a[href^="#"]'); if (a && a.getAttribute('href') === location.hash) toStop(location.hash) }
    // whoever is typing is not carried off
    const typing = (e: FocusEvent) => { if ((e.target as HTMLElement).closest?.(FIELDS)) { tween = null; setRide(false) } }
    addEventListener('hashchange', hashed); document.addEventListener('click', again); document.addEventListener('focusin', typing)
    // For stills and films: the page at one stop and one second, drawn at once.
    ;(window as any).stopAt = (id: string, t: number, travel = 0) => { const n = scenes.findIndex((s) => s.id === id); pos = n + travel; clocks.forEach((c, m) => { c.t = m < n ? scenes[m].dur : m === n ? t : 0; c.subs.forEach((f) => f(c.t)) }); draw(); return n }
    ;(window as any).stops = scenes.map((s) => [s.id, s.dur])
    if (film) { document.documentElement.dataset.film = ''; draw() }
    return () => { dead = true; cancelAnimationFrame(raf); removeEventListener('hashchange', hashed); document.removeEventListener('click', again); document.removeEventListener('focusin', typing); removeEventListener('scroll', wake); removeEventListener('resize', size); removeEventListener('keydown', key); removeEventListener('wheel', wheel); removeEventListener('touchstart', down); removeEventListener('touchend', up); document.removeEventListener('visibilitychange', wake) }
  }, [scenes, clocks])

  const drive: Drive = { go: (i) => api.current?.go(i), next: () => api.current?.next(), back: () => api.current?.back(), at, ride, setRide: (v) => { setRide(v); dispatchEvent(new Event('scroll')) } }
  return (
    <div className="jr" ref={root} style={{ height: `${((scenes.length - 1) * STEP + HOLD + 1) * 100}svh` }}>
      <div className="jr-paper" ref={paper} data-tone={scenes[at].tone}>
        <canvas className="jr-land" ref={canvas} aria-hidden="true" />
        <Line ref={line} boards={scenes.map((s) => (s.noBoard ? null : s.board))} cams={(w) => scenes.map((s) => s.shot(w).cam)} />
        {scenes.map(({ id, C, tone }, i) => (
          <section key={id} className={`jr-scene sc-${id}`} data-tone={tone} ref={(el) => void (layers.current[i] = el)} aria-label={scenes[i].board[1]}>
            <Ctx.Provider value={{ clock: clocks[i], i }}><C /></Ctx.Provider>
          </section>
        ))}
        {children?.(drive)}
      </div>
    </div>
  )
}
/** A scene on its own, outside the ride: in the design system's own page, or in a film. */
export function Alone({ t, children }: { t: number; children: React.ReactNode }) {
  const clock = useMemo((): Clock => ({ t, subs: new Set() }), [])
  useLayoutEffect(() => { clock.t = t; clock.subs.forEach((f) => f(t)) }, [t, clock])
  return <Ctx.Provider value={{ clock, i: 0 }}>{children}</Ctx.Provider>
}
