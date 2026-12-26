// The line where they met the word, in the book's own type, with the thread thrown round the word.
import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import type { LangCode } from '../../engine/types'
import { spanOf } from '../../engine/words-place'
import { typeset } from '../../stages/read/typeset'
import { faceOf } from './face'
import { stretchRound } from './stretch'

// Once round the word and over its own start, as a hand would throw a loop.
function roundWord(x: number, y: number, w: number, h: number) {
  const left = x - 4, right = x + w + 4, top = y - 1, bottom = y + h + 1
  const middle = (top + bottom) / 2, half = (left + right) / 2
  return `M${left + 9} ${top - 3}C${half} ${top - 3} ${right + 3} ${top - 1} ${right + 1} ${middle}C${right} ${bottom + 3} ${half + w * 0.2} ${bottom + 2} ${half} ${bottom + 1}C${half - w * 0.3} ${bottom + 1} ${left - 3} ${bottom + 1} ${left - 1} ${middle}C${left} ${top} ${left + 7} ${top - 1} ${left + 20} ${top + 1}`
}

export default function Sentence({ line, phrase, lang }: { line: string; phrase: string; lang: LangCode }) {
  const text = lang === 'en-IN' ? typeset(line) : line
  const { from, to } = spanOf(text, phrase)! // a word with no place in its line is never asked about
  const { before, word, after } = stretchRound(text, from, to)
  const still = useReducedMotion()
  const box = useRef<HTMLQuoteElement>(null)
  const mark = useRef<HTMLElement>(null)
  const [loops, setLoops] = useState<string[]>([]) // one for each row the words stand on
  useLayoutEffect(() => {
    const draw = () => {
      if (!box.current || !mark.current) return
      const frame = box.current.getBoundingClientRect()
      setLoops([...mark.current.getClientRects()].map((r) => roundWord(r.left - frame.left, r.top - frame.top, r.width, r.height)))
    }
    const watch = new ResizeObserver(draw)
    watch.observe(box.current!)
    // A font that arrives late moves the word along its row without changing the size of the box, so ask for this one and draw again.
    void document.fonts.load(getComputedStyle(box.current!).font, text).then(draw, draw)
    return () => watch.disconnect()
  }, [text])
  return (
    <blockquote ref={box} className="words-line" lang={lang} style={faceOf(lang, 'var(--read)')}>
      {before}<mark ref={mark}>{word}</mark>{after}
      <svg className="words-loop" aria-hidden="true">
        {loops.map((d, i) => <motion.path key={i} d={d} initial={{ pathLength: still ? 1 : 0.06 }} animate={{ pathLength: 1 }} transition={still ? { duration: 0 } : { duration: 0.42, ease: [0.3, 0.1, 0.2, 1] }} />)}
      </svg>
    </blockquote>
  )
}
