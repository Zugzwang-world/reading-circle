// The ways a link full of notes leaves this phone. The app sends nothing itself: the notes are inside the link, and the reader passes it on.
import { useRef, useState } from 'react'
import { say } from '../../engine/words'
import { Button, Icon } from '../../ui/parts'
import './SendIt.css'

/** words: what goes with the link in the message. fine: who can read what is inside. */
export function SendIt({ words, fine, link, done, onDone }: { words: string; fine: string; link: string; done: string; onDone: () => void }) {
  const [copied, setCopied] = useState(false)
  const field = useRef<HTMLInputElement>(null)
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
      <p>{fine}</p>
      <Button tone="ghost" onClick={onDone}>{done}</Button>
    </div>
  )
}
