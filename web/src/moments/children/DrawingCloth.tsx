// The cloth a child draws on. Three canvases: the plain weave, the stitches, and the border woven in at the end.
// Whatever is passed as children lies between the stitches and the border.
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { INSIDE, paintBorder, paintCloth, paintPiece, paintStitches } from './paint'
import { Needle, widths, type Dye, type Piece, type Sewn, type StampName, type Width } from './stitches'

export const SHAPE = 4 / 5 // width over height, the same on every screen so the saved picture matches

export type Tool = { dye: Dye; width: Width; stamp: StampName | null }
type Props = { pieces: Piece[]; tool: Tool; finished: boolean; still: boolean; onAdd: (piece: Piece) => void; label: string; lifted: boolean; children?: ReactNode } // lifted: the stitches have left the cloth
const WEAVING = 1900

export function DrawingCloth({ pieces, tool, finished, still, onAdd, label, lifted, children }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const weave = useRef<HTMLCanvasElement>(null)
  const sheet = useRef<HTMLCanvasElement>(null)
  const border = useRef<HTMLCanvasElement>(null)
  const latest = useRef({ pieces, finished })
  latest.current = { pieces, finished }
  // Strokes still under a finger. More than one, because children draw with both hands.
  const live = useRef(new Map<number, { needle: Needle; sewn: Sewn }>())

  const redraw = () => {
    const canvas = sheet.current!, c = canvas.getContext('2d')!
    c.clearRect(0, 0, canvas.width, canvas.height)
    for (const piece of latest.current.pieces) paintPiece(c, canvas.width, piece)
    live.current.forEach(({ sewn }) => paintPiece(c, canvas.width, sewn))
  }
  useLayoutEffect(() => {
    const fit = () => {
      const { clientWidth, clientHeight } = box.current!
      const dots = Math.min(devicePixelRatio || 1, 3)
      for (const canvas of [weave.current!, sheet.current!, border.current!]) { canvas.width = clientWidth * dots; canvas.height = clientHeight * dots }
      paintCloth(weave.current!.getContext('2d')!, weave.current!.width, weave.current!.height)
      if (latest.current.finished) paintBorder(border.current!.getContext('2d')!, border.current!.width, border.current!.height, 1)
      redraw()
    }
    const watch = new ResizeObserver(fit)
    watch.observe(box.current!)
    return () => watch.disconnect()
  }, [])
  useLayoutEffect(redraw, [pieces])

  // Weave the border in, once, all the way round.
  useEffect(() => {
    const canvas = border.current!, c = canvas.getContext('2d')!
    if (!finished) { c.clearRect(0, 0, canvas.width, canvas.height); return }
    const began = performance.now()
    let frame = 0
    const step = (now: number) => {
      const t = still ? 1 : Math.min(1, (now - began) / WEAVING)
      c.clearRect(0, 0, canvas.width, canvas.height)
      paintBorder(c, canvas.width, canvas.height, 1 - (1 - t) ** 2)
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [finished, still])

  const place = (e: { clientX: number; clientY: number }) => {
    const r = box.current!.getBoundingClientRect()
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.width }
  }
  // Only a pen really measures pressure. A finger or a mouse gets an even hand.
  const press = (e: PointerEvent) => (e.pointerType === 'pen' && e.pressure > 0 ? e.pressure : 0.5)

  const down = (e: React.PointerEvent) => {
    if (finished || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const at = place(e)
    if (tool.stamp) {
      // A small turn each time, the way a hand-held block never lands quite straight.
      onAdd({ kind: 'stamp', dye: tool.dye, shape: tool.stamp, ...at, size: { thin: 0.13, middle: 0.2, thick: 0.31 }[tool.width], turn: ((pieces.length % 5) - 2) * 0.07 })
      return
    }
    const needle = new Needle(widths[tool.width])
    needle.move(at, press(e.nativeEvent))
    live.current.set(e.pointerId, { needle, sewn: { kind: 'line', dye: tool.dye, stitches: [] } })
  }
  const move = (e: React.PointerEvent) => {
    const stroke = live.current.get(e.pointerId)
    if (!stroke) return
    const canvas = sheet.current!, c = canvas.getContext('2d')!
    const steps = e.nativeEvent.getCoalescedEvents?.() ?? []
    for (const step of steps.length ? steps : [e.nativeEvent]) {
      const made = stroke.needle.move(place(step), press(step))
      if (!made.length) continue
      stroke.sewn.stitches.push(...made)
      paintStitches(c, canvas.width, stroke.sewn.dye, made)
    }
  }
  const up = (e: React.PointerEvent) => {
    const stroke = live.current.get(e.pointerId)
    if (!stroke) return
    live.current.delete(e.pointerId)
    stroke.sewn.stitches.push(...stroke.needle.lift(stroke.sewn.stitches.length > 0, press(e.nativeEvent)))
    if (stroke.sewn.stitches.length) onAdd(stroke.sewn)
  }

  return (
    <div ref={box} className="children-drawing" data-finished={finished || undefined} role={finished ? 'group' : 'img'} aria-label={label}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onContextMenu={(e) => e.preventDefault()}>
      <canvas ref={weave} /><canvas ref={sheet} className="children-drawing-sheet" style={{ transform: finished ? `scale(${INSIDE})` : undefined, visibility: lifted ? 'hidden' : undefined }} />
      {children}
      <canvas ref={border} />
    </div>
  )
}
