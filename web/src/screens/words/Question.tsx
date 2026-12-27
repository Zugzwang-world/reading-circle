// One word: its line, what they make of it, and then the meaning they kept beside their own words. They decide
// whether they had it. What they say stays on this screen only and is gone with it.
import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { useSpeech } from '../../audio/useSpeech'
import { follow, toLine } from '../../engine/notices'
import { useSarvam } from '../../engine/awake'
import { useReader, type KeptWord } from '../../engine/store'
import { say } from '../../engine/words'
import { placeOfWord } from '../../engine/words-place'
import { AIVoice, Button, Icon } from '../../ui/parts'
import { VoiceBox } from '../../ui/VoiceBox'
import { faceOf } from './face'
import Sentence from './Sentence'

type Props = {
  word: KeptWord
  had?: boolean // what they decided, once they have
  takeFocus: boolean // the word before this one was under the finger or the keyboard
  onDecide: (had: boolean) => void
}

export default function Question({ word, had, takeFocus, onDecide }: Props) {
  const { book, section, line } = placeOfWord(word)!
  const lang = useReader((s) => s.lang)
  const [answer, setAnswer] = useState<string>() // their words; '' when they asked to be shown
  const voice = useSpeech()
  const sarvam = useSarvam()
  const heading = useRef<HTMLHeadingElement>(null)
  const both = useRef<HTMLDivElement>(null)
  const shown = answer !== undefined
  const hearing = voice.state === 'speaking'

  useEffect(() => {
    scrollTo(0, 0)
    if (takeFocus) heading.current?.focus({ preventScroll: true })
  }, [])
  useEffect(() => {
    if (!shown) return
    scrollTo({ top: 0, behavior: 'smooth' })
    both.current?.focus({ preventScroll: true })
  }, [shown])

  const show = (text: string) => {
    voice.stop()
    setAnswer(text)
  }
  const showMe = <Button type="button" tone="ghost" onClick={() => show('')}>{say('Show me')}</Button>

  return (
    <motion.div className="words-one" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.22 }}>
      <figure className="words-page" data-kind={book.kind}>
        <Sentence line={line.text} phrase={word.phrase} lang={book.language} />
        <figcaption>
          <cite>{say(book.title)}</cite>
          <Button type="button" tone="ghost" onClick={() => follow(toLine(book.id, section.id, line.id))}>{say('Open this page')}</Button>
          {sarvam && (
            <Button type="button" tone="ghost" onClick={() => (hearing ? voice.stop() : void voice.say(word.phrase, book.language))} disabled={voice.state === 'loading'}>
              <Icon name={hearing ? 'stop' : 'sound'} size={20} />{say({ idle: 'Hear the word', loading: 'Getting the voice', speaking: 'Stop', failed: 'Try the voice again' }[voice.state])}<AIVoice on={hearing} />
            </Button>
          )}
        </figcaption>
      </figure>

      <h1 data-asked ref={heading} tabIndex={-1}>{say('What does it mean here?')}</h1>

      {!shown ? (
        // The voice stops as soon as they start to answer, so the microphone never hears it.
        <div onClickCapture={() => voice.stop()}>
          <VoiceBox book={book} section={section} lang={lang} label={say('Your answer')} placeholder={book.kind === 'children' ? say('Type what the child says') : say('Say it in your own words')} cta={say('See what it means')} onSubmit={show} also={showMe} />
          {book.kind === 'children' && <p className="words-nomic">{say('There is no microphone here, because a child’s voice is never recorded.')}</p>}
        </div>
      ) : (
        <>
          <div ref={both} tabIndex={-1} className="words-both" data-two={answer ? '' : undefined}>
            {answer && (
              <section>
                <h2>{say('You said')}</h2>
                <p lang={lang} style={faceOf(lang)}>{answer}</p>
              </section>
            )}
            <section>
              <h2>{say('The meaning you kept')}</h2>
              <p lang={word.lang} style={faceOf(word.lang)}>{word.means}</p>
            </section>
          </div>
          <div className="words-foot words-decide">
            <Button type="button" tone="quiet" aria-pressed={had === true} onClick={() => onDecide(true)}>{say('I had it')}</Button>
            <Button type="button" tone="quiet" aria-pressed={had === false} onClick={() => onDecide(false)}>{say('Not yet')}</Button>
          </div>
        </>
      )}
    </motion.div>
  )
}
