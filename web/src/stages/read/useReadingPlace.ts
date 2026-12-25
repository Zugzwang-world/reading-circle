// Follows the reader's eye down the page: which line they are on, whether they reached the end,
// and whether the top bar should be out of the way. It also keeps their place for next time.
import { useCallback, useEffect, useRef, useState } from 'react'
import type { NumberedLine } from '../../engine/lines'
import type { Places } from './usePlaces'

// The eye starts near the top of the screen and ends lower down, so the first and last lines both get their turn.
const eyeStart = 0.3
const eyeTravel = 0.36
const route = () => location.hash.split('?')[0]

export function useReadingPlace(o: { lines: NumberedLine[]; places: Places | null; saved?: string; save: (lineId: string) => void; still: boolean; voice: boolean; leaving: boolean }) {
  const [lineId, setLineId] = useState(o.lines[0]?.id ?? '')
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
    const room = document.documentElement.scrollHeight - innerHeight
    const top = (places.pageTop + place.first + 4 - innerHeight * eyeStart) / (1 + (innerHeight * eyeTravel) / Math.max(1, room))
    scrollTo({ top: Math.max(0, top), behavior: how === 'jump' || still ? 'instant' : 'smooth' })
  }, [hush])

  // Coming back: go to the saved line once the fonts are in and positions are final.
  useEffect(() => {
    if (!o.places?.settled || restored.current) return
    restored.current = true
    if (!savedLine || savedLine === latest.current.lines[0]?.id || !o.places.lines[savedLine]) return
    const frame = requestAnimationFrame(() => {
      scrollToLine(savedLine, 'jump')
      setLineId(savedLine)
      setCameBack(savedLine)
    })
    return () => cancelAnimationFrame(frame)
  }, [o.places, savedLine, scrollToLine])

  // A short section can fit on one screen and never scroll, so the page is also looked at whenever it is measured.
  const lookAgain = useRef(() => {})
  useEffect(() => { if (o.places?.settled) lookAgain.current() }, [o.places])

  useEffect(() => {
    let frame = 0
    let before = scrollY
    let seen = ''
    const look = () => {
      frame = 0
      const { places, lines } = latest.current
      // While the page fades out it is already scrolled back to the top; that is not the reader moving.
      if (!places || !restored.current || latest.current.leaving || route() !== address.current) return
      const y = scrollY
      const room = document.documentElement.scrollHeight - innerHeight
      const eye = y + innerHeight * (eyeStart + eyeTravel * (room > 0 ? Math.min(1, y / room) : 1)) - places.pageTop
      let here = lines[0]?.id ?? ''
      for (const l of lines) if ((places.lines[l.id]?.first ?? Infinity) <= eye) here = l.id
      const ours = performance.now() < quietUntil.current // the page moved itself, so the reader is still on the same line
      if (!ours) setLineId(here)
      if (!ours && here !== seen && !latest.current.voice) keep(here) // while the voice reads, the voice keeps the place
      if (!ours) seen = here
      setAtEnd(!!places.loop && places.loop.y < y + innerHeight * 0.84 - places.pageTop)

      const moved = y - before
      if (Math.abs(moved) < 8) return
      before = y
      if (y < 72) setBarHidden(false)
      else if (!ours) setBarHidden(moved > 0)
    }
    const onScroll = () => { frame ||= requestAnimationFrame(look) }
    lookAgain.current = onScroll
    addEventListener('scroll', onScroll, { passive: true })
    return () => { removeEventListener('scroll', onScroll); cancelAnimationFrame(frame) }
  }, [keep])

  return { lineId, atEnd, barHidden, cameBack, keep, hush, scrollToLine }
}
