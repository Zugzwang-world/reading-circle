// A book taken down from the stall: it comes forward and turns a little, beside a paper card that says what it is.
import { LIVE } from '../data/links'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { kinds } from '../data/books'
import { useCloth } from '../art/cloth-url'
import { lerp, settle, wave } from '../play/time'
import { Face } from './stall-cloth'
import { Wrapped } from './stall-furniture'
import type { Item } from './Stall'

const Swatch = ({ cloth }: { cloth: string }) => { const u = useCloth(cloth, 220); return <i className="bs-swatch" style={{ backgroundImage: u ? `url(${u})` : undefined }} /> }

/** The sections as knots on a thread; a long book is one long line of stitches. */
const Knots = ({ n }: { n: number }) => (
  <svg className="bs-knots" viewBox="0 0 240 12" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
    <path d={`M3 6H${n > 24 ? 237 : 3 + (n - 1) * 10}`} stroke="#c98a0b" strokeWidth="1.6" />
    {n > 24 ? Array.from({ length: 59 }, (_, i) => <path key={i} d={`M${5 + i * 4} 2.500L${3 + i * 4} 9.500`} stroke="#c98a0b" strokeWidth="1.4" strokeLinecap="round" />)
      : Array.from({ length: n }, (_, i) => <circle key={i} cx={3 + i * 10} cy="6" r="3.200" fill="#f2b01e" stroke="#8a5d00" strokeWidth=".8" />)}
  </svg>
)

export function PickedUp({ item, since, t, from, step, close, turn }: { item: Item; since: number; t: number; from: DOMRect | null; step: number; close: () => void; turn: (step: number) => void }) {
  const root = useRef<HTMLDivElement>(null), hold = useRef<HTMLDivElement>(null), head = useRef<HTMLHeadingElement>(null)
  const [fly, setFly] = useState<{ x: number; y: number; s: number } | null>(null)
  // where the book has to travel from: its place on the shelf
  useLayoutEffect(() => {
    if (!from) { setFly(null); return }
    const el = hold.current!, to = el.getBoundingClientRect()
    setFly({ x: from.left + from.width / 2 - (to.left + to.width / 2), y: from.top + from.height / 2 - (to.top + to.height / 2), s: from.width / to.width })
  }, [from])
  useEffect(() => { head.current?.focus({ preventScroll: true }) }, [])
  const act = useRef({ close, turn }); act.current = { close, turn }
  useEffect(() => {
    const y0 = scrollY
    const here = () => !root.current?.closest('[inert]')
    const key = (e: KeyboardEvent) => {
      if (!here() || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); act.current.close() }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.stopPropagation(); e.preventDefault(); act.current.turn(e.key === 'ArrowLeft' ? -1 : 1) }
      else if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(e.key)) e.stopPropagation()
    }
    const gone = () => { if (Math.abs(scrollY - y0) > innerHeight * 0.3) act.current.close() }
    addEventListener('keydown', key, true); addEventListener('scroll', gone, { passive: true })
    return () => { removeEventListener('keydown', key, true); removeEventListener('scroll', gone) }
  }, [])

  const p = settle(since / 0.65), q = settle((since - 0.12) / 0.55), yours = item.kind === 'yours'
  const kind = yours ? null : kinds.find((k) => k.kind === item.kind)!
  const book = fly
    ? { transform: `translate(${fly.x * (1 - p)}px, ${fly.y * (1 - p)}px) scale(${lerp(fly.s, 1, p)})` }
    : { transform: `translateX(${(1 - p) * step * 4}rem)`, opacity: from ? 0 : Math.min(1, p * 1.6) }
  const ry = lerp(0, 24 + wave(t, 9) * 6, p)
  return (
    <div className="bs-pick" ref={root} role="dialog" aria-modal="true" aria-label={item.title}>
      <div className="bs-scrim" style={{ opacity: settle(since / 0.3) }} onClick={close} />
      <div className="bs-hold" ref={hold}>
        <div className="bs-fly" style={book}>
          <div className="bs-3d" style={{ transform: `rotateY(${ry}deg)` }}>
            <i className="bs-3d-back" style={{ background: yours ? '#8a6038' : item.dye }} />
            <i className="bs-3d-spine" style={{ background: yours ? '#a87a47' : item.dye }} />
            <div className="bs-3d-front">{yours ? <Wrapped /> : <Face key={item.id} name={item.cloth} title={item.title} dye={item.dye} big />}</div>
          </div>
        </div>
      </div>
      <div className="bs-card" style={{ opacity: from ? q : 1, translate: from ? `${(1 - q) * 3}rem 0` : undefined }}>
        <div className="bs-card-top">
          <p className="bs-tag">{kind ? <><Swatch cloth={kind.cloth} />{kind.name}</> : <><i className="bs-swatch" style={{ background: '#b98a55' }} />Your copy</>}</p>
          <button type="button" className="bs-close" onClick={close}>Close <span aria-hidden="true">×</span></button>
        </div>
        {item.kind === 'yours' ? (
          <>
            <h3 ref={head} tabIndex={-1}>Your own book</h3>
            <p className="bs-by">Any book you are reading</p>
            <p className="bs-about">Bring your own copy. The app hasn’t read it, and says so.</p>
            <dl>
              <dt>How it works</dt><dd>Tell the app what you just read. Say it, type it, or photograph your own notes.</dd>
              <dt>What opens</dt><dd>Questions only about what you tell it. At the end, a cloth woven from your words.</dd>
            </dl>
          </>
        ) : (
          <>
            <h3 ref={head} tabIndex={-1}>{item.title}</h3>
            <p className="bs-by">{item.by}</p>
            <p className="bs-about">{item.about}</p>
            <dl>
              <dt>How long</dt><dd><b>{item.minutes} minutes</b> in {item.sections} sections<Knots n={item.sections} />{item.part && <small>{item.part}.</small>}</dd>
              <dt>What opens</dt><dd>{kind!.opens}</dd>
              <dt>Try this</dt><dd className="bs-ask">{item.ask}</dd>
            </dl>
          </>
        )}
        <div className="bs-go">
          <button type="button" className="bs-arrow" onClick={() => turn(-1)} aria-label="The book before">‹</button>
          {yours ? <a className="btn" href={`${LIVE}#/own/new`} target="_blank" rel="noreferrer">Bring your book</a> : <a className="btn" href={`#read/${item.id}`}>Open this book</a>}
          <button type="button" className="bs-arrow" onClick={() => turn(1)} aria-label="The next book">›</button>
        </div>
      </div>
    </div>
  )
}
