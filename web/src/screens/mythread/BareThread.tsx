// Before anything is said: a bare thread, and the way to the shelf.
import { useEffect, useState } from 'react'
import { go, routes } from '../../engine/router'
import { useReader } from '../../engine/store'
import { Knot, ThreadPath } from '../../thread'
import { Button } from '../../ui/parts'
import { say } from '../../engine/words'

export default function BareThread() {
  const words = useReader((s) => s.words.length) // shown right below, so the heading speaks only of what they said
  const [slack, setSlack] = useState(0.7)
  useEffect(() => { const t = setTimeout(() => setSlack(0), 250); return () => clearTimeout(t) }, [])
  return (
    <section className="bareThread">
      <svg className="bareThread-thread" viewBox="0 0 390 170" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <ThreadPath d="M-900 56 C-300 56 70 62 195 104 C320 62 700 56 1300 56" slack={slack} width={3.4} />
        <Knot x={195} y={101} r={12} tied={false} />
      </svg>
      <h2>{words ? say('Nothing you said is tied to it yet') : say('Nothing is tied to it yet')}</h2>
      <p>{say('Read a few lines of any book and say one thing about them. That is the first knot, and it leads back to the line it came from.')}</p>
      <Button tone="main" onClick={() => go(routes.shelf)}>{say('Choose a book')}</Button>
    </section>
  )
}
