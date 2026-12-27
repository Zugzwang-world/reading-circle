// One event as a stitched path: what went in, each station it passed through, and what came out.
// The thread is drawn over the laid-out words, so it is measured from where the hoops really are.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from 'motion/react'
import type { TraceEvent } from '../../engine/trace'
import Station from './Station'
import { measure, threadBetween, type Point } from './route'
import { easeInOut, through, timeline, type Beat } from './timeline'
import { cameOut, cut, readable, scriptOf } from './words'
import { say } from '../../engine/words'

// A small tag tied to the thread, carrying the words from one station to the next.
function Traveller({ d, text, beat, clock }: { d: string; text: string; beat: Beat; clock: MotionValue<number> }) {
  const at = useMemo(() => measure(d), [d])
  const place = useTransform(clock, (c) => at(easeInOut(through(c, beat))))
  const x = useTransform(place, (p) => p.x)
  const y = useTransform(place, (p) => p.y)
  const opacity = useTransform(clock, [beat.from - 0.1, beat.from + 0.08, beat.to - 0.08, beat.to + 0.08], [0, 1, 1, 0])
  return (
    <motion.div className="trace-tag" style={{ x, y, opacity }} aria-hidden>
      <span className="trace-tag__bead" />
      {text && <span className="trace-tag__words" {...scriptOf(text)}>{cut(text, 34)}</span>}
    </motion.div>
  )
}

function Strand({ d, beat, clock, kept }: { d: string; beat: Beat; clock: MotionValue<number>; kept?: boolean }) {
  const pathLength = useTransform(clock, (c) => easeInOut(through(c, beat)))
  const opacity = useTransform(clock, (c) => (c > beat.from ? 1 : 0))
  return (
    <>
      <path className="trace-thread__chalk" d={d} />
      <motion.path className="trace-thread__shade" d={d} style={{ pathLength, opacity }} />
      <motion.path className="trace-thread__strand" data-kept={kept || undefined} d={d} style={{ pathLength, opacity }} />
    </>
  )
}

type Props = { event: TraceEvent; technical: boolean; film: boolean; plays: number }

export default function EventCloth({ event, technical, film, plays }: Props) {
  const { steps } = event
  const beats = useMemo(() => timeline(steps), [steps])
  const still = useReducedMotion()
  const clock = useMotionValue(still ? beats.total : 0)

  useEffect(() => {
    if (still) { clock.set(beats.total); return }
    clock.set(0)
    const run = animate(clock, beats.total, { duration: beats.total, ease: 'linear' })
    return () => run.stop()
  }, [event.id, plays, still, beats, clock])

  const box = useRef<HTMLDivElement>(null)
  const from = useRef<HTMLSpanElement>(null)
  const to = useRef<HTMLSpanElement>(null)
  const hoops = useRef<(HTMLElement | null)[]>([])
  const [across, setAcross] = useState(false)
  const [route, setRoute] = useState<{ paths: string[]; width: number; height: number }>({ paths: [], width: 0, height: 0 })

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const draw = () => {
      // Side by side needs about thirteen letters' width for every stop. When filming, the shape of the screen decides.
      const room = el.parentElement!.clientWidth
      const letter = parseFloat(getComputedStyle(el.closest('.trace') ?? el).fontSize)
      const wide = film ? innerWidth > innerHeight : room >= (steps.length + 2) * 13 * letter
      if (wide !== across) { setAcross(wide); return }
      const edge = el.getBoundingClientRect()
      const centre = (node: HTMLElement): Point & { r: number } => {
        const r = node.getBoundingClientRect()
        return { x: r.left - edge.left + r.width / 2, y: r.top - edge.top + r.height / 2, r: r.width / 2 }
      }
      if (!from.current || !to.current) return
      const stops = [centre(from.current), ...hoops.current.slice(0, steps.length).filter((h) => h !== null).map(centre), centre(to.current)]
      // The thread goes in at one side of a hoop and leaves at the other.
      const paths = stops.slice(1).map((b, i) => {
        const a = stops[i]
        const start = wide ? { x: a.x + a.r, y: a.y } : { x: a.x, y: a.y + a.r }
        const end = wide ? { x: b.x - b.r, y: b.y } : { x: b.x, y: b.y - b.r }
        return threadBetween(start, end, wide)
      })
      // Not scrollHeight: that counts the thread already drawn, so the cloth could grow but never get shorter again.
      setRoute({ paths, width: el.clientWidth, height: el.offsetHeight })
    }
    // When filming nothing may run off the screen, so a long event is set a little smaller until it fits.
    const panel = el.closest<HTMLElement>('.trace[data-film]')
    if (panel) {
      panel.style.fontSize = ''
      let size = parseFloat(getComputedStyle(panel).fontSize)
      while (size > 12 && panel.scrollHeight > panel.clientHeight + 1) panel.style.fontSize = `${(size *= 0.95)}px`
    }
    draw()
    const watch = new ResizeObserver(draw)
    watch.observe(el)
    void document.fonts?.ready.then(draw)
    return () => watch.disconnect()
  }, [steps, technical, film, across])

  const wentIn = readable(steps[0].input ?? '')
  const result = useMemo(() => cameOut(steps), [steps])
  const ending = useTransform(clock, [beats.last.to - 0.15, beats.last.to + 0.25], [0, 1])
  const dropped = useTransform(ending, [0, 1], [14, 0])

  return (
    <div className="trace-event" data-way={across ? 'across' : 'down'} data-many={steps.length > 4 || undefined} ref={box}>
      <svg className="trace-thread" width={route.width} height={route.height} aria-hidden>
        {route.paths.map((d, i) => {
          const last = i === steps.length
          return <Strand key={i} d={d} clock={clock} beat={last ? beats.last : beats.steps[i].travel} kept={!last && steps[i].cached} />
        })}
      </svg>
      <ol className="trace-event__stops">
        <li className="trace-end" data-which="in">
          <span className="trace-end__dot" ref={from} />
          <div className="trace-end__card">
            <h3>{say('What went in')}</h3>
            <p {...scriptOf(wentIn)}>{wentIn ? cut(wentIn, technical ? 300 : across ? 95 : 130) : say('This step did not record what it was given.')}</p>
          </div>
        </li>
        {steps.map((step, i) => (
          <Station key={i} step={step} clock={clock} beats={beats.steps[i]} technical={technical} last={step === result.step} hoopRef={(el) => { hoops.current[i] = el }} />
        ))}
        <li className="trace-end" data-which="out">
          <span className="trace-end__dot" ref={to} />
          <motion.div className="trace-end__card" style={{ opacity: ending, y: dropped }}>
            <h3>{say('What came out')}</h3>
            <p {...scriptOf(result.text)}>{cut(result.text, technical ? 300 : 170)}</p>
          </motion.div>
        </li>
      </ol>
      {!still && route.paths.map((d, i) => (
        <Traveller key={`${i}-${d}`} d={d} clock={clock} beat={i === steps.length ? beats.last : beats.steps[i].travel} text={i === 0 ? wentIn : readable(steps[i - 1].output ?? '')} />
      ))}
    </div>
  )
}
