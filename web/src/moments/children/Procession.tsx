// At the end of a children's book, every drawing from its sections walks on together, holding one thread.
// It shows the drawings made since the app was opened (keep.ts), and nothing at all when there are none.
import { useLayoutEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import type { Book } from '../../engine/types'
import { say } from '../../engine/words'
import { Button } from '../../ui/parts'
import { play } from '../../ui/sound'
import { Creature } from './creature'
import { drawingOf, forgetBook } from './keep'
import { paint, paintBorder, paintCloth } from './paint'
import './Procession.css'

const UNIT = 320 // screen pixels to one cloth's width, so threads are as thick here as they were when drawn

export function Procession({ book }: { book: Book }) {
  const still = !!useReducedMotion()
  const load = () => book.sections.map((section) => ({ section, pieces: drawingOf(book.id, section.id) })).filter((d) => d.pieces.length)
  const [drawings, setDrawings] = useState(load)
  const [asking, setAsking] = useState(false)
  const strip = useRef<HTMLDivElement>(null)
  const cloth = useRef<HTMLCanvasElement>(null)
  const walkers = useRef<HTMLCanvasElement>(null)
  const edge = useRef<HTMLCanvasElement>(null)
  const beings = useRef<Creature[]>([])
  const redraw = useRef(() => {})
  const lastPluck = useRef(0)

  useLayoutEffect(() => {
    if (!drawings.length) return
    const box = strip.current!, layers = [cloth.current!, walkers.current!, edge.current!], c = walkers.current!.getContext('2d')!
    const dots = Math.min(devicePixelRatio || 1, 2), px = UNIT * dots
    const span = () => box.clientWidth / UNIT, slot = () => (span() - 0.16) / drawings.length
    // The first section leads, so it stands furthest along.
    const spot = (i: number) => 0.08 + slot() * (drawings.length - i - 0.5)
    const all = (beings.current = drawings.map((d) => new Creature(d.pieces, { wide: Math.min(0.5, slot() * 0.94), high: 0.46 })))
    all.forEach((b, i) => {
      b.roams = false; b.hurry = 2.3
      b.putAt(still ? spot(i) : -0.25 - i * Math.max(0.3, slot() * 0.9))
    })
    // The strip is as tall as the tallest of them, with room above for a hop.
    const floor = { left: -9, right: 99, ground: Math.max(...all.map((b) => b.size.high)) + 0.17, tilt: 0 }
    box.style.height = `${(floor.ground + 0.12) * UNIT}px`
    const buttons = [...box.querySelectorAll('button')]
    const draw = () => {
      c.setTransform(1, 0, 0, 1, 0, 0)
      c.clearRect(0, 0, c.canvas.width, c.canvas.height)
      ground(c, px, span(), floor.ground)
      thread(c, px, all, floor.ground)
      all.forEach((b, i) => {
        b.draw(c, px, floor)
        buttons[i].style.transform = `translate(${b.x * UNIT}px, ${(floor.ground - b.up) * UNIT + 6}px) translate(-50%, -100%)`
      })
    }
    const fit = () => {
      for (const layer of layers) { layer.width = box.clientWidth * dots; layer.height = box.clientHeight * dots }
      const [w, h] = [layers[0].width, layers[0].height]
      paintCloth(layers[0].getContext('2d')!, w, h, px)
      paintBorder(layers[2].getContext('2d')!, w, h, 1, px * 0.8)
      all.forEach((b, i) => {
        buttons[i].style.width = `${Math.max(48, b.size.wide * UNIT + 8)}px`; buttons[i].style.height = `${Math.max(56, b.size.high * UNIT + 8)}px`
        if (still) b.putAt(spot(i)); else if (walking) b.target = spot(i)
      })
      draw()
    }
    let frame = 0, before = 0, walking = false, arrived = 0
    const hopped = new Set<number>()
    const step = (time: number) => {
      const dt = Math.min(0.033, (time - before) / 1000)
      before = time
      for (const b of all) if (dt > 0) b.move(dt, floor)
      // Once everyone is there, one hop runs down the line from the front. After that they only breathe.
      if (!arrived && all.every((b) => b.target === null && b.up <= 0)) { arrived = time; play('knot') }
      all.forEach((b, i) => { if (arrived && time - arrived > 260 + i * 170 && !hopped.has(i)) { hopped.add(i); b.poke(0) } })
      draw()
      frame = requestAnimationFrame(step)
    }
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(box)
    redraw.current = draw
    // They set off when someone can see them, and rest when nobody can.
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (still || !entry.isIntersecting) return
      if (!walking) { walking = true; play('open'); all.forEach((b, i) => { b.target = spot(i) }) }
      before = performance.now()
      frame = requestAnimationFrame(step)
    }, { threshold: 0.35 })
    seen.observe(box)
    return () => { cancelAnimationFrame(frame); watch.disconnect(); seen.disconnect() }
  }, [drawings, still])

  if (!drawings.length) return null
  const poke = (i: number) => {
    if (still) { beings.current[i].turnRound(); redraw.current() } else beings.current[i].poke(Math.random() < 0.5 ? 0.3 : -0.3)
    if (performance.now() - lastPluck.current > 160) { lastPluck.current = performance.now(); play('pluck') }
  }
  const clear = () => { forgetBook(book.id); setAsking(false); setDrawings([]) }

  return (
    <section className="procession">
      <h2>{drawings.length > 1 ? say('The drawings from this book, all out together') : say('The drawing from this book, out for a walk')}</h2>
      <div ref={strip} className="procession-strip">
        <canvas ref={cloth} aria-hidden /><canvas ref={walkers} aria-hidden /><canvas ref={edge} aria-hidden />
        {drawings.map(({ section }, i) => <button key={section.id} type="button" aria-label={say('The drawing from {section}. Press to poke it.', { section: say(section.title) })} onClick={() => poke(i)} />)}
      </div>
      {asking ? (
        <div className="procession-ask" role="group" aria-label={say('Clear the drawings')}>
          <p>{say('They cannot be brought back.')}</p>
          <Button tone="main" onClick={() => setAsking(false)}>{say('Keep them')}</Button>
          <Button tone="quiet" onClick={clear}>{say('Clear the drawings')}</Button>
        </div>
      ) : (
        <div className="procession-ask">
          <p>{say('They are never sent or stored. They are gone when you close the app.')}</p>
          <Button tone="ghost" onClick={() => setAsking(true)}>{say('Clear the drawings')}</Button>
        </div>
      )}
    </section>
  )
}

