// What a reader can do with one line: hear it, mark it, or write a note on it.
// On a phone it sits at the bottom, under the thumb and clear of the words. On a wide screen it sits under the line.
import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import type { Thought } from '../../engine/types'
import { Button, Icon } from '../../ui/parts'
import { say } from '../../engine/words'

type Props = {
  top: number // under the line, in the sheet's own pixels; used on wide screens
  left: number
  number: number
  bookmarked: boolean
  notes: Thought[]
  still: boolean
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
  const field = useRef<HTMLTextAreaElement>(null)
  useEffect(() => { if (writing) field.current?.focus() }, [writing])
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
      className="read-tools" role="group" aria-label={say('Line {n}', { n: p.number })} style={{ '--top': `${p.top}px`, '--left': `${p.left}px` } as React.CSSProperties}
      initial={p.still ? { opacity: 0 } : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }}
      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
    >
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
    </motion.div>
  )
}
