// The bookstall on the platform: all twenty-three books, face out in their cloths, and one wrapped in brown paper for yours.
// Pick one up and it comes forward with a paper card that says what it is, how long it takes, and what opens.
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { books, kinds, type Kind, type StallBook } from '../data/books'
import { useCloth } from '../art/cloth-url'
import { useT, useWide } from '../play/Journey'
import { on, reduced } from '../play/time'
import { PickedUp } from './stall-card'
import { Face } from './stall-cloth'
import { Awning, Chai, Lantern, Trunk, Wrapped } from './stall-furniture'
import './stall.css'

export type Item = StallBook | { id: 'yours'; title: 'Your own book'; kind: 'yours' }
const ITEMS: Item[] = [...books, { id: 'yours', title: 'Your own book', kind: 'yours' }]
type Filter = Kind | 'all'
const PLURAL: Record<string, string> = { novel: 'Novels', scripture: 'Scripture', textbook: 'Textbooks', children: 'Children', language: 'Hindi stories', selfhelp: 'Self-help', yours: 'Yours' }

/** How many shelves, and how wide a book, for the room there is (all in rem). */
function plan(w: number, h: number, wide: boolean) {
  const gap = wide ? 0.4 : 0.55, lip = wide ? 1.45 : 1.3, head = 0.55
  const size = (rows: number) => { const cols = Math.ceil(ITEMS.length / rows), byH = (h / rows - lip - head) / 1.4, byW = wide ? (w - (cols - 1) * gap) / cols : 7.4; return { rows, cols, cw: Math.max(3, Math.min(byH, byW)), gap, lip, head } }
  if (!wide) return size(2)
  const two = size(2), three = size(3)
  return three.cw > two.cw * 1.06 ? three : two
}

const Book = memo(({ b, p, cw, off, tilt, pick, away }: { b: Item; p: number; cw: number; off: boolean; tilt: number; pick: (id: string, el: HTMLElement) => void; away: boolean }) => (
  <div className="bs-slot" style={{ width: `${cw}rem`, height: `${cw * 1.4}rem`, opacity: Math.min(1, p * 2.2), translate: `0 ${(1 - p) * -3}rem`, rotate: `${(1 - p) * tilt}deg` }}>
    <button type="button" className={`bs-book${off ? ' bs-off' : ''}`} data-id={b.id} style={{ visibility: away ? 'hidden' : undefined }} onClick={(e) => pick(b.id, e.currentTarget)}
      aria-label={b.kind === 'yours' ? 'Your own book, wrapped in brown paper' : `${b.title}. Pick it up.`}>
      {b.kind === 'yours' ? <Wrapped /> : <Face name={b.cloth} title={b.title} dye={b.dye} />}
    </button>
  </div>
))

const Tab = memo(({ id, name, cloth, on: isOn, set }: { id: Filter; name: string; cloth: string; on: boolean; set: (f: Filter) => void }) => {
  const u = useCloth(cloth, 220)
  return <button type="button" className="bs-tab" aria-pressed={isOn} onClick={() => set(id)} style={{ backgroundImage: u ? `url(${u})` : undefined }}><span>{name}</span></button>
})

