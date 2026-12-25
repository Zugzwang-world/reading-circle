// Draws the cloth, the stitches, the stamps and the border on a canvas. Used for the screen and for the saved picture.
import { seams, stamps, type Dye, type Piece, type Stamped, type Stitch } from './stitches'

const paints = new Map<string, string>()
// The dyes live in the app's stylesheet, so the drawing always uses the same colours as the rest of the app.
export function paint(name: string): string {
  let colour = paints.get(name)
  if (!colour) { colour = getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim(); paints.set(name, colour) }
  return colour
}
type Ctx = CanvasRenderingContext2D

// size: how wide the cloth would be if it were the one the child draws on, so a long strip has the same weave.
export function paintCloth(c: Ctx, w: number, h: number, size = w) {
  c.fillStyle = paint('cotton')
  c.fillRect(0, 0, w, h)
  c.strokeStyle = paint('cotton-line')
  c.lineWidth = Math.max(0.5, size / 900)
  const step = size / 90
  c.globalAlpha = 0.34
  c.beginPath()
  for (let x = step / 2; x < w; x += step) { c.moveTo(x, 0); c.lineTo(x, h) }
  c.stroke()
  c.globalAlpha = 0.24
  c.beginPath()
  for (let y = step / 2; y < h; y += step) { c.moveTo(0, y); c.lineTo(w, y) }
  c.stroke()
  c.globalAlpha = 1
}

export function paintStitches(c: Ctx, w: number, dye: Dye, list: Stitch[]) {
  c.lineCap = 'round'
  const each = (colour: string, alpha: number, share: number, dx: number, dy: number) => {
    c.strokeStyle = colour
    c.globalAlpha = alpha
    for (const s of list) {
      c.lineWidth = s.w * w * share
      const o = s.w * w
      c.beginPath(); c.moveTo(s.x1 * w + dx * o, s.y1 * w + dy * o); c.lineTo(s.x2 * w + dx * o, s.y2 * w + dy * o); c.stroke()
    }
  }
  each(paint('ink'), 0.2, 1, 0.06, 0.2) // the thread stands a little proud of the cloth
  each(paint(dye), 1, 1, 0, 0)
  each(paint('cotton'), 0.34, 0.2, -0.1, -0.2)
  c.globalAlpha = 1
}

const shapes = new Map<string, Path2D>()
export function paintPiece(c: Ctx, w: number, piece: Piece) {
  if (piece.kind === 'line') return paintStitches(c, w, piece.dye, piece.stitches)
  const size = (piece.size * w) / 100
  c.save()
  c.translate(piece.x * w, piece.y * w)
  c.rotate(piece.turn)
  c.scale(size, size)
  c.translate(-50, -50)
  paintStamp(c, piece)
  c.restore()
}
// One stamp in its own 100 by 100 box. Whoever calls this has already moved the canvas to where it goes.
export function paintStamp(c: Ctx, piece: Stamped) {
  const shape = shapes.get(piece.shape) ?? new Path2D(stamps[piece.shape])
  shapes.set(piece.shape, shape)
  c.fillStyle = c.strokeStyle = paint(piece.dye)
  c.lineJoin = 'round'
  c.lineWidth = 5
  c.fill(shape); c.stroke(shape)
  c.strokeStyle = paint('cotton')
  c.lineWidth = 1.7
  c.lineCap = 'round'
  c.setLineDash([4.5, 4.5])
  c.globalAlpha = 0.85
  c.stroke(new Path2D(seams[piece.shape] ?? stamps[piece.shape]))
  c.setLineDash([])
  c.globalAlpha = 1
}

// The border goes around the drawing, never over it: the finished drawing is drawn at this share of the cloth.
export const INSIDE = 0.81

// A woven border like the edge of a sari: a madder band, temple points facing in, and a turmeric line.
// done, 0 to 1, is how much of the way round it has been woven, starting at the top left.
// size sets how broad it is: the cloth's width, unless the cloth is a long strip.
export function paintBorder(c: Ctx, w: number, h: number, done: number, size = w) {
  const band = size * 0.062, tooth = size * 0.036
  const sides = [[0, 0, w, 0], [w, 0, h, 1], [w, h, w, 2], [0, h, h, 3]] as const
  let left = done * (w * 2 + h * 2)
  const corners: (readonly [number, number])[] = []
  for (const [x, y, long, turn] of sides) {
    const run = Math.min(long, left)
    if (run <= 0) break
    corners.push([x === 0 ? 0 : w - band, y === 0 ? 0 : h - band])
    left -= run
    c.save()
    c.translate(x, y)
    c.rotate((turn * Math.PI) / 2)
    c.fillStyle = paint('madder')
    c.fillRect(0, 0, run, band)
    const teeth = Math.round(long / tooth), wide = long / teeth
    c.beginPath()
    for (let i = 0; i < teeth && (i + 1) * wide <= run + 0.5; i++) { c.moveTo(i * wide, band - 0.5); c.lineTo((i + 0.5) * wide, band + tooth * 0.8); c.lineTo((i + 1) * wide, band - 0.5) }
    c.fill()
    c.fillStyle = paint('indigo-900')
    c.fillRect(0, band * 0.3, run, band * 0.4)
    c.fillStyle = paint('turmeric')
    c.fillRect(0, band * 0.8, run, band * 0.08)
    c.fillStyle = paint('cotton')
    for (let i = 0; (i + 0.5) * wide <= run; i++) { // small diamonds along the dark band
      const m = (i + 0.5) * wide, r = band * 0.13
      c.beginPath(); c.moveTo(m - r, band * 0.5); c.lineTo(m, band * 0.5 - r); c.lineTo(m + r, band * 0.5); c.lineTo(m, band * 0.5 + r); c.fill()
    }
    c.restore()
  }
  // Each corner is a small block of its own, printed over the place where two sides meet.
  for (const [x, y] of corners) {
    c.fillStyle = paint('madder')
    c.fillRect(x, y, band, band)
    c.fillStyle = paint('turmeric')
    c.fillRect(x + band * 0.12, y + band * 0.12, band * 0.76, band * 0.76)
    c.fillStyle = paint('indigo-900')
    c.fillRect(x + band * 0.2, y + band * 0.2, band * 0.6, band * 0.6)
    c.fillStyle = paint('cotton')
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { c.beginPath(); c.arc(x + band * (0.5 + dx * 0.13), y + band * (0.5 + dy * 0.13), band * 0.095, 0, 7); c.fill() }
  }
}
