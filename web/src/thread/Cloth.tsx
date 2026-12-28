// A procedural Indian textile. The kind of book chooses the tradition, the seed chooses this book's own cloth.
import { useEffect, useLayoutEffect, useRef } from 'react'
import { animate as run, useReducedMotion } from 'motion/react'
import type { Kind } from '../engine/types'
import { dyes, seeded, type Loom } from './cloth/loom'
import { fell, warp } from './cloth/warp'
import { ajrakh } from './cloth/ajrakh'
import { bandhani } from './cloth/bandhani'
import { ikat } from './cloth/ikat'
import { kantha } from './cloth/kantha'
import { khadi } from './cloth/khadi'
import { paithani } from './cloth/paithani'

const weavers: Record<Kind, (loom: Loom) => void> = { scripture: paithani, novel: ajrakh, textbook: ikat, children: bandhani, language: kantha, selfhelp: khadi }

type Props = {
  seed: string
  kind: Kind
  progress?: number // how much is woven, 0 to 1; the rest is bare warp
  className?: string
  animate?: boolean // weave it in, row by row
}
type Size = { w: number; h: number; ratio: number }

function sheet({ w, h, ratio }: Size) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * ratio)
  canvas.height = Math.round(h * ratio)
  const ctx = canvas.getContext('2d')!
  ctx.scale(ratio, ratio)
  return { canvas, ctx }
}

// Drawing a cloth takes a few milliseconds. A full shelf takes turns, a few each frame, so scrolling never stalls.
const waiting: (() => void)[] = []
function takeTurn() {
  const until = performance.now() + 9
  while (waiting.length && performance.now() < until) {
    const job = waiting.shift()!
    try { job() } catch { /* this one stays in its plain dye, and the others go on */ }
  }
  if (waiting.length) requestAnimationFrame(takeTurn)
}
function soon(job: () => void) {
  if (waiting.push(job) === 1) requestAnimationFrame(takeTurn)
}

// Finished cloths are kept for a while, so going back to the shelf costs nothing.
const finished = new Map<string, HTMLCanvasElement>()
function keep(key: string, make: () => HTMLCanvasElement) {
  const canvas = finished.get(key) ?? make()
  finished.delete(key)
  finished.set(key, canvas)
  if (finished.size > 36) finished.delete(finished.keys().next().value!)
  return canvas
}
function pieces(seed: string, kind: Kind, size: Size) {
  const key = `${kind}|${seed}|${size.w}x${size.h}@${size.ratio}`
  const s = Math.min(1.7, Math.max(0.36, Math.sqrt(Math.min(size.w, size.h) / 170)))
  const loom = (ctx: CanvasRenderingContext2D, salt: string): Loom => ({ ctx, w: size.w, h: size.h, s, choose: seeded(`${kind}/${seed}`), rand: seeded(seed + salt), dye: dyes() })
  return {
    loom,
    ready: finished.has(key),
    cloth: () => keep(key, () => { const { canvas, ctx } = sheet(size); weavers[kind](loom(ctx, kind)); return canvas }),
    threads: () => keep(`${key}|warp`, () => { const { canvas, ctx } = sheet(size); warp(loom(ctx, 'warp'), kind); return canvas }),
  }
}

// The same cloth as a picture, for places that cannot hold a canvas, such as a phone's lock screen.
export const clothPicture = (seed: string, kind: Kind) => pieces(seed, kind, { w: 256, h: 256, ratio: 2 }).cloth().toDataURL('image/png')

export function Cloth({ seed, kind, progress = 1, className = '', animate = false }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const size = useRef<Size | null>(null)
  const woven = useRef(animate ? 0 : progress)
  const still = useReducedMotion()

  const paint = () => {
    const el = canvas.current, at = size.current
    if (!el || !at) return
    const wide = Math.round(at.w * at.ratio), tall = Math.round(at.h * at.ratio)
    if (el.width !== wide || el.height !== tall) { el.width = wide; el.height = tall }
    const ctx = el.getContext('2d')
    if (!ctx) return // no drawing in this browser: the plain dye behind it is the cover
    const { cloth, threads, loom } = pieces(seed, kind, at)
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, wide, tall)
    if (woven.current >= 1) { ctx.drawImage(cloth(), 0, 0); return }
    ctx.drawImage(threads(), 0, 0)
    // The edge moves one row at a time, and the shuttle crosses once for each row.
    const row = Math.max(3, at.h / 60), rows = (woven.current * at.h) / row, done = Math.floor(rows)
    const edge = done * row, cut = Math.round(edge * at.ratio)
    if (cut > 0) ctx.drawImage(cloth(), 0, 0, wide, cut, 0, 0, wide, cut)
    ctx.setTransform(at.ratio, 0, 0, at.ratio, 0, 0)
    fell(loom(ctx, 'fell'), edge, rows - done || 1, done % 2 === 0)
  }
  const latest = useRef(paint)
  latest.current = paint

  // A cloth that is already woven shows at once; a new one waits its turn.
  const queued = useRef(false)
  const show = () => {
    if (!size.current) return
    if (woven.current <= 0 || pieces(seed, kind, size.current).ready) { latest.current(); return }
    if (queued.current) return
    queued.current = true
    soon(() => { queued.current = false; latest.current() })
  }

  useLayoutEffect(() => {
    const measure = () => {
      const w = Math.round(box.current!.clientWidth), h = Math.round(box.current!.clientHeight)
      if (!w || !h) return
      const ratio = Math.min(window.devicePixelRatio || 1, 3, Math.sqrt(3_600_000 / (w * h)))
      if (size.current?.w === w && size.current.h === h && size.current.ratio === ratio) return
      size.current = { w, h, ratio }
      show()
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(box.current!)
    show()
    // A phone may take the graphics card away from a page it has put aside. What was drawn is gone then, the kept cloths too.
    const el = canvas.current!, again = () => { finished.clear(); queued.current = false; show() }
    el.addEventListener('contextrestored', again)
    return () => { watch.disconnect(); el.removeEventListener('contextrestored', again) }
  }, [seed, kind])

  useEffect(() => {
    const goal = Math.min(1, Math.max(0, progress))
    if (!animate || still) { woven.current = goal; show(); return }
    if (woven.current === goal) return
    let weaving: { stop: () => void } | undefined, gone = false
    soon(() => {
      if (gone) return
      if (size.current) pieces(seed, kind, size.current).cloth() // have the whole cloth ready before the first row
      const from = woven.current
      weaving = run(from, goal, { duration: 0.5 + Math.abs(goal - from) * 1.5, ease: [0.3, 0, 0.25, 1], onUpdate: (v) => { woven.current = v; latest.current() } })
    })
    return () => { gone = true; weaving?.stop() }
  }, [progress, animate, still])

  return <div ref={box} className={`cloth ${className}`} aria-hidden="true"><canvas ref={canvas} /></div>
}