export default function Stall() {
  const t = useT(), wide = useWide(), border = useCloth('kanjivaram', 600)
  const stall = useRef<HTMLDivElement>(null), area = useRef<HTMLDivElement>(null), rows = useRef<HTMLDivElement>(null)
  const [room, setRoom] = useState({ w: 0, h: 0, sw: 0 })
  const [filter, setFilter] = useState<Filter>('all')
  const [picked, setPicked] = useState<{ id: string; at: number; from: DOMRect | null; step: number } | null>(null)
  const clock = useRef(t); clock.current = t

  useLayoutEffect(() => {
    const a = area.current!, s = stall.current!
    const measure = () => { const rem = parseFloat(getComputedStyle(document.documentElement).fontSize); const next = { w: a.clientWidth / rem, h: a.clientHeight / rem, sw: s.clientWidth / rem }; setRoom((o) => (Math.abs(o.w - next.w) + Math.abs(o.h - next.h) + Math.abs(o.sw - next.sw) < 0.05 ? o : next)) }
    measure(); const ro = new ResizeObserver(measure); ro.observe(a); ro.observe(s); addEventListener('resize', measure)
    return () => { ro.disconnect(); removeEventListener('resize', measure) }
  }, [])

  const L = plan(room.w, room.h, wide)
  const shelves = Array.from({ length: L.rows }, (_, r) => ITEMS.slice(r * L.cols, (r + 1) * L.cols))
  const list = ITEMS.filter((b) => filter === 'all' || b.kind === filter)

  const pick = useCallback((id: string, el: HTMLElement) => setPicked({ id, at: clock.current, from: el.getBoundingClientRect(), step: 0 }), [])
  const close = useCallback(() => setPicked((p) => {
    if (p) requestAnimationFrame(() => (rows.current?.querySelector(`[data-id="${p.id}"]`) as HTMLElement | null)?.focus({ preventScroll: true }))
    return null
  }), [])
  const turn = (step: number) => setPicked((p) => { if (!p) return p; const i = list.findIndex((b) => b.id === p.id); return { id: list[(i + step + list.length) % list.length].id, at: clock.current, from: null, step } })
  const choose = useCallback((f: Filter) => setFilter(f), [])

  // On a phone the shelves slide: bring the first book of the chosen kind into view.
  useEffect(() => {
    if (wide || !rows.current) return
    const first = filter === 'all' ? null : (rows.current.querySelector(`[data-id="${ITEMS.find((b) => b.kind === filter)!.id}"]`) as HTMLElement | null)
    const box = rows.current, x = first ? first.getBoundingClientRect().left - box.getBoundingClientRect().left + box.scrollLeft - 8 : 0
    box.scrollTo({ left: x, behavior: reduced() ? 'auto' : 'smooth' })
  }, [filter, wide])
  const slide = (d: number) => rows.current?.scrollBy({ left: d * rows.current.clientWidth * 0.82, behavior: reduced() ? 'auto' : 'smooth' })

  const awningH = wide ? 3.7 : 2.7
  return (
    <>
      <div className="wd bs-w">
        <h2 className="h2" style={{ opacity: on(t, 0.15), translate: `0 ${(1 - on(t, 0.15, 0.9)) * 1.2}rem` }}>Twenty-three books on the stall.</h2>
        <p className="sub" style={{ opacity: on(t, 0.6) }}>Pick one up to see what it is.</p>
      </div>
      <div className="bs-stall" ref={stall}>
        <div className="bs-wall">
          <div className="bs-tabs" role="group" aria-label="Show one kind of book">
            <Tab id="all" name="All" cloth="khadi" on={filter === 'all'} set={choose} />
            {kinds.map((k) => <Tab key={k.kind} id={k.kind} name={k.name} cloth={k.cloth} on={filter === k.kind} set={choose} />)}
          </div>
          <div className="bs-area" ref={area}>
            <div className="bs-rows" ref={rows}>
              {room.w > 0 && shelves.map((shelf, r) => {
                const runs: { kind: string; at: number; n: number }[] = []
                shelf.forEach((b, i) => { const last = runs[runs.length - 1]; if (last?.kind === b.kind) last.n++; else runs.push({ kind: b.kind, at: i, n: 1 }) })
                const step = L.cw + L.gap, len = shelf.length * step - L.gap
                return (
                  <div className="bs-shelf" key={r} style={{ width: `${len}rem`, '--lip': `${L.lip}rem` } as CSSProperties}>
                    <div className="bs-row" style={{ gap: `${L.gap}rem`, paddingTop: `${L.head}rem` }}>
                      {shelf.map((b, i) => { const n = r * L.cols + i; return <Book key={b.id} b={b} p={on(t, 0.4 + n * 0.062, 0.5)} cw={L.cw} tilt={n % 2 ? 7 : -7} off={filter !== 'all' && b.kind !== filter} pick={pick} away={picked?.id === b.id} /> })}
                    </div>
                    <div className="bs-lip">
                      {runs.map((u) => u.kind !== 'yours' && <span key={u.at} className={`bs-kind${filter !== 'all' && u.kind !== filter ? ' bs-faint' : ''}`} style={{ left: `${u.at * step}rem`, width: `${u.n * step - L.gap}rem`, opacity: on(t, 1.4 + r * 0.4) }}><b>{PLURAL[u.kind]}</b></span>)}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          {!wide && <><button type="button" className="bs-slide bs-slide-l" onClick={() => slide(-1)} aria-label="Slide the shelves back">‹</button><button type="button" className="bs-slide bs-slide-r" onClick={() => slide(1)} aria-label="Slide the shelves on">›</button></>}
        </div>
        <div className="bs-counter">
          <div className="bs-valance" style={{ backgroundImage: border ? `url(${border})` : undefined }} />
          <div className="bs-ledge" />
          {wide && <><Chai className="bs-chai" /><Trunk className="bs-trunk" /></>}
        </div>
        <div className="bs-post bs-post-l" /><div className="bs-post bs-post-r" />
        <div className="bs-roof">
          {room.sw > 0 && <Awning w={room.sw} h={awningH} />}
          <div className="bs-board"><b>Bookstall</b></div>
          {wide && <><Lantern className="bs-lantern bs-lantern-l" /><Lantern className="bs-lantern bs-lantern-r" /></>}
        </div>
      </div>
      {picked && <PickedUp item={ITEMS.find((b) => b.id === picked.id)!} since={reduced() ? 9 : t - picked.at} t={t} from={picked.from} step={picked.step} close={close} turn={turn} />}
    </>
  )
}
