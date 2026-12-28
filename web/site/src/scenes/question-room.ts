// The size of the page in the scene's own units (rem), so a thread can be drawn from one thing to another.
import { useEffect, useState } from 'react'

const read = () => { const f = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16; return { W: document.documentElement.clientWidth / f, H: innerHeight / f } }
export function useRoom() {
  const [room, set] = useState(read)
  useEffect(() => { const f = () => set(read()); f(); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  return room
}
export type Pt = { x: number; y: number }
export type Curve = [Pt, Pt, Pt, Pt]
export const bez = ([a, b, c, d]: Curve, u: number): Pt => { const v = 1 - u; return { x: v * v * v * a.x + 3 * v * v * u * b.x + 3 * v * u * u * c.x + u * u * u * d.x, y: v * v * v * a.y + 3 * v * v * u * b.y + 3 * v * u * u * c.y + u * u * u * d.y } }
export const draw = (cs: Curve[]) => cs.map(([a, b, c, d], i) => `${i ? '' : `M${a.x.toFixed(2)} ${a.y.toFixed(2)}`}C${b.x.toFixed(2)} ${b.y.toFixed(2)} ${c.x.toFixed(2)} ${c.y.toFixed(2)} ${d.x.toFixed(2)} ${d.y.toFixed(2)}`).join('')
/** A point part of the way along a chain of curves, each curve taking an equal share. */
export const along = (cs: Curve[], u: number) => { const n = Math.min(cs.length - 1, Math.floor(u * cs.length)); return bez(cs[n], Math.min(1, u * cs.length - n)) }
