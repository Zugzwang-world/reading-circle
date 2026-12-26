// Sits over every screen: the thread in the corner, and the return after a time away.
import { useEffect, useRef, useState } from 'react'
import { getReader, now, useReader } from '../engine/store'
import { useRoute } from '../engine/router'
import { LONG_GAP, arriveAt, gatherNotices, getArrival, placeIn, stillHere, takeArrival, tellOfWords, waitingNotices } from '../engine/notices'
import type { Arrival, Place } from '../engine/notices'
import { dayNumber } from '../engine/words-due'
import HangingThread from './notices/HangingThread'
import Return from './notices/Return'
import './NoticeLayer.css'

export default function NoticeLayer() {
  const { path, params } = useRoute()
  const notices = useReader((s) => s.notices)
  const progress = useReader((s) => s.progress)
  const words = useReader((s) => s.words)
  const ahead = useReader((s) => s.simulatedDays)
  const sectionsDone = Object.values(progress).flatMap(Object.values).filter((p) => p.doneAt).length
  const [returning, setReturning] = useState<Place>()
  const [, wake] = useState(0)
  const shown = useRef<{ arrival?: Arrival; places: Set<string> }>({ places: new Set() })

  // Once a minute, and whenever the tab comes back, note that they are here. A long silence before that is a time away.
  useEffect(() => {
    const beat = () => {
      if (document.visibilityState !== 'visible') return
      if (now() - getReader().lastSeenAt > LONG_GAP) { takeArrival(); gatherNotices(); wake((n) => n + 1) }
      else if (dayNumber(now()) !== dayNumber(getReader().lastSeenAt)) tellOfWords() // midnight passed with the app open
      stillHere()
    }
    stillHere()
    const timer = setInterval(beat, 60_000)
    document.addEventListener('visibilitychange', beat)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', beat) }
  }, [])

  // Looked for when the app opens, and again when a section is done, once its own ending has had the screen.
  const opened = useRef(false)
  useEffect(() => {
    if (!opened.current) { opened.current = true; gatherNotices(); return }
    const later = setTimeout(gatherNotices, 5000)
    return () => clearTimeout(later)
  }, [sectionsDone])

  // The words' note keeps up as words are deleted or answered, and as the clock is moved.
  useEffect(tellOfWords, [words, ahead])

  // Back on a page they had left half read: the thread is picked up before the page is read.
  const arrival = getArrival()
  const [screen, bookId, sectionId = 's1'] = path
  const stage = params.get('stage')
  useEffect(() => {
    if (shown.current.arrival !== arrival) shown.current = { arrival, places: new Set() }
    const key = `${bookId}/${sectionId}`
    const place = screen === 'read' && (!stage || stage === 'read') && arrival.gap >= LONG_GAP ? placeIn(arrival.state, bookId, sectionId) : undefined
    if (place && !shown.current.places.has(key)) {
      shown.current.places.add(key)
      setReturning(place)
    } else {
      // They went somewhere else with the back button, so the return goes too.
      setReturning((r) => (r && (screen !== 'read' || r.book.id !== bookId || r.section.id !== sectionId) ? undefined : r))
    }
    arriveAt(path)
  }, [screen, bookId, sectionId, stage, arrival])

  const here = `/${path.join('/')}`
  const waiting = waitingNotices(notices).filter((n) => n.to.split('?')[0] !== here)
  return (
    <>
      <HangingThread waiting={waiting} quiet={screen === 'read'} />
      {returning && <Return place={returning} away={arrival.gap} onBack={() => setReturning(undefined)} />}
    </>
  )
}
