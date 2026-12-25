// The cotton page the new lines arrive on. It opens with the author's own last line, so the join is plain to see,
// and a thread runs down the margin as far as the words have come.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Knot } from '../../thread'
import { languageOf } from '../../engine/languages'
import type { LangCode } from '../../engine/types'
import { sentences } from './sentences'
import { say, wordsLang } from '../../engine/words'

type Props = {
  before: { text: string; lang: LangCode; author: string }
  text: string
  lang: LangCode
  label: string
  idea?: string // what the reader's idea became, when it needed something from after the story's time
  kept: boolean
  editing: boolean
  still: boolean
  onEdit: (text: string) => void
  onBeat: (sentence: string, index: number) => void
  onWritten: () => void
}
const fontFor = (lang: LangCode) => (lang === 'en-IN' ? 'var(--read)' : `'${languageOf(lang).font}', var(--read)`)

export function WrittenPage({ before, text, lang, label, idea, kept, editing, still, onEdit, onBeat, onWritten }: Props) {
  // The words that arrive are fixed at the start. Later edits are shown at once, not written out again.
  const [arriving] = useState(text)
  const parts = useMemo(() => sentences(arriving).map((s) => s.split(/(?<=\s)/)), [arriving])
  const total = parts.reduce((n, p) => n + p.length, 0)
  const [shown, setShown] = useState(still ? total : 0)
  const done = shown >= total
  const tell = useRef({ onBeat, onWritten })
  tell.current = { onBeat, onWritten }

  // Which sentence the last word belongs to, and whether that word ends it.
  const place = useMemo(() => {
    let n = 0
    for (let i = 0; i < parts.length; i++) { n += parts[i].length; if (shown <= n) return { sentence: i, ends: shown === n } }
    return { sentence: parts.length - 1, ends: true }
  }, [parts, shown])

  useEffect(() => {
    if (done) return tell.current.onWritten()
    const wait = window.setTimeout(() => setShown((n) => n + 1), shown === 0 ? 500 : place.ends ? 420 : 74)
    return () => clearTimeout(wait)
  }, [shown, done, place.ends])
  useEffect(() => { if (!done) tell.current.onBeat(parts[place.sentence].join(''), place.sentence) }, [place.sentence, done, parts])

  // Keep the arriving words in view under the stage, until the reader takes the page into their own hands.
  const here = useRef<HTMLSpanElement>(null)
  const theirs = useRef(false)
  const aim = useRef<number | null>(null) // where the page is gliding to; measuring half way there would stop it across a line
  useEffect(() => {
    const take = () => { theirs.current = true }
    const ways = ['wheel', 'touchmove', 'keydown'] as const
    ways.forEach((w) => addEventListener(w, take, { passive: true }))
    return () => ways.forEach((w) => removeEventListener(w, take))
  }, [])
  useEffect(() => {
    if (done || theirs.current || !here.current || (aim.current !== null && Math.abs(scrollY - aim.current) > 1.5)) return
    const word = here.current.getBoundingClientRect()
    if (word.bottom < innerHeight * 0.84) return
    // Move by whole lines, so the stage's edge always falls between two of them and never across one.
    const words = here.current.parentElement!
    const line = parseFloat(getComputedStyle(words).lineHeight)
    const stage = Math.max(0, document.querySelector('.novel-theatre')?.getBoundingClientRect().bottom ?? 0)
    const first = words.getBoundingClientRect().top - stage // the stage's edge on the top of the first line
    // While there is room, stop at the line that says who wrote this. After that the words need the space.
    const said = (words.previousElementSibling?.getBoundingClientRect().top ?? 0) - stage
    const wanted = word.bottom - innerHeight * 0.66
    const top = said > line && word.bottom - said < innerHeight * 0.76 ? said : first + Math.max(0, Math.ceil((wanted - first) / line)) * line
    aim.current = Math.round(Math.min(scrollY + top, document.documentElement.scrollHeight - innerHeight))
    scrollTo({ top: aim.current, behavior: 'smooth' })
  }, [shown, done])

  const field = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (!field.current) return
    field.current.style.height = 'auto'
    field.current.style.height = `${field.current.scrollHeight + 4}px`
  }, [editing, text])
  useEffect(() => { if (editing) field.current?.focus({ preventScroll: true }) }, [editing])

  let n = 0
  return (
    <article className="novel-page" onClick={() => { if (!done) setShown(total) }}>
      <div className="novel-margin" aria-hidden>
        <span style={{ transform: `scaleY(${total ? shown / total : 1})` }} />
        <svg viewBox="-20 -20 40 40" data-shown={done || undefined}><Knot x={0} y={0} r={12} tied={kept} /></svg>
      </div>
      <p className="novel-before" lang={before.lang} style={{ fontFamily: fontFor(before.lang) }}>
        {before.text} <span lang={wordsLang()}>{say('The last line {author} wrote here', { author: say(before.author) })}</span>
      </p>
      {/* Said before the words, so nobody reads them as the author's. */}
      <div className="novel-label">
        <p>{label}</p>
        {idea && <p className="novel-idea">{idea}</p>}
      </div>
      {editing ? (
        <textarea ref={field} className="novel-text" aria-label={say('Change the words')} lang={lang} style={{ fontFamily: fontFor(lang) }} value={text} onChange={(e) => onEdit(e.target.value)} />
      ) : done ? (
        <p className="novel-text" lang={lang} style={{ fontFamily: fontFor(lang) }}>{text}</p>
      ) : (
        <p className="novel-text" lang={lang} style={{ fontFamily: fontFor(lang) }}>
          {parts.flatMap((words) => words.map((word) => { const at = n++; return <span key={at} ref={at === shown ? here : undefined} data-shown={at < shown || undefined}>{word}</span> }))}
        </p>
      )}
    </article>
  )
}
