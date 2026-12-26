// Something the reader said, held to a few lines until they ask for the rest. Their words are never changed.
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { languageOf } from '../../engine/languages'
import type { LangCode } from '../../engine/types'
import { say } from '../../engine/words'

// action: a button to stand beside the label instead of this quote's own, and whole says when it has opened the words.
type Props = { label: string; text: string; lang: LangCode; action?: ReactNode; whole?: boolean }

export default function Quote({ label, text, lang, action, whole }: Props) {
  const box = useRef<HTMLQuoteElement>(null)
  const [open, setOpen] = useState(false)
  const [long, setLong] = useState(false)

  useLayoutEffect(() => {
    const el = box.current!
    const measure = () => setLong(el.scrollHeight > el.clientHeight + 1)
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    void document.fonts?.ready.then(measure)
    return () => watch.disconnect()
  }, [text])

  return (
    <figure className="own-quote">
      <figcaption>
        <span>{label}</span>
        {action || ((long || open) && <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? say('Fold it away') : say('Read it all')}</button>)}
      </figcaption>
      <blockquote ref={box} className="own-last" data-open={open || whole || undefined} lang={lang} style={lang === 'en-IN' ? undefined : { fontFamily: `'${languageOf(lang).font}', var(--read)` }}>{text}</blockquote>
    </figure>
  )
}
