// Follows the reader's eye down the page: which line they are on, whether they reached the end,
// and whether the top bar should be out of the way. It also keeps their place for next time.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useMotionValue } from 'motion/react'
import type { NumberedLine } from '../../engine/lines'
import { GO_TO_LINE } from '../../engine/notices'
import { eyeAt, eyeStart, eyeTravel } from './eye'
import type { Places } from './usePlaces'

const route = () => location.hash.split('?')[0]

export function useReadingPlace(o: { lines: NumberedLine[]; places: Places | null; saved?: string; save: (lineId: string) => void; still: boolean; voice: boolean }) {
  const [lineId, setLineId] = useState(o.lines[0]?.id ?? '')
  const live = useRef(lineId) // the line under the eye this moment; the state above follows when the page comes to rest
  const moving = useMotionValue(false)
  const [atEnd, setAtEnd] = useState(false)
  const [barHidden, setBarHidden] = useState(false)
  const [cameBack, setCameBack] = useState<string | null>(null) // the saved line, once we have scrolled to it
  const [savedLine] = useState(o.saved) // read once: from here on the reader moves it
  const restored = useRef(false)
  const quietUntil = useRef(0) // our own scrolling should not hide the bar
  const address = useRef(route())
  const latest = useRef(o)
  latest.current = o

  // Saving on every line would write to storage all the time, so it waits for a short pause.
  const waiting = useRef<{ id: string; timer: number } | null>(null)
  const flush = useCallback(() => {
    if (!waiting.current) return
    clearTimeout(waiting.current.timer)
    latest.current.save(waiting.current.id)
    waiting.current = null
  }, [])
  const keep = useCallback((id: string) => {
    if (waiting.current) waiting.current.id = id
    else waiting.current = { id, timer: window.setTimeout(flush, 800) }
  }, [flush])
  useEffect(() => {
    addEventListener('pagehide', flush)
    return () => { removeEventListener('pagehide', flush); flush() }
  }, [flush])

  const hush = useCallback((ms: number) => { quietUntil.current = performance.now() + ms }, [])
  const scrollToLine = useCallback((id: string, how: 'jump' | 'glide') => {
    const { places, still } = latest.current
    const place = places?.lines[id]
    if (!places || !place) return
    hush(how === 'jump' ? 300 : 900)
    // Put the line exactly where the eye is taken to be, so the next small scroll does not count as a new line.
    const top = (places.pageTop + place.first + 4 - places.view * eyeStart) / (1 + (places.view * eyeTravel) / Math.max(1, places.room))
    scrollTo({ top: Math.max(0, top), behavior: how === 'jump' || still ? 'instant' : 'smooth' })
  }, [hush])

  // Coming back: go to the saved line once the fonts are in and positions are final.
  useEffect(() => {
    if (!o.places?.settled || restored.current) return
    if (!savedLine || savedLine === latest.current.lines[0]?.id || !o.places.lines[savedLine]) {
      restored.current = true
      return
    }
    // The page may be measured again before this frame comes, when the translation arrives or fails. Then the next one goes.
    const frame = requestAnimationFrame(() => {
      restored.current = true
      scrollToLine(savedLine, 'jump')
      live.current = savedLine
      setLineId(savedLine)
      setCameBack(savedLine)
    })
    return () => cancelAnimationFrame(frame)
  }, [o.places, savedLine, scrollToLine])

  // Someone picked the thread up again while this page was already open.
  useEffect(() => {
    const onGo = (e: Event) => {
      const id = (e as CustomEvent<string>).detail
      if (!latest.current.places?.lines[id]) return
      scrollToLine(id, 'glide')
      live.current = id
      setLineId(id)
      keep(id)
    }
    addEventListener(GO_TO_LINE, onGo)
    return () => removeEventListener(GO_TO_LINE, onGo)
  }, [scrollToLine, keep])

  // A short section can fit on one screen and never scroll, so the page is also looked at whenever it is measured.
  const lookAgain = useRef(() => {})
  useEffect(() => { if (o.places?.settled) lookAgain.current() }, [o.places])

  useEffect(() => {
    let frame = 0
    let rest = 0
    let before = scrollY
    let seen = ''
    const look = () => {
      frame = 0
      const { places, lines } = latest.current
      // While the page fades out it is already scrolled back to the top; that is not the reader moving.
      if (!places || !restored.current || route() !== address.current) return
      const y = scrollY
      const eye = eyeAt(places, y)
      let here = lines[0]?.id ?? ''
      for (const l of lines) if ((places.lines[l.id]?.first ?? Infinity) <= eye) here = l.id
      const ours = performance.now() < quietUntil.current // the page moved itself, so the reader is still on the same line
      if (!ours) live.current = here
      if (!ours && here !== seen && !latest.current.voice) keep(here) // while the voice reads, the voice keeps the place
      if (!ours) seen = here
      setAtEnd(!!places.loop && places.loop.y < y + places.view * 0.84 - places.pageTop)

      const moved = y - before
      if (Math.abs(moved) < 8) return
      before = y
      if (y < 72) setBarHidden(false)
      else if (!ours) setBarHidden(moved > 0)
    }
    // Drawing the whole page again for every line that goes by would make a slow phone stutter, so that waits for the page to rest.
    const settle = () => { moving.set(false); setLineId(live.current) }
    const onScroll = () => {
      frame ||= requestAnimationFrame(look)
      moving.set(true)
      clearTimeout(rest)
      rest = window.setTimeout(settle, 130)
    }
    lookAgain.current = onScroll
    addEventListener('scroll', onScroll, { passive: true })
    return () => { removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); clearTimeout(rest) }
  }, [keep, moving])

  return { lineId, live, moving, atEnd, barHidden, cameBack, keep, hush, scrollToLine }
}
