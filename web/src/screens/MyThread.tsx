// Their whole reading life as one thread. Every knot is something they said, and it leads back to the exact line.
import { useEffect, useMemo, useState } from 'react'
import { go, routes } from '../engine/router'
import { useReader } from '../engine/store'
import { Button, Icon } from '../ui/parts'
import BareThread from './mythread/BareThread'
import Care from './mythread/Care'
import LongThread from './mythread/LongThread'
import { knotsOf, takeOff, tieBack } from './mythread/knots'
import type { SaidKnot } from './mythread/knots'
import './MyThread.css'

export default function MyThread() {
  const thoughts = useReader((s) => s.thoughts)
  const progress = useReader((s) => s.progress)
  const finished = useReader((s) => s.finished)
  const ownBooks = useReader((s) => s.ownBooks)
  const lang = useReader((s) => s.lang)
  const knots = useMemo(() => knotsOf({ thoughts, progress, finished, ownBooks, lang }), [thoughts, progress, finished, ownBooks, lang])
  const [gone, setGone] = useState<SaidKnot>()

  useEffect(() => {
    if (!gone) return
    const later = setTimeout(() => setGone(undefined), 7000)
    return () => clearTimeout(later)
  }, [gone])

  const said = knots.filter((k) => k.type === 'said')
  const from = new Set(said.map((k) => k.title)).size
  return (
    <main className="myThread">
      <header className="myThread-head">
        <button type="button" className="myThread-back" onClick={() => go(routes.shelf)} aria-label="Back to the shelf"><Icon name="back" /></button>
        <h1 className="myThread-title">Your thread</h1>
        {said.length > 0 && <p className="myThread-count">{said.length} {said.length === 1 ? 'thing' : 'things'} you said, from {from} {from === 1 ? 'book' : 'books'}</p>}
      </header>
      {knots.length ? <LongThread knots={knots} onTakeOff={(k) => { takeOff(k); setGone(k) }} /> : <BareThread />}
      <Care knots={knots} />
      {gone && (
        <div className="myThread-undo" role="status">
          <p>That knot is off your thread.</p>
          <Button tone="ghost" onClick={() => { tieBack(gone); setGone(undefined) }}>Tie it back on</Button>
        </div>
      )}
    </main>
  )
}
