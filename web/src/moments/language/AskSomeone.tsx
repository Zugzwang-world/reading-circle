// A person's explanation is the real thing, so the line and the question can go to someone who speaks the language.
import { useState } from 'react'
import type { Book, Line } from '../../engine/types'
import { languageOf } from '../../engine/languages'
import { Button, Icon } from '../../ui/parts'
import { say } from '../../engine/words'

// stuck: the words nobody here was sure of, so the question can name them.
// failed: nothing arrived, so nobody was unsure of anything; asking a person is simply another way in.
// own: the story is in the reader's own language, so "someone who speaks it" would be the reader.
export function AskSomeone({ book, line, own, failed, unsure, stuck }: { book: Book; line: Line; own: boolean; failed: boolean; unsure: boolean; stuck: string[] }) {
  const [said, setSaid] = useState('')
  const native = languageOf(book.language).english
  const to = { language: say(native) }
  const opening = say('I am reading "{title}" by {author} in {language}, and I stopped at this line:', { title: say(book.title), author: say(book.author), language: say(native) })
  const missed = stuck.length > 0 ? `${say('I could not make out: {words}.', { words: stuck.join(', ') })} ` : ''
  const message = `${opening}\n\n${line.text}\n\n${missed}${say('What do you hear in it?')}`

  async function send() {
    try {
      if (navigator.share) { await navigator.share({ text: message }); return setSaid('') }
      await navigator.clipboard.writeText(message)
      setSaid(say('Copied. Paste it to someone who would know.'))
    } catch (err) {
      if ((err as Error).name !== 'AbortError') setSaid(say('That did not work here. You can copy the line by hand.'))
    }
  }
  return (
    <div className="language-ask">
      <p>{failed
        ? own ? say('Or ask someone older at home.') : say('Or ask someone who speaks {language}.', to)
        : unsure
          ? own ? say('We were not sure of all of this line. Someone older at home can tell you the rest.') : say('We were not sure of all of this line. Someone who speaks {language} can tell you the rest.', to)
          : own ? say('Is there someone older at home you could ask?') : say('Do you know someone who speaks {language}?', to)}</p>
      <Button tone={unsure ? 'main' : 'quiet'} onClick={send}><Icon name="share" /> {say('Ask them about this line')}</Button>
      {said && <p role="status">{said}</p>}
    </div>
  )
}
