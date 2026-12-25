// The reader's words as Saaras hears them. There is room for three lines; older lines scroll up. A word keeps its
// place on the page, and only its colour changes once Saaras is done with it. Screen readers get the finished text
// from whoever shows this, not every change.
import { useEffect, useRef } from 'react'
import type { Said } from '../audio/live'
import { languageOf } from '../engine/languages'
import type { LangCode } from '../engine/types'
import './LiveWords.css'

const wordsOf = (text: string) => text.split(/\s+/).filter(Boolean)

export function LiveWords({ said, lang }: { said: Said; lang: LangCode }) {
  const box = useRef<HTMLParagraphElement>(null)
  const settled = wordsOf(said.settled)
  const words = [...settled, ...wordsOf(said.open)]

  useEffect(() => {
    const el = box.current
    if (!el) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ top: el.scrollHeight, behavior: still ? 'auto' : 'smooth' })
    el.toggleAttribute('data-older', el.scrollHeight > el.clientHeight + 4)
  }, [said])

  return (
    <p className="LiveWords" ref={box} lang={lang} style={{ fontFamily: `'${languageOf(lang).font}', var(--ui)` }} aria-hidden>
      {words.map((word, i) => <span key={i} data-open={i >= settled.length || undefined}>{word} </span>)}
    </p>
  )
}
