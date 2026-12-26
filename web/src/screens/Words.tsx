// A sitting: words they kept come back on another day, one at a time, inside the line where they met them.
import { useEffect, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { go, routes } from '../engine/router'
import { getReader, now, scheduleWord, useReader, type KeptWord } from '../engine/store'
import { say } from '../engine/words'
import { afterHad, afterNotYet } from '../engine/words-due'
import { placeOfWord, waitingWords } from '../engine/words-place'
import { Icon } from '../ui/parts'
import { play } from '../ui/sound'
import NothingWaiting from './words/NothingWaiting'
import Question from './words/Question'
import SittingEnd from './words/SittingEnd'
import SittingThread from './words/SittingThread'
import './Words.css'

const MOST = 7 // words in one sitting

export default function Words() {
  const words = useReader((s) => s.words)
  useReader((s) => s.lang) // so the words round them change with it
  const still = useReducedMotion()
  // Chosen when they sit down. An answer takes a word out of what is waiting, and the sitting must not shift under them.
  const [ids] = useState(() => waitingWords(getReader().words, now()).slice(0, MOST).map((w) => w.id))
  const [had, setHad] = useState<Record<string, boolean>>({})
  const [at, setAt] = useState(0)
  const sitting = ids.map((id) => words.find((w) => w.id === id)).filter((w): w is KeptWord => !!w && !!placeOfWord(w))
  const word = sitting[at]
  const decided = word && had[word.id]

  // The knot is seen for a moment, then the next word comes.
  useEffect(() => {
    if (decided === undefined) return
    const next = setTimeout(() => setAt((i) => i + 1), still ? 600 : 1000)
    return () => clearTimeout(next)
  }, [decided, still])

  // Kept at once, so leaving here or loading the page again does not ask it a second time.
  const decide = (got: boolean) => {
    if (decided !== undefined) return
    scheduleWord(word.id, got ? afterHad(word, now()) : afterNotYet(now()))
    setHad({ ...had, [word.id]: got })
    play(got ? 'knot' : 'pluck')
  }

  return (
    <main className="words">
      <header className="words-top">
        <button type="button" className="words-back" onClick={() => go(routes.thread)} aria-label={say('Back to your thread')}><Icon name="back" /></button>
        {sitting.length > 0 && <SittingThread knots={sitting.map((w, i) => had[w.id] ?? (i === at ? false : undefined))} />}
        {word && <p className="words-count">{say('{n} of {all}', { n: at + 1, all: sitting.length })}</p>}
      </header>
      {!sitting.length ? <NothingWaiting words={words} />
        : word ? <Question key={word.id} word={word} had={decided} takeFocus={at > 0} onDecide={decide} />
        : <SittingEnd words={sitting} had={had} />}
      <p className="sr-only" role="status">{decided === undefined ? '' : say(decided ? 'You had it.' : 'Not yet.')}</p>
    </main>
  )
}
