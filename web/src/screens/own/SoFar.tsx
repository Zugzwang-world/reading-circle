// The story so far, in the reader's own sentences: folded to the last thing they said, opened to every chapter they told.
// Nothing here is rewritten or summed up.
import { useState } from 'react'
import { useSpeech } from '../../audio/useSpeech'
import { languageOf } from '../../engine/languages'
import { useSarvam } from '../../engine/awake'
import { useReader, type OwnBook } from '../../engine/store'
import type { LangCode, Thought } from '../../engine/types'
import { chapterInWords, say } from '../../engine/words'
import { AIVoice, Button, Icon } from '../../ui/parts'
import Quote from './Quote'

export default function SoFar({ book, thoughts }: { book: OwnBook; thoughts: Thought[] }) {
  const readerLang = useReader((s) => s.lang)
  const [open, setOpen] = useState(false)
  const speech = useSpeech()
  const sarvam = useSarvam()
  const inOrder = [...thoughts].sort((a, b) => a.at - b.at)
  const tellings = inOrder.filter((t) => t.kind === 'note')
  // A book kept from before can hold a sentence that is not tied to the thread. It is still the last thing they said.
  const told = inOrder.filter((t) => t.kind === 'note' || t.kind === 'answer').at(-1)
  const kept = book.said.at(-1)
  const last = told ?? (kept && { text: kept.text, lang: readerLang, kind: undefined })
  if (!last) return null

  // Each telling is read in the language it was said in, one after another.
  const pieces = tellings.flatMap((t) => inPieces(t.text).map((text) => ({ text, lang: t.lang })))
  const read = (i: number) => { if (pieces[i]) void speech.say(pieces[i].text, pieces[i].lang, () => read(i + 1)) }
  const busy = speech.state === 'speaking' || speech.state === 'loading'
  // The one button opens every telling, and the last thing said in full. It stands on the label's line, to take no room.
  const toggle = tellings.length > 0 && (
    <button type="button" aria-expanded={open} onClick={() => { speech.stop(); setOpen(!open) }}>{open ? say('Hide the story so far') : say('Show the story so far')}</button>
  )
  const quoted = !open || last.kind !== 'note' // once open, a last telling is already there to read

  return (
    <div className="own-sofar">
      {open && (
        <section className="own-sofar__all">
          <h2>{say('The story so far, as you told it')}</h2>
          {tellings.map((t) => (
            <div key={t.id}>
              <h3>{chapterInWords(t.sectionId)}</h3>
              <p lang={t.lang} style={fontOf(t.lang)}>{t.text}</p>
            </div>
          ))}
          {sarvam && (
            <Button tone="quiet" onClick={() => (busy ? speech.stop() : read(0))}>
              <Icon name={busy ? 'stop' : 'sound'} />{say({ idle: 'Hear it', loading: 'Getting the voice', speaking: 'Stop', failed: 'Try the voice again' }[speech.state])}<AIVoice on={speech.state === 'speaking'} />
            </Button>
          )}
        </section>
      )}
      {quoted ? <Quote label={say('Last time you said')} text={last.text} lang={last.lang} action={toggle} whole={open} /> : <div className="own-quote">{toggle}</div>}
    </div>
  )
}

const fontOf = (lang: LangCode) => (lang === 'en-IN' ? undefined : { fontFamily: `'${languageOf(lang).font}', var(--read)` })

// Bulbul takes 400 characters at a time, so a long telling is read in pieces, cut after a sentence where one ends.
function inPieces(text: string, most = 400): string[] {
  const pieces: string[] = []
  let rest = text.trim()
  while (rest.length > most) {
    const head = rest.slice(0, most + 1)
    const stop = Math.max(...['. ', '? ', '! ', '। ', '\n'].map((end) => head.lastIndexOf(end))) + 1
    const at = stop > most / 2 ? stop : head.lastIndexOf(' ') > 0 ? head.lastIndexOf(' ') : most
    pieces.push(rest.slice(0, at).trim())
    rest = rest.slice(at).trim()
  }
  return rest ? [...pieces, rest] : pieces
}
