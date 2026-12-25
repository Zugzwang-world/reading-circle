// Before anything is said: a bare thread, and the way to the shelf.
import { useEffect, useState } from 'react'
import { go, routes } from '../../engine/router'
import { Knot, ThreadPath } from '../../thread'
import { Button } from '../../ui/parts'

export default function BareThread() {
  const [slack, setSlack] = useState(0)
  useEffect(() => { const t = setTimeout(() => setSlack(1), 250); return () => clearTimeout(t) }, [])
  return (
    <section className="bareThread">
      <svg className="bareThread-thread" viewBox="0 0 390 170" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <ThreadPath d="M-900 60 L-20 60 C90 76 110 76 195 92 C280 76 300 76 410 60 L1300 60" slack={slack} width={3.4} />
        <Knot x={195} y={99} r={12} tied={false} />
      </svg>
      <h2>Nothing is tied to it yet</h2>
      <p>Read a few lines of any book and say one thing about them. That is the first knot, and it leads back to the line it came from.</p>
      <Button tone="main" onClick={() => go(routes.shelf)}>Choose a book</Button>
    </section>
  )
}
