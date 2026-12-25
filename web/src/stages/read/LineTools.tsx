// What a reader can do with one line: hear it, mark it, or write a note on it.
// A strip of cloth that unrolls from the thread, over the page under the line, so no word moves. Above the line if there is no room below.
import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import type { Thought } from '../../engine/types'
import { Button, Icon } from '../../ui/parts'
import { say } from '../../engine/words'
import type { Place } from './usePlaces'

type Props = {
  place: Place // the line, in the sheet's own pixels
  pageTop: number
  left: number
  number: number
  bookmarked: boolean
  notes: Thought[]
  onListen: () => void
  onBookmark: () => void
  onNote: (text: string) => void
  onLeave: () => void // leave a note here for someone else
  onRemoveNote: (id: string) => void
  onClose: () => void
}

export function LineTools(p: Props) {
  const [writing, setWriting] = useState(false)
  const [text, setText] = useState('')
  const [above] = useState(() => p.place.bottom + p.pageTop - scrollY + 96 > innerHeight && p.place.top + p.pageTop - scrollY > 150)
  const strip = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (!writing) return
    field.current?.focus({ preventScroll: true })
    // The keyboard takes half the screen, now or in a moment. The field and its buttons stay above it.
    const show = () => {
      const box = strip.current!.getBoundingClientRect()
      const seen = window.visualViewport
      const under = box.bottom + 12 - ((seen?.offsetTop ?? 0) + (seen?.height ?? innerHeight))
      if (under > 0) scrollBy({ top: under, behavior: 'smooth' })
    }
    show()
    window.visualViewport?.addEventListener('resize', show)
    return () => window.visualViewport?.removeEventListener('resize', show)
  }, [writing])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') p.onClose() }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })
  const save = () => {
    if (!text.trim()) return
    p.onNote(text.trim())
    setText('')
    setWriting(false)
  }
  return (
    <motion.div
      ref={strip} className={`read-tools${above ? ' read-tools-above' : ''}`} role="group" aria-label={say('Line {n}', { n: p.number })}
      style={{ '--top': `${above ? p.place.top - 8 : p.place.bottom + 8}px`, '--left': `${p.left}px` } as React.CSSProperties} exit={{ opacity: 0, transition: { duration: 0.1 } }}
    >
     <div className="read-tools-cloth">
      {p.notes.length > 0 && !writing && (
        <ul className="read-tools-notes">
          {p.notes.map((n) => (
            <li key={n.id}>
              <p lang={n.lang}>{n.text}</p>
              {n.kind === 'note' && <button type="button" aria-label={say('Remove this note')} onClick={() => p.onRemoveNote(n.id)}><Icon name="close" size={18} /></button>}
            </li>
          ))}
        </ul>
      )}
      {writing ? (
        <div className="read-tools-write">
          <label htmlFor="read-note">{say('Your note on line {n}', { n: p.number })}</label>
          <textarea
            id="read-note" ref={field} rows={3} maxLength={600} value={text} placeholder={say('A thought, a question, a word to look up')}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) save() }}
          />
          <div className="read-tools-row">
            <Button tone="ghost" type="button" onClick={() => setWriting(false)}>{say('Not now')}</Button>
            <Button type="button" onClick={save} disabled={!text.trim()}>{say('Tie it here')}</Button>
          </div>
        </div>
      ) : (
        <div className="read-tools-row">
          <button type="button" onClick={p.onListen}><Icon name="sound" size={22} />{say('Listen from here')}</button>
          <button type="button" aria-pressed={p.bookmarked} onClick={p.onBookmark}><Icon name="bookmark" size={22} />{p.bookmarked ? say('Marked') : say('Bookmark')}</button>
          <button type="button" onClick={() => setWriting(true)}><Icon name="note" size={22} />{say('Note')}</button>
          <button type="button" onClick={p.onLeave}><Icon name="share" size={22} />{say('For someone')}</button>
        </div>
      )}
     </div>
     <i className="read-tools-roll" aria-hidden="true" />
    </motion.div>
  )
}
