// The finished drawing gets up. This lies over the cloth, takes the strokes from where they were sewn,
// and lets them walk about on the section's own small stage. A child can poke it, pick it up or call it over.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { play } from '../../ui/sound'
import { say } from '../../engine/words'
import { Creature, type Floor } from './creature'
import { INSIDE, paint } from './paint'
import { GROUND, Scenery, stageOf } from './scenes'
import { askForTilt, watchTilt } from './tilt'
import type { Piece } from './stitches'

const EDGE = 0.1 // the woven border, which the drawing never walks under
const WAIT = 1500 // the border is nearly round before anything stirs
type Props = { pieces: Piece[]; stage: [bookId: string, sectionId: string]; still: boolean; onLift: () => void; onUp: () => void }

export function Alive({ pieces, stage, still, onLift, onUp }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const handle = useRef<HTMLButtonElement>(null)
  const creature = useRef<Creature | null>(null)
  const redraw = useRef(() => {})
  const [begun, setBegun] = useState(still)
  const [ready, setReady] = useState(still)
  const grip = useRef<{ x: number; y: number; dx: number; dy: number; moved: boolean } | null>(null)
  const lastPluck = useRef(0)

  useEffect(() => {
    if (still) { onLift(); onUp(); return }
    const start = setTimeout(() => { setBegun(true); onLift(); play('weave') }, WAIT)
    return () => clearTimeout(start)
  }, [])

  // Before the next paint, so the strokes are never seen twice, or not at all, as they change hands.
  useLayoutEffect(() => {
    if (!begun) return
    const el = canvas.current!, c = el.getContext('2d')!
    const being = new Creature(pieces, { wide: 0.6, high: 0.6 }, still ? undefined : 0)
    const scenery = new Scenery(stageOf(...stage))
    const floor: Floor = { left: EDGE, right: 1 - EDGE, ground: GROUND + 0.045, tilt: 0 }
    creature.current = being
    let w = 0
    const fit = () => {
      const { clientWidth, clientHeight } = el, dots = Math.min(devicePixelRatio || 1, 2)
      w = clientWidth * dots
      el.width = w; el.height = clientHeight * dots
      const b = handle.current!, wide = Math.max(64, being.size.wide * clientWidth + 16), high = Math.max(64, being.size.high * clientWidth + 16)
      b.style.width = `${wide}px`; b.style.height = `${high}px`
      paintAll(sewing)
    }
    const placeHandle = () => {
      const b = handle.current!, share = w ? el.clientWidth : 0
      b.style.transform = `translate(${being.x * share}px, ${(floor.ground - being.up) * share + 8}px) translate(-50%, -100%)`
    }
    const paintAll = (sewn: number, holes = 0) => {
      c.setTransform(1, 0, 0, 1, 0, 0)
      c.clearRect(0, 0, el.width, el.height)
      if (holes > 0) paintHoles(c, w, pieces, holes)
      scenery.draw(c, w, sewn)
      being.draw(c, w, floor)
      placeHandle()
    }
    let frame = 0, before = performance.now(), done = before, sewing = still ? 1 : 0, up = still
    being.onLand = (force) => {
      scenery.shake(Math.min(0.8, force) * 0.5)
      if (!up) { up = true; play('knot'); setReady(true); onUp() }
    }
    const step = (time: number) => {
      const dt = Math.min(0.033, (time - before) / 1000)
      before = time
      if (dt > 0) {
        sewing = Math.min(1, sewing + dt / 1.9)
        const was = being.x
        being.move(dt, floor)
        scenery.move(dt, being.x, (being.x - was) / dt, floor.tilt)
      }
      paintAll(sewing, being.rising ? 1 : Math.max(0, 1 - (sewing >= 1 ? (time - done) / 900 : 0)))
      if (sewing < 1) done = time
      frame = requestAnimationFrame(step)
    }
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    fit()
    redraw.current = () => paintAll(1)
    if (still) return () => watch.disconnect()
    const unwatch = watchTilt((tilt) => { floor.tilt = tilt })
    frame = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(frame); watch.disconnect(); unwatch() }
  }, [begun])

  const place = (e: { clientX: number; clientY: number }) => {
    const r = canvas.current!.getBoundingClientRect()
    return { x: (e.clientX - r.left) / r.width, y: GROUND + 0.045 - (e.clientY - r.top) / r.width }
  }
  const poke = (side: number) => {
    const being = creature.current
    if (!being || !ready) return
    if (still) { being.turnRound(); redraw.current() } else { askForTilt(); being.poke(side) }
    if (performance.now() - lastPluck.current > 160) { lastPluck.current = performance.now(); play('pluck') }
  }
  const down = (e: React.PointerEvent<HTMLButtonElement>) => {
    const being = creature.current
    if (!being || !ready || still || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const at = place(e)
    grip.current = { ...at, dx: being.x - at.x, dy: being.up - at.y, moved: false }
    being.press()
  }
  const drag = (e: React.PointerEvent) => {
    const g = grip.current
    if (!g) return
    const at = place(e)
    if (!g.moved && Math.hypot(at.x - g.x, at.y - g.y) < 0.035) return
    if (!g.moved) { g.moved = true; play('tug') }
    creature.current!.hold({ x: Math.min(0.95, Math.max(0.05, at.x + g.dx)), y: Math.min(Math.max(0.14, GROUND - 0.1 - creature.current!.size.high), Math.max(0, at.y + g.dy)) })
  }
  const letGo = () => { if (grip.current?.moved) creature.current?.drop() }
  // A press that carried it somewhere is not also a poke.
  const press = (e: React.MouseEvent) => {
    const carried = grip.current?.moved
    grip.current = null
    if (!carried) poke(e.detail ? Math.sign(place(e).x - (creature.current?.x ?? 0)) || 1 : 1)
  }
  const keys = (e: React.KeyboardEvent) => {
    const way = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!way || still) return
    e.preventDefault()
    creature.current?.call(creature.current.x + way * 0.24)
  }

  return (
    <>
      <canvas ref={canvas} className="children-alive" data-begun={begun || undefined} aria-hidden onClick={(e) => { if (ready && !still) creature.current?.call(place(e).x) }} />
      <button ref={handle} type="button" className="children-poke" hidden={!ready} aria-label={say('The drawing, standing up. Press to poke it.')} onPointerDown={down} onPointerMove={drag} onPointerUp={letGo} onPointerCancel={letGo} onClick={press} onKeyDown={keys} onContextMenu={(e) => e.preventDefault()} />
    </>
  )
}

// The needle's holes, left in the cloth for a moment where the drawing was.
function paintHoles(c: CanvasRenderingContext2D, w: number, pieces: Piece[], shown: number) {
  c.save()
  c.globalAlpha = shown * 0.34
  c.fillStyle = paint('ink-soft')
  c.beginPath()
  const hole = (x: number, y: number) => { const px = (0.5 + (x - 0.5) * INSIDE) * w, py = (0.625 + (y - 0.625) * INSIDE) * w; c.moveTo(px + w * 0.0026, py); c.arc(px, py, w * 0.0026, 0, 7) }
  for (const p of pieces) if (p.kind === 'line') for (const s of p.stitches) { hole(s.x1, s.y1); hole(s.x2, s.y2) }
  c.fill()
  c.restore()
}
