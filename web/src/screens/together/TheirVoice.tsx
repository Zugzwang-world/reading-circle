// On a friend's card: the button that says the note in the voice of whoever left it, and who and what that is.
import { languageOf } from '../../engine/languages'
import type { LangCode } from '../../engine/types'
import { say } from '../../engine/words'
import { AIVoice, Button, Icon } from '../../ui/parts'
import type { useTheirVoice } from './useTheirVoice'

type Props = { voice: ReturnType<typeof useTheirVoice>; who: string; from: LangCode; reader: LangCode; onHear: () => void }

export function TheirVoice({ voice, who, from, reader, onHear }: Props) {
  if (voice.state === 'gone') return <p className="Opening-gone" role="status">{who ? say('{name} took their voice back. The app’s voice can read it.', { name: who }) : say('They took their voice back. The app’s voice can read it.')}</p>
  const named = (code: LangCode) => say(languageOf(code).english)
  // When they wrote in the reader's own language there is nothing to say about which one it will be.
  const plain = voice.lang === from && from === reader
  const label = plain
    ? (who ? say('Hear {name} say it', { name: who }) : say('Hear them say it'))
    : (who ? say('Hear {name} say it in {language}', { name: who, language: named(voice.lang) }) : say('Hear them say it in {language}', { language: named(voice.lang) }))
  return (
    <div className="Opening-theirs">
      <Button tone="quiet" disabled={voice.state === 'getting'} onClick={voice.playing ? voice.stop : onHear}>
        <Icon name={voice.playing ? 'stop' : 'play'} />{voice.playing ? say('Stop') : voice.state === 'getting' ? say('Getting it ready') : label}<AIVoice on={voice.playing} />
      </Button>
      <p>
        {who ? say('{name} said this in {language}.', { name: who, language: named(from) }) : say('They said this in {language}.', { language: named(from) })}
        {' '}{voice.translated && <>{say('Sarvam compared the {language2} with it.', { language2: named(voice.lang) })}{' '}</>}
        {who ? say('The voice is an AI copy, made with {name}’s yes.', { name: who }) : say('The voice is an AI copy, made with their yes.')}
      </p>
      {voice.state === 'failed' && <p role="alert">{say('The voice is not coming through just now.')}</p>}
    </div>
  )
}
