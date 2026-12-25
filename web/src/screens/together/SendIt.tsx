// The ways a tied note leaves this phone. The app sends nothing itself: the note is inside the link, and the reader passes it on.
import { useRef, useState } from 'react'
import type { Note } from '../../engine/together'
import { say } from '../../engine/words'
import { Button, Icon } from '../../ui/parts'

export function SendIt({ note, link, title, onDone }: { note: Note; link: string; title: string; onDone: () => void }) {
  const [copied, setCopied] = useState(false)
  const field = useRef<HTMLInputElement>(null)
  const words = note.from
    ? say('{name} left you a note at one line of {title}. It opens when you reach that line.', { name: note.from, title })
    : say('There is a note for you at one line of {title}. It opens when you reach that line.', { title })
  const canShare = typeof navigator.share === 'function'
  // On a phone this opens WhatsApp itself, so the link goes straight from this app to that one.
  const phone = matchMedia('(pointer: coarse)').matches

  async function copy() {
    try { await navigator.clipboard.writeText(link); setCopied(true) } catch { field.current?.focus(); field.current?.select() }
  }
  return (
    <div className="SendIt">
      {canShare && <Button onClick={() => void navigator.share({ text: words, url: link }).catch(() => {})}><Icon name="share" />{say('Send it')}</Button>}
      {phone && <a className={`kit-button ${canShare ? 'kit-quiet' : 'kit-main'}`} href={`whatsapp://send?text=${encodeURIComponent(`${words}\n${link}`)}`}>{say('Send on WhatsApp')}</a>}
      <Button tone={canShare || phone ? 'quiet' : 'main'} onClick={() => void copy()}><Icon name={copied ? 'check' : 'note'} />{copied ? say('Copied') : say('Copy the link')}</Button>
      <input ref={field} className="SendIt-link" readOnly value={link} aria-label={say('The link')} onFocus={(e) => e.target.select()} />
      <p>{say('Anyone who has this link can read the note. It travels inside the link itself, so no server keeps it. Sarvam sees the words only if they are translated or read aloud.')}</p>
      <Button tone="ghost" onClick={onDone}>{say('Back to the book')}</Button>
    </div>
  )
}
