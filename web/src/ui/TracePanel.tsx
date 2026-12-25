// "What Sarvam did": the reverse side of the cloth, where you can see how the threads run.
// Every step here was recorded by the server while it worked. Nothing is made up for the picture.
// For filming, add film=1 to the address: the buttons go away, B turns the cloth over, R plays it again,
// T shows the technical side, and the arrow keys move between events.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useRoute } from '../engine/router'
import { useTrace, type TraceEvent } from '../engine/trace'
import { Icon } from './parts'
import { play } from './sound'
import EventCloth from './trace/EventCloth'
import Tab from './trace/Tab'
import Turn from './trace/Turn'
import { addToTally, emptyTally, seconds, tallyWords } from './trace/words'
import './TracePanel.css'

const timeOf = (event: TraceEvent) => {
  const ms = event.steps.reduce((sum, s) => sum + (s.cached ? 0 : s.ms), 0)
  return ms ? seconds(ms) : 'kept from earlier'
}

// A small running stitch, one per step, red where a check cut something.
const Stitches = ({ event }: { event: TraceEvent }) => (
  <span className="trace-row__stitches" aria-hidden>
    {event.steps.map((s, i) => <i key={i} data-cut={s.rejected ? true : undefined} />)}
  </span>
)

export default function TracePanel() {
  const events = useTrace()
  const { path, params } = useRoute()
  const film = params.get('film') === '1'
  const newest = events[events.length - 1]

  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState(false) // stays true until the cloth has turned back
  const [chosen, setChosen] = useState<number | null>(null)
  const [technical, setTechnical] = useState(false)
  const [plays, setPlays] = useState(0)
  const tally = useRef(emptyTally)
  tally.current = addToTally(tally.current, events)

  const back = useRef<HTMLDivElement>(null)
  const top = useRef<HTMLDivElement>(null)
  const event = events.find((e) => e.id === chosen) ?? newest

  const turnOver = useCallback(() => { setChosen(null); setPlays((n) => n + 1); setShown(true); setOpen(true); play('page') }, [])
  const turnBack = useCallback(() => { setOpen(false); play('page') }, [])
  const show = (id: number) => { setChosen(id); setPlays((n) => n + 1); top.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }) }

  // Going to another screen turns the cloth back.
  const where = path.join('/')
  useEffect(() => { setOpen(false) }, [where])

  // While it is open: the page behind stays put, focus moves in, and goes back where it was afterwards.
  useEffect(() => {
    if (!open) return
    const before = document.activeElement as HTMLElement | null
    const scroll = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    back.current?.focus({ preventScroll: true })
    return () => { document.body.style.overflow = scroll; before?.focus?.({ preventScroll: true }) }
  }, [open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) return turnBack()
      if (!film || e.metaKey || e.ctrlKey || (e.target as HTMLElement).closest?.('input, textarea, [contenteditable]')) return
      const key = e.key.toLowerCase()
      if (key === 'b') return open ? turnBack() : turnOver()
      if (!open || !event) return
      const at = events.indexOf(event)
      if (key === 'r') setPlays((n) => n + 1)
      if (key === 't') setTechnical((t) => !t)
      if (key === 'arrowleft' && events[at - 1]) show(events[at - 1].id)
      if (key === 'arrowright' && events[at + 1]) show(events[at + 1].id)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  // Keep the keyboard inside while the reverse side is showing.
  const keepFocus = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab') return
    const stops = [...(back.current?.querySelectorAll<HTMLElement>('button, a[href]') ?? [])]
    if (!stops.length) return
    const edge = e.shiftKey ? stops[0] : stops[stops.length - 1]
    if (document.activeElement === edge || document.activeElement === back.current) {
      e.preventDefault()
      ;(e.shiftKey ? stops[stops.length - 1] : stops[0]).focus()
    }
  }

  return (
    <>
      {!film && <Tab latest={newest?.id ?? 0} onOpen={turnOver} />}
      {shown && (
        <Turn open={open} onClosed={() => setShown(false)}>
          <div className="trace" data-film={film || undefined} role="dialog" aria-modal="true" aria-label="What Sarvam did" tabIndex={-1} ref={back} onKeyDown={keepFocus}>
            {!film && (
              <header className="trace__top">
                <h2>What Sarvam did</h2>
                {event && <button type="button" role="switch" aria-checked={technical} className="trace__switch" onClick={() => setTechnical((t) => !t)}><span>Technical</span><i aria-hidden /></button>}
                <button type="button" className="trace__close" onClick={turnBack} aria-label="Turn the cloth back"><Icon name="close" /></button>
              </header>
            )}
            {!event ? (
              <p className="trace__empty">Nothing here yet. When the app asks Sarvam to listen, check, write or speak, the path your words took is stitched here.</p>
            ) : (
              <div className="trace__body">
                <section className="trace__now" ref={top}>
                  <div className="trace__title">
                    <h2>{event.title}</h2>
                    {!film && <button type="button" className="trace__again" onClick={() => setPlays((n) => n + 1)}><Icon name="play" /> Play it again</button>}
                  </div>
                  <EventCloth key={event.id} event={event} technical={technical} film={film} plays={plays} />
                </section>
                {!film && (
                  <aside className="trace__list">
                    <p className="trace__total">{tallyWords(tally.current)}</p>
                    {events.length > 1 && (
                      <ol>
                        {[...events].reverse().map((e) => (
                          <li key={e.id}>
                            <button type="button" className="trace-row" aria-current={e.id === event.id || undefined} onClick={() => show(e.id)}>
                              <Stitches event={e} />
                              <span className="trace-row__title">{e.title}</span>
                              <span className="trace-row__time">{timeOf(e)}</span>
                            </button>
                          </li>
                        ))}
                      </ol>
                    )}
                  </aside>
                )}
              </div>
            )}
          </div>
        </Turn>
      )}
    </>
  )
}
