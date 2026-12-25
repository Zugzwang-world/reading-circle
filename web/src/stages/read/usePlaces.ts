// Where every line sits on the page, in pixels from the top of the sheet.
// The thread, the knots, the line numbers, the margin notes and the saved place all read from this one measurement.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import { viewHeight } from './eye'

export type Place = {
  top: number // the top of the line's first row
  bottom: number // the bottom of its last row
  first: number // the middle of its first row
  last: number // the middle of its last row
  rows: number
}
export type Places = {
  pageTop: number // the sheet's own distance from the top of the document
  width: number
  height: number
  view: number // the height of the screen
  room: number // how far the page can scroll
  textLeft: number
  textRight: number
  lines: Record<string, Place>
  loop?: { x: number; y: number; end: number } // the end of the section: middle of the loop, and the top of the button
  settled: boolean // true once the fonts are in, so positions will not jump
}

function measure(sheet: HTMLElement, settled: boolean): Places {
  const box = sheet.getBoundingClientRect()
  const lines: Places['lines'] = {}
  sheet.querySelectorAll<HTMLElement>('[data-line]').forEach((el) => {
    const rows = el.getClientRects()
    if (!rows.length) return
    const a = rows[0]
    const z = rows[rows.length - 1]
    lines[el.dataset.line!] = {
      top: a.top - box.top, bottom: z.bottom - box.top,
      first: a.top - box.top + a.height / 2, last: z.top - box.top + z.height / 2, rows: rows.length,
    }
  })
  const text = sheet.querySelector('[data-text]')?.getBoundingClientRect()
  const loop = sheet.querySelector('[data-loop]')?.getBoundingClientRect()
  const view = viewHeight()
  return {
    view, room: Math.max(0, document.documentElement.scrollHeight - view),
    pageTop: box.top + scrollY, width: box.width, height: box.height, lines, settled,
    textLeft: text ? text.left - box.left : 0,
    textRight: text ? text.right - box.left : box.width,
    loop: loop && { x: loop.left - box.left + loop.width / 2, y: loop.top - box.top + loop.height / 2, end: loop.bottom - box.top },
  }
}

// look: anything that changes how the text is laid out (language, size, a turned line). A new value measures again.
export function usePlaces(sheet: RefObject<HTMLElement | null>, look: string) {
  const [places, setPlaces] = useState<Places | null>(null)
  const settled = useRef(false)
  const again = useCallback(() => { if (sheet.current) setPlaces(measure(sheet.current, settled.current)) }, [sheet])

  useLayoutEffect(again, [again, look])
  useEffect(() => {
    if (!sheet.current) return
    // Drawn in the same frame: a font that arrives late must not show the lines moved and then moved back.
    const watch = new ResizeObserver(() => flushSync(again))
    watch.observe(sheet.current)
    let view = viewHeight()
    const onResize = () => { if (viewHeight() !== view) { view = viewHeight(); again() } }
    addEventListener('resize', onResize)
    let gone = false
    void document.fonts.ready.then(() => requestAnimationFrame(() => {
      if (gone) return
      settled.current = true
      again()
    }))
    return () => { gone = true; watch.disconnect(); removeEventListener('resize', onResize) }
  }, [again, sheet])
  return places
}
