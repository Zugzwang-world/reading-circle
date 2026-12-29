// "What Sarvam does": one spoken answer in ten stations, one screen each, and an eleventh with every product as it ran. The land travels on with every step.
import { useCallback, useEffect, useState } from 'react'
import { Head } from '../parts/Bar'
import { Lens, StepView, Walk, type Link } from '../parts/Walk'
import { ranAs } from '../data/run'
import { steps } from '../data/steps'
import { useWide } from '../play/Journey'
import { Backdrop } from '../play/Backdrop'
import { Answers, Checks, Page, Speaks, Writes } from './sarvam-a'
import { Again, Kept, Marks, Tongues, Words } from './sarvam-b'
import { RanLine, RunStep } from './sarvam-run'
import { parse, stepTo } from './route'
import './sarvam.css'

const PICTURES = [Page, Writes, Checks, Speaks, Answers, Marks, Again, Tongues, Words, Kept]
/** Where a thread joins the picture to the lens, and when. */
const LINKS: Link[][] = [
  [{ id: 'id', at: 4.5 }],
  [{ id: 'q', at: 4.2 }],
  [{ id: 'proved', at: 4.4 }],
  [{ id: 'audio', at: 2.8 }],
  [{ id: 'said', at: 5.1 }],
  [{ id: 'choice', at: 4.6 }],
  [{ id: 'page', at: 4 }],
  [{ id: 'id', at: 2.6 }],
  [{ id: 'out', at: 6.8 }],
  [],
]

function Station({ i }: { i: number }) {
  const wide = useWide(), s = steps[i], Picture = PICTURES[i], ran = ranAs(s.model)
  if (!Picture) return <RunStep />
  const doors = s.id === 'kept' && (
    <div className="sv-doors"><a className="btn" href="#fool">Try to fool it</a><a className="btn btn-2" href="#read">Open a book</a></div>
  )
  return (
    <StepView title={s.title} act={doors} w={wide ? 36 : 22} h={wide ? 30 : 13} links={LINKS[i]}
      lens={<Lens product={s.product} model={s.model} note={s.note} rows={wide ? s.wide : s.tall} foot={ran && <RanLine r={ran} />} />}>
      <Picture wide={wide} />
    </StepView>
  )
}

const stepOf = (rest: string) => Math.min(steps.length, Math.max(1, parseInt(rest, 10) || 1)) - 1

export default function Sarvam({ rest }: { rest: string }) {
  // The address says where to begin, and changes as the walk goes on.
  const [at, setAt] = useState(() => stepOf(rest)), [seen, setSeen] = useState(rest)
  if (rest !== seen) { setSeen(rest); setAt(stepOf(rest)) }
  const onStep = useCallback((i: number) => { setAt(i); stepTo('sarvam', String(i + 1)) }, [])
  // the page's own name at the top leads back to the first step (the steps replace the address, so `rest` may not change)
  useEffect(() => { const f = () => { const p = parse(); if (p.page === 'sarvam') setAt(stepOf(p.rest)) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  const day = !!steps[at].day
  return (
    <main className="pg" data-tone={day ? 'day' : 'night'}>
      <Backdrop cam={at * 3} light={0.2 + (at * 3.8) / (steps.length - 1)} train={0.06 + at * 0.105} size={0.44} />
      <Head here="sarvam" day={day} />
      <h1 className="wk-sr">What Sarvam does</h1>
      <Walk steps={steps} at={at} onStep={onStep} Body={Station} />
    </main>
  )
}
