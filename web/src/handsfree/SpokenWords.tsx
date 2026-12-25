// The line in the air, large. Each word lights up close to the moment it is spoken, for eyes that read slowly.
import { useEffect, useMemo, useRef } from 'react'
import type { LangCode } from '../engine/types'
import { readingFont } from '../stages/say/ProofLines'
import { languageOf } from '../engine/languages'
import * as voice from './voice'
import type { Scene } from './run'

const sizeFor = (text: string) => (text.length < 46 ? 'huge' : text.length < 110 ? 'large' : text.length < 200 ? 'middle' : 'small')

export default function SpokenWords({ words, lang, look, live }: { words: string; lang: LangCode; look: Scene['look']; live: boolean }) {
  const line = useRef<HTMLParagraphElement>(null)
  // Where each word begins, as a part of the whole line.
  const pieces = useMemo(() => {
    let at = 0
    return words.split(/\s+/).filter(Boolean).map((word) => {
      const from = at / words.length
      at += word.length + 1
      return { word, from }
    })
  }, [words])

  useEffect(() => {
    if (!live) return
    let frame = 0
    const follow = () => {
      const said = voice.progress()
      const spans = line.current?.children ?? []
      pieces.forEach((p, i) => { if (said > p.from) (spans[i] as HTMLElement | undefined)?.setAttribute('data-said', '') })
      frame = requestAnimationFrame(follow)
    }
    frame = requestAnimationFrame(follow)
    return () => cancelAnimationFrame(frame)
  }, [pieces, live])

  const font = look === 'own' ? { fontFamily: `'${languageOf(lang).font}', var(--display)` } : readingFont(lang)
  return (
    <p className="HandsFree-words" data-look={look} data-size={sizeFor(words)} data-live={live || undefined} lang={lang} style={font} ref={line}>
      {pieces.map((p, i) => <span key={i}>{p.word}{' '}</span>)}
    </p>
  )
}
