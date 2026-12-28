// Under the cloth: the one question about their own voice, and everything that follows a yes.
import { useEffect, useId, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { languageOf, languages } from '../../engine/languages'
import type { Book, LangCode } from '../../engine/types'
import { say } from '../../engine/words'
import { AIVoice, Button, Icon } from '../../ui/parts'
import { LanguageThread } from './LanguageThread'
import { ReadAloud } from './ReadAloud'
import { TwoStrands } from './TwoStrands'
import type { Heard, OwnVoiceState } from './useOwnVoice'
import './OwnVoice.css'
import './TwoTongues.css'

const face = (code: LangCode) => ({ fontFamily: code === 'en-IN' ? 'var(--read)' : `'${languageOf(code).font}', var(--ui)` })

// hearer: who is to hear it, when we know what they are called. reading: the language the writer reads the book in.
type Props = { voice: OwnVoiceState; hearer: string; book: Book; sectionId: string; lineId: string; reading: LangCode }

export function OwnVoice({ voice, hearer, book, sectionId, lineId, reading }: Props) {
  const still = useReducedMotion()
  const box = useRef<HTMLElement>(null)
  const id = useId()
  const { step, heard } = voice
  // After the yes, what happens next is brought onto the screen.
  const shows = `${step.at} ${heard?.state ?? ''}`
  useEffect(() => {
    if (step.at !== 'ask' && step.at !== 'no') box.current?.scrollIntoView({ block: 'nearest', behavior: still ? 'instant' : 'smooth' })
  }, [shows])

  return (
    <section ref={box} className="OwnVoice" aria-labelledby={id} data-at={step.at}>
      <TwoStrands two={step.at === 'making' || step.at === 'more' || step.at === 'made'} waiting={step.at === 'making' || heard?.state === 'getting'} level={voice.playing ? voice.level : undefined} />
      <h3 id={id} className={step.at === 'ask' || step.at === 'made' ? undefined : 'sr-only'}>
        {step.at === 'made'
          ? (hearer ? say('This is how {name} will hear you.', { name: hearer }) : say('This is how they will hear you.'))
          : (hearer ? say('Let {name} hear this in your own voice?', { name: hearer }) : say('Let them hear this in your own voice?'))}
      </h3>
      {step.at === 'ask' && (
        <>
          <p className="OwnVoice-promise">{say('Sarvam makes an AI copy of your voice from this recording. It can only say what you see here, in the languages of this app. It is deleted when you take it back, and after 14 days at the latest.')}</p>
          <div className="OwnVoice-choice">
            <Button tone="quiet" onClick={voice.yes}>{say('Yes, it is my own voice and I am over 18')}</Button>
            <Button tone="quiet" onClick={voice.no}>{say('No, use the app’s voice')}</Button>
          </div>
        </>
      )}
      {step.at === 'no' && (
        <div className="OwnVoice-row">
          <p>{say('The app’s voice will read it.')}</p>
          <Button tone="ghost" onClick={voice.ask}>{say('Use my voice after all')}</Button>
        </div>
      )}
      {step.at === 'making' && (
        <>
          <p className="OwnVoice-now" role="status">{say('Sarvam is making the copy. It can take half a minute.')}</p>
          <Button tone="ghost" onClick={voice.leaveOut}>{say('Leave my voice out')}</Button>
        </>
      )}
      {step.at === 'more' && <ReadAloud why={step.why} book={book} sectionId={sectionId} lineId={lineId} reading={reading} voice={voice} />}
      {step.at === 'made' && heard && <Hearing voice={voice} heard={heard} hearer={hearer} />}
      {step.at === 'failed' && <p className="OwnVoice-now" role="status">{say('Your voice could not be added just now. The note goes as it is, and nothing you said is lost.')}</p>}
    </section>
  )
}

// Their own words and what will be heard, one above the other, tied as they are on the friend's card.
function BothTongues({ voice, heard }: { voice: OwnVoiceState; heard: Heard }) {
  return (
    <div className="OwnVoice-both">
      <p className="OwnVoice-wrote" lang={voice.wrote} style={face(voice.wrote)}>{voice.words}</p>
      <p className="OwnVoice-tie">
        <span lang={voice.wrote} style={face(voice.wrote)}>{languageOf(voice.wrote).name}</span>
        <LanguageThread progress={1} />
        <span lang={heard.lang} style={face(heard.lang)}>{languageOf(heard.lang).name}</span>
      </p>
      <p className="OwnVoice-said" lang={heard.lang} style={face(heard.lang)}>{heard.text}</p>
      {!!heard.versions && heard.versions > 1 && <p className="OwnVoice-versions">{say('Sarvam wrote {n} versions and kept the one closest to your words.', { n: heard.versions })}</p>}
    </div>
  )
}

function Hearing({ voice, heard, hearer }: { voice: OwnVoiceState; heard: Heard; hearer: string }) {
  const row = useRef<HTMLDivElement>(null)
  const language = say(languageOf(heard.lang).english)
  const stale = heard.words !== voice.words // they have changed the note since this was said
  // The language in hand is kept in sight along its row.
  useEffect(() => {
    const along = row.current, on = along?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (along && on) along.scrollLeft = on.offsetLeft - (along.clientWidth - on.offsetWidth) / 2
  }, [heard.lang])
  const sounded = heard.state === 'ready' || heard.state === 'blocked'
  return (
    <>
      <div role="status">
        {heard.state === 'getting' && <p className="OwnVoice-now">{say('Getting it ready')}</p>}
        {heard.state === 'unsure' && (
          <p className="OwnVoice-now">{hearer
            ? say('No translation into {language} passed the check, so there is no voice in it. {name} can still read your own words.', { language, name: hearer })
            : say('No translation into {language} passed the check, so there is no voice in it. They can still read your own words.', { language })}</p>
        )}
        {heard.state === 'failed' && <p className="OwnVoice-now">{say('It could not be said in {language} just now.', { language })}</p>}
        {sounded && stale && <p className="OwnVoice-now">{say('Your words have changed. The note will say them as they are now.')}</p>}
      </div>
      {sounded && !stale && (heard.lang === voice.wrote
        ? <p className="OwnVoice-said" lang={heard.lang} style={face(heard.lang)}>{heard.text}</p>
        : <BothTongues voice={voice} heard={heard} />)}
      {heard.state === 'blocked' && <Button tone="quiet" className="OwnVoice-big" onClick={voice.again}><Icon name="play" />{say('Hear it')}<AIVoice /></Button>}
      <div className="OwnVoice-row">
        {(heard.state === 'ready' || heard.state === 'failed') && <Button tone="quiet" onClick={voice.again}><Icon name="sound" />{say('Hear it again')}<AIVoice on={voice.playing} /></Button>}
        <Button tone="ghost" onClick={voice.leaveOut}>{say('Leave my voice out')}</Button>
      </div>
      <fieldset className="OwnVoice-tongues">
        <legend>{say('Hear yourself in')}</legend>
        <div ref={row}>
          {languages.map((l) => (
            <button key={l.code} type="button" lang={l.code} style={{ fontFamily: `'${l.font}', var(--ui)` }} aria-pressed={l.code === heard.lang} onClick={() => voice.pick(l.code)}>{l.name}</button>
          ))}
        </div>
      </fieldset>
    </>
  )
}
