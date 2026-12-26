// The end of a sitting: each word, what it means, and when it comes back.
import { useEffect, useRef } from 'react'
import { getBook } from '../../books'
import { now, type KeptWord } from '../../engine/store'
import { whenBack } from '../../engine/when-back'
import { say } from '../../engine/words'
import { typeset } from '../../stages/read/typeset'
import { Knot } from '../../thread'
import { faceOf } from './face'
import WayBack from './WayBack'

export default function SittingEnd({ words, had }: { words: KeptWord[]; had: Record<string, boolean> }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [])
  return (
    <>
      <h1 ref={heading} tabIndex={-1}>{say('That is all for now.')}</h1>
      <ul className="words-end">
        {words.map((w) => {
          const own = getBook(w.bookId)!.language
          return (
            <li key={w.id}>
              <svg width="32" height="28" viewBox="-16 -14 32 28" aria-hidden="true"><Knot x={0} y={0} r={8} tied={had[w.id]} /></svg>
              <p className="words-phrase" lang={own} style={faceOf(own, 'var(--read)')}>{own === 'en-IN' ? typeset(w.phrase) : w.phrase}</p>
              <p lang={w.lang} style={faceOf(w.lang)}>{w.means}</p>
              <p className="words-when">{say(had[w.id] ? 'You had it.' : 'Not yet.')} {whenBack(w, now())}</p>
            </li>
          )
        })}
      </ul>
      <WayBack />
    </>
  )
}
