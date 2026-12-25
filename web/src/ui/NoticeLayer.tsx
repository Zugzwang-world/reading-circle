// Sits over every screen: the thread in the corner, and the return after a time away.
import { useEffect, useRef, useState } from 'react'
import { getReader, now, useReader } from '../engine/store'
import { useRoute } from '../engine/router'
import { LONG_GAP, arriveAt, gatherNotices, getArrival, placeIn, stillHere, takeArrival, waitingNotices } from '../engine/notices'
import type { Arrival, Place } from '../engine/notices'
import HangingThread from './notices/HangingThread'
import Return from './notices/Return'
import './NoticeLayer.css'

export default function NoticeLayer() {
  const { path, params } = useRoute()
  const notices = useReader((s) => s.notices)
  const progress = useReader((s) => s.progress)
  const sectionsDone = Object.values(progress).flatMap(Object.values).filter((p) => p.doneAt).length
  const [returning, setReturning] = useState<Place>()
  const [, wake] = useState(0)
  const shown = useRef<{ arrival?: Arrival; places: Set<string> }>({ places: new Set() })

  // Once a minute, and whenever the tab comes back, note that they are here. A long silence before that is a time away.
  useEffect(() => {
    const beat = () => {
      if (document.visibilityState !== 'visible') return
      if (now() - getReader().lastSeenAt > LONG_GAP) { takeArrival(); gatherNotices(); wake((n) => n + 1) }
      stillHere()
    }
    stillHere()
    const timer = setInterval(beat, 60_000)
    document.addEventListener('visibilitychange', beat)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', beat) }
  }, [])

  useEffect(gatherNotices, [sectionsDone])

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
