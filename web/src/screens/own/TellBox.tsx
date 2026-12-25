// The voice box, with one house rule: a long passage copied from a book is not kept.
// The reader's own words are what this is for, and the book's words belong to its writer.
import { useState } from 'react'
import type { LangCode } from '../../engine/types'
import VoiceBox from '../../ui/VoiceBox'
import { MOST_WORDS, wordCount } from './own-books'
import { say } from '../../engine/words'

type Props = { lang: LangCode; label: string; placeholder: string; cta: string; busy?: boolean; onSubmit: (text: string, by: 'voice' | 'typing') => void }

export default function TellBox({ onSubmit, ...rest }: Props) {
  const [pasted, setPasted] = useState('') // the start of a long paste, to see whether it is still there
  const [asked, setAsked] = useState(false)
  const onPaste = (e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData('text').trim()
    if (wordCount(text) > MOST_WORDS) setPasted(text.replace(/\s+/g, ' ').slice(0, 80))
  }
  const submit = (text: string, by: 'voice' | 'typing') => {
    if (pasted && text.replace(/\s+/g, ' ').includes(pasted)) return setAsked(true)
    setPasted('')
    onSubmit(text, by)
  }
  return (
    <div className="own-tell" onPaste={onPaste}>
      {pasted && (
        <p className="own-tell__note" role="status">
          {asked ? say('I have not kept that. Clear the copied part and tell me in a sentence or two of your own.') : say('That looks like a long piece from the book. A sentence or two in your own words is all I need.')}
        </p>
      )}
      <VoiceBox {...rest} onSubmit={submit} />
    </div>
  )
}
