// Their whole reading life as one thread. Every knot is something they said, and it leads back to the exact line.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { go, routes } from '../engine/router'
import { removeWord, restoreWord, useReader, type KeptWord } from '../engine/store'
import { Button, Icon } from '../ui/parts'
import BareThread from './mythread/BareThread'
import Care from './mythread/Care'
import LongThread from './mythread/LongThread'
import WordsKept from './mythread/WordsKept'
import { knotsOf, takeOff, tieBack } from './mythread/knots'
import type { SaidKnot } from './mythread/knots'
import './MyThread.css'
import { say } from '../engine/words'

export default function MyThread() {
  const thoughts = useReader((s) => s.thoughts)
  const progress = useReader((s) => s.progress)
  const finished = useReader((s) => s.finished)
  const ownBooks = useReader((s) => s.ownBooks)
  const lang = useReader((s) => s.lang)
  const knots = useMemo(() => knotsOf({ thoughts, progress, finished, ownBooks, lang }), [thoughts, progress, finished, ownBooks, lang])
  const [gone, setGone] = useState<{ said: string; undo: string; back: () => void }>() // what was just taken off, and the way back

  useEffect(() => {
    if (!gone) return
    const later = setTimeout(() => setGone(undefined), 7000)
    return () => clearTimeout(later)
  }, [gone])

  const off = useCallback((k: SaidKnot) => { takeOff(k); setGone({ said: 'That knot is off your thread.', undo: 'Tie it back on', back: () => tieBack(k) }) }, [])
  const offWord = useCallback((w: KeptWord) => { removeWord(w.id); setGone({ said: 'That word is off your list.', undo: 'Put it back', back: () => restoreWord(w) }) }, [])
  const said = knots.filter((k) => k.type === 'said')
  const from = new Set(said.map((k) => k.title)).size
  return (
    <main className="myThread">
      <header className="myThread-head">
        <button type="button" className="myThread-back" onClick={() => go(routes.shelf)} aria-label={say('Back to the shelf')}><Icon name="back" /></button>
        <h1 className="myThread-title">{say('Your thread')}</h1>
        {said.length > 0 && <p className="myThread-count">{say(said.length === 1 ? '1 thing you said' : from === 1 ? '{n} things you said, from 1 book' : '{n} things you said, from {books} books', { n: said.length, books: from })}</p>}
      </header>
      {knots.length ? <LongThread knots={knots} onTakeOff={off} /> : <BareThread />}
      <WordsKept onRemove={offWord} />
      <Care knots={knots} />
      {gone && (
        <div className="myThread-undo" role="status">
          <p>{say(gone.said)}</p>
          <Button tone="ghost" onClick={() => { gone.back(); setGone(undefined) }}>{say(gone.undo)}</Button>
        </div>
      )}
    </main>
  )
}
