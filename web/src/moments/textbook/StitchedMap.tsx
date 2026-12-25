// The cloth: the drawing, the labels sewn on its real parts, and the threads between them.
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { SectionMoment } from '../../engine/types'
import { say } from '../../engine/words'
import { Arrow } from './Arrow'
import { TALL, WIDE, heldThread, routeBetween, type Box, type Point } from './route'
import type { Scene } from './scenes'
import { useSewingOrder } from './useSewingOrder'

export type Map = NonNullable<SectionMoment['map']>
export type Repair = { arrowId: string; onJoin: (from: string, to: string) => void }
type Props = {
  map: Map; scene: Scene; still: boolean
  shown: string[] // arrow ids, in the order they are stitched
  lit: string[]
  open: string | null
  onOpen: (arrowId: string) => void
  repair?: Repair // one thread is loose and the reader is putting it back
}

export function StitchedMap({ map, scene, still, shown, lit, open, onOpen, repair }: Props) {
  const cloth = useRef<HTMLDivElement>(null)
  const labels = useRef(new globalThis.Map<string, HTMLElement>())
  const [boxes, setBoxes] = useState<Record<string, Box>>({})
  const [replay, setReplay] = useState<Record<string, number>>({})
  const [held, setHeld] = useState<{ from: string; at: Point; over: string | null } | null>(null)
  const [picked, setPicked] = useState<string | null>(null) // tapped first, waiting for the second part

  // Labels are ordinary text, so their size depends on the font and the screen. Measure them, then run the threads to their edges.
  useLayoutEffect(() => {
    const measure = () => {
      const unit = WIDE / (cloth.current?.clientWidth || WIDE)
      setBoxes(Object.fromEntries(map.boxes.map((b) => {
        const el = labels.current.get(b.id)
        return [b.id, { x: (b.x * WIDE) / 100, y: (b.y * TALL) / 100, w: (el?.offsetWidth ?? 80) * unit, h: (el?.offsetHeight ?? 30) * unit }]
      })))
    }
    measure()
    const watch = new ResizeObserver(measure)
    if (cloth.current) watch.observe(cloth.current)
    labels.current.forEach((el) => watch.observe(el))
    return () => watch.disconnect()
  }, [map])
  useLayoutEffect(() => { setPicked(null); setHeld(null) }, [repair?.arrowId])

  const routes = useMemo(() => Object.fromEntries(map.arrows.flatMap((a) =>
    boxes[a.from] && boxes[a.to] ? [[a.id, routeBetween(boxes[a.from], boxes[a.to], scene.bends[a.id]?.bend)]] : [])), [boxes, map, scene])

  const starts = useSewingOrder(shown, lit)
  const openArrow = (id: string) => { setReplay((r) => ({ ...r, [id]: (r[id] ?? 0) + 1 })); onOpen(id) }

  const pointIn = (e: { clientX: number; clientY: number }): Point => {
    const r = cloth.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * WIDE, y: ((e.clientY - r.top) / r.height) * TALL }
  }
  const partAt = (p: Point) => map.boxes.find((b) => {
    const box = boxes[b.id]
    return box && Math.abs(p.x - box.x) < box.w / 2 + 12 && Math.abs(p.y - box.y) < Math.max(box.h / 2 + 10, 26)
  })?.id ?? null
  // Follow the finger from the label it started on until it lets go.
  const startDrag = (from: string, down: React.PointerEvent) => {
    if (!repair) return
    const start = { x: down.clientX, y: down.clientY }
    let moved = false
    const move = (e: PointerEvent) => {
      if (!moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 8) return
      moved = true
      const at = pointIn(e), over = partAt(at)
      setPicked(null)
      setHeld({ from, at, over: over === from ? null : over })
    }
    const stop = (e: PointerEvent) => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop)
      setHeld(null)
      const to = moved && e.type === 'pointerup' ? partAt(pointIn(e)) : null
      if (to && to !== from) repair.onJoin(from, to)
    }
    addEventListener('pointermove', move); addEventListener('pointerup', stop); addEventListener('pointercancel', stop)
  }
  const tapPart = (id: string) => {
    if (!repair) return
    if (!picked) setPicked(id)
    else { setPicked(null); if (picked !== id) repair.onJoin(picked, id) }
  }

  const touched = new Set(map.arrows.filter((a) => shown.includes(a.id) && lit.includes(a.id)).flatMap((a) => [a.from, a.to]))
  const holder = held?.from ?? picked
  const holderBox = holder ? boxes[holder] : undefined
  const { Art } = scene

  return (
    <div className="textbook-map" ref={cloth} data-repair={repair ? '' : undefined}>
      <svg className="textbook-map-art" viewBox={`0 0 ${WIDE} ${TALL}`} role="img" aria-label={say(scene.alt)} data-still={still || undefined}>
        {Art ? <Art /> : <PlainCloth />}
      </svg>
      <svg className="textbook-map-threads" viewBox={`0 0 ${WIDE} ${TALL}`} aria-hidden>
        <AnimatePresence>
          {map.arrows.filter((a) => shown.includes(a.id) && routes[a.id]).map((a) => (
            <Arrow key={a.id} id={a.id} route={routes[a.id]} flow={scene.flows[a.id]} points={!Art || !!scene.flows[a.id]}
              lit={lit.includes(a.id)} open={open === a.id} still={still} replay={replay[a.id] ?? 0}
              delay={starts.get(a.id) ?? 0} onOpen={() => openArrow(a.id)} />
          ))}
        </AnimatePresence>
        {holderBox && <path className="textbook-thread-held" d={heldThread(holderBox, held?.at ?? { x: holderBox.x + 26, y: holderBox.y + 44 })} />}
        {held && <circle className="textbook-thread-end" cx={held.at.x} cy={held.at.y} r="6" />}
      </svg>
      {map.boxes.map((b) => {
        const used = map.arrows.some((a) => shown.includes(a.id) && (a.from === b.id || a.to === b.id))
        const state = holder === b.id ? 'held' : held?.over === b.id ? 'over' : repair ? 'ready' : touched.has(b.id) ? 'lit' : used ? 'used' : 'rest'
        const place = { left: `${b.x}%`, top: `${b.y}%` }
        const setRef = (el: HTMLElement | null) => { if (el) labels.current.set(b.id, el); else labels.current.delete(b.id) }
        return repair
          ? <button key={b.id} ref={setRef} type="button" className="textbook-map-part" data-state={state} style={place} aria-pressed={picked === b.id}
              onPointerDown={(e) => startDrag(b.id, e)} onClick={() => tapPart(b.id)}><TwoLines text={say(b.label)} /></button>
          : <span key={b.id} ref={setRef} className="textbook-map-part" data-state={state} style={place}><TwoLines text={say(b.label)} /></span>
      })}
      {map.arrows.filter((a) => shown.includes(a.id) && routes[a.id]).map((a) => {
        const p = routes[a.id].at(scene.bends[a.id]?.at ?? 0.5)
        return (
          <motion.button key={a.id} type="button" className="textbook-map-verb" data-lit={lit.includes(a.id) || undefined} data-open={open === a.id || undefined}
            style={{ left: `${(p.x / WIDE) * 100}%`, top: `${(p.y / TALL) * 100}%`, x: '-50%', y: '-50%' }} tabIndex={repair ? -1 : undefined}
            initial={{ opacity: still ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35, delay: still ? 0 : (starts.get(a.id) ?? 0) + 0.45 }}
            aria-label={say('{fact}. Show the line.', { fact: say(`${map.boxes.find((b) => b.id === a.from)?.label} ${a.verb} ${map.boxes.find((b) => b.id === a.to)?.label}`) })}
            onClick={() => openArrow(a.id)}><span><TwoLines text={say(a.verb)} /></span></motion.button>
        )
      })}
    </div>
  )
}

function PlainCloth() {
  return <g>{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M14 ${30 + i * 40}C120 ${22 + i * 40} 280 ${38 + i * 40} 386 ${30 + i * 40}`} className="textbook-scene-plain" />)}</g>
}

// Long words on a small cloth: break once, at the space nearest the middle, so the tag stays snug.
function TwoLines({ text }: { text: string }) {
  if (text.length < 15) return text
  const spaces = [...text.matchAll(/ /g)].map((m) => m.index)
  const middle = spaces.sort((a, b) => Math.abs(a - text.length / 2) - Math.abs(b - text.length / 2))[0]
  return middle === undefined ? text : <>{text.slice(0, middle)}<br />{text.slice(middle + 1)}</>
}
