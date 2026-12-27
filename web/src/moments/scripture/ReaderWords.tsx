// One reader's words, with who said them, when, and where they can be checked.
import { useEffect, useState } from 'react'
import { api } from '../../engine/api'
import { useSarvam } from '../../engine/awake'
import { languageOf } from '../../engine/languages'
import { showTrace } from '../../engine/trace'
import type { LangCode, View } from '../../engine/types'
import { AIVoice, Button, Icon } from '../../ui/parts'
import { useSpeech } from './useSpeech'
import { say } from '../../engine/words'
import './ReaderWords.css'

type Props = { view: View; from: LangCode; lang: LangCode; onTouch?: () => void }

export default function ReaderWords({ view, from, lang, onTouch }: Props) {
  const speech = useSpeech()
  const sarvam = useSarvam()
  const [carried, setCarried] = useState<string>()
  const [step, setStep] = useState<'original' | 'busy' | 'carried' | 'failed'>('original')
  useEffect(() => { setCarried(undefined); setStep('original'); speech.stop() }, [view.id, lang])

  const inTheirs = step === 'carried' && carried !== undefined
  const text = inTheirs ? carried : view.text
  const shownIn = inTheirs ? lang : from
  const theirs = languageOf(lang)

  async function carry() {
    onTouch?.()
    speech.stop()
    if (inTheirs) return setStep('original')
    if (carried) return setStep('carried')
    setStep('busy')
    try {
      const reply = await api.carry({ text: view.text, from, to: lang, closely: view.form === 'quote' })
      showTrace(say('Put this view into {language}', { language: say(theirs.english) }), reply.trace)
      setCarried(reply.text)
      setStep('carried')
    } catch { setStep('failed') }
  }
  const hear = () => {
    onTouch?.()
    if (speech.state === 'idle' || speech.state === 'failed') void speech.say(text, shownIn)
    else speech.stop()
  }

  const quoted = view.form === 'quote' && !/^[“"]/.test(text)
  return (
    <article className="reader-words">
      <header>
        <h2>{say(view.who)}</h2>
        <p>{say(view.when)}</p>
      </header>
      {view.form === 'summary' && <p className="reader-words-ours">{say('In our words, from {source}', { source: view.source.name })}</p>}
      <blockquote data-form={view.form} data-long={text.length > 260 || undefined} lang={shownIn} style={inTheirs ? { fontFamily: `'${theirs.font}', var(--ui)` } : undefined}>
        {quoted ? `“${text}”` : text}
      </blockquote>
      {inTheirs && <p className="reader-words-ours">{say('Translated into {language} by Sarvam', { language: say(theirs.english) })}</p>}
      <a href={view.source.url} target="_blank" rel="noreferrer" onClick={onTouch}>{view.source.name}</a>
      <div className="reader-words-actions">
        {sarvam && (
          <Button tone="quiet" onClick={hear} aria-busy={speech.state === 'loading'}>
            <Icon name={speech.state === 'playing' ? 'stop' : 'sound'} />
            {{ idle: say('Hear it'), loading: say('Getting the voice'), playing: say('Stop'), failed: say('Try the voice again') }[speech.state]}<AIVoice on={speech.state === 'playing'} />
          </Button>
        )}
        {lang !== from && (sarvam || carried) && (
          <Button tone="quiet" onClick={carry} disabled={step === 'busy'}>
            <Icon name="language" />
            {step === 'busy' ? say('Translating') : step === 'failed' ? say('Try translating again') : inTheirs ? say('Back to {language}', { language: say(languageOf(from).english) }) : <span lang={lang} style={{ fontFamily: `'${theirs.font}', var(--ui)` }}>{theirs.name}</span>}
          </Button>
        )}
      </div>
    </article>
  )
}
