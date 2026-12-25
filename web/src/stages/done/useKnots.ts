// Finds where the knots sit on the page, so one thread can be drawn through all of them.
// Mark an element with data-knot and its middle becomes a place on the thread.
import { useLayoutEffect, useState } from 'react'
import type { RefObject } from 'react'

export type Places = { w: number; h: number; at: { x: number; y: number }[] }

export function useKnots(box: RefObject<HTMLElement | null>, changes: unknown): Places {
  const [places, setPlaces] = useState<Places>({ w: 0, h: 0, at: [] })
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => {
      const from = el.getBoundingClientRect()
      const at = [...el.querySelectorAll('[data-knot]')].map((k) => {
        const r = k.getBoundingClientRect()
        return { x: Math.round(r.left - from.left + r.width / 2), y: Math.round(r.top - from.top + r.height / 2) }
      })
      setPlaces((old) => {
        const next = { w: el.scrollWidth, h: el.scrollHeight, at }
        return JSON.stringify(old) === JSON.stringify(next) ? old : next
      })
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    void document.fonts?.ready.then(measure)
    return () => watch.disconnect()
  }, [box, changes])
  return places
}

/** A thread through every place: it bows a little to one side and then the other going down, and hangs going across. */
export function threadThrough(at: { x: number; y: number }[], bow = 9): string {
  if (!at.length) return ''
  let d = `M${at[0].x} ${at[0].y}`
  for (let i = 1; i < at.length; i++) {
    const [p, q] = [at[i - 1], at[i]]
    const across = Math.abs(q.x - p.x) > Math.abs(q.y - p.y)
    const side = i % 2 ? bow : -bow
    d += across
      ? `C${p.x + (q.x - p.x) * 0.3} ${p.y + bow * 3} ${p.x + (q.x - p.x) * 0.7} ${q.y + bow * 3} ${q.x} ${q.y}`
      : `C${p.x + side} ${p.y + (q.y - p.y) * 0.33} ${q.x + side} ${p.y + (q.y - p.y) * 0.67} ${q.x} ${q.y}`
  }
  return d
}
