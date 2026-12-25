// The cloth a reader's own words make. Two people who read the same book get two different cloths.
// It fills the box it is given. With `from`, the bands after that one are woven in front of them.
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import type { Kind } from '../../engine/types'
import { getBook } from '../../books'
import { chaptersOf } from '../../books/long/chapters'
import { paintCloth, type Size } from './paint'
import { planOf, tallOf, type Band } from './plan'
import { eveningsOf, type Reader } from './words'
import { bareLoom, drawWeaving } from './weaving'

export type OwnClothProps = {
  book: { id: string; kind: Kind }
  reader: Reader // what they said and answered, as the store keeps it
  nowDone?: string // the section they are finishing right now, before the store has heard
  className?: string
  from?: number // how many bands are already woven when it starts; leave out for a finished cloth
  go?: boolean // false: wait at the loom
  tail?: number // pixels of bare warp left under the last band
  unit?: number // pixels for one unit of cloth, when it should not simply fill the box
  toCome?: number // bands still to come: their part of the loom stays bare
  onWoven?: () => void
  onBeat?: () => void
}
export const REST = 56 // bare warp kept for each band still to come, in the cloth's own units

export function useBands(book: { id: string }, reader: Reader, nowDone?: string) {
  const { thoughts, progress, finished, lang } = reader
  return useMemo(() => planOf(eveningsOf(reader, book.id, nowDone)), [thoughts, progress, finished, lang, book.id, nowDone])
}
/** The same as long as the weave is the same, so a word said later never starts the loom again. */
export const weaveOf = (bands: Band[]) => bands.map((b) => `${b.plain ? '-' : ''}${b.seed}`).join('|')
export function bandsLeft(bookId: string, woven: number) {
  const book = getBook(bookId)
  return book ? Math.max(0, (chaptersOf(book).length || book.sections.length) - woven) : 0
}

/** About a second a band. A long book is woven a little faster, so nobody waits more than about eight. */
export const secondsFor = (bands: number) => bands * Math.min(1.05, 8 / Math.max(1, bands))

export function OwnCloth({ book, reader, nowDone, className = '', from, go = true, tail = 0, unit, toCome = 0, onWoven, onBeat }: OwnClothProps) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null)
  const size = useRef<Size | null>(null), loom = useRef<{ key: string; bare: HTMLCanvasElement } | null>(null)
  const still = useReducedMotion()
  const bands = useBands(book, reader, nowDone)
  const at = useRef(from ?? bands.length)

  const paint = () => {
    const el = canvas.current, s = size.current
    if (!el || !s) return
    if (el.width !== Math.round(s.w * s.ratio) || el.height !== Math.round(s.h * s.ratio)) { el.width = Math.round(s.w * s.ratio); el.height = Math.round(s.h * s.ratio) }
    const key = `${s.w}x${s.h}`
    if (loom.current?.key !== key) loom.current = { key, bare: bareLoom(book.kind, s) }
    const tall = tallOf(bands), perUnit = unit ?? (s.h - tail) / (tall + toCome * REST || 1)
    const edges = bands.reduce((e, b) => [...e, e.at(-1)! + b.tall * perUnit], [0])
    const cloth = bands.length ? paintCloth(book.kind, bands, { ...s, h: Math.max(1, Math.round(tall * perUnit)) }) : loom.current.bare
    drawWeaving(el.getContext('2d')!, { cloth, bare: loom.current.bare, edges, at: Math.min(at.current, bands.length), size: s })
  }
  const latest = useRef(paint)
  latest.current = paint

  useLayoutEffect(() => {
    const measure = () => {
      const w = Math.round(box.current!.clientWidth), h = Math.round(box.current!.clientHeight)
      if (!w || !h) return
      size.current = { w, h, ratio: Math.min(devicePixelRatio || 1, 2.5, Math.sqrt(3_600_000 / (w * h))) }
      latest.current()
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(box.current!)
    return () => watch.disconnect()
  }, [])

  const calls = useRef({ onWoven, onBeat })
  calls.current = { onWoven, onBeat }
  useEffect(() => {
    if (from === undefined || still) { at.current = bands.length; latest.current(); if (go) calls.current.onWoven?.(); return }
    latest.current()
    if (!go || at.current >= bands.length) return
    const begin = at.current, perSecond = bands.length / secondsFor(bands.length)
    let frame = 0, start = 0, struck = Math.floor(begin)
    const step = (now: number) => {
      start ||= now
      at.current = Math.min(bands.length, begin + ((now - start) / 1000) * perSecond)
      if (at.current >= struck + 0.84) { struck++; calls.current.onBeat?.() }
      latest.current()
      if (at.current < bands.length) frame = requestAnimationFrame(step)
      else calls.current.onWoven?.()
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [weaveOf(bands), from, go, still, toCome])

  return <div ref={box} className={`cloth ${className}`} aria-hidden="true"><canvas ref={canvas} /></div>
}