function ground(c: CanvasRenderingContext2D, px: number, span: number, floor: number) {
  c.save(); c.scale(px / 100, px / 100)
  c.beginPath(); c.moveTo(4, floor * 100 - 3); c.lineTo(span * 100 - 4, floor * 100 - 3)
  c.setLineDash([3.4, 2]); c.lineCap = 'round'; c.lineWidth = 0.9; c.globalAlpha = 0.35; c.strokeStyle = paint('leaf'); c.stroke()
  c.restore()
}
// One turmeric thread, from hand to hand and back to the edge they came in by.
function thread(c: CanvasRenderingContext2D, px: number, all: Creature[], floor: number) {
  const hands = all.map((b) => ({ x: b.x, y: floor - b.up - b.size.high * 0.42 }))
  hands.push({ x: Math.min(-0.05, hands[hands.length - 1].x - 0.2), y: floor - 0.2 })
  c.beginPath(); c.moveTo(hands[0].x * px, hands[0].y * px)
  hands.slice(1).forEach((to, i) => {
    const from = hands[i], sag = Math.max(0.03, 0.15 - Math.abs(from.x - to.x) * 0.16)
    c.quadraticCurveTo(((from.x + to.x) / 2) * px, (Math.max(from.y, to.y) + sag) * px, to.x * px, to.y * px)
  })
  c.lineCap = 'round'; c.lineJoin = 'round'
  c.lineWidth = px * 0.012; c.strokeStyle = paint('turmeric-deep'); c.stroke()
  c.lineWidth = px * 0.007; c.strokeStyle = paint('turmeric'); c.stroke()
}
