// Speak the note instead of typing it. Sarvam writes it down, and the writer still sees and can change every word.
import { useState } from 'react'
import { wordsIn } from '../../audio/words'
import { voiceSupport } from '../../audio/recorder'
import { api } from '../../engine/api'
import { useSarvam } from '../../engine/awake'
import { hasPart } from '../../engine/parts'
import { showTrace } from '../../engine/trace'
import type { LangCode } from '../../engine/types'
import { say } from '../../engine/words'
import { Icon } from '../../ui/parts'
import VoiceString from '../../ui/VoiceString'
import '../../ui/VoiceBox.css'
import { useTake, type Take } from './useTake'

// heard: every word as it was said. text: the words to write. tidied: whether Sarvam took anything out of them.
export type SaidAloud = { heard: string; text: string; lang: LangCode | null; tidied: boolean; sound: Blob }
const FEWEST = 3 // words, before we believe somebody spoke whom the device did not hear (audio/words.ts)

/** With the voice part on, the words come back tidied, along with the recording they were in. */
async function tidiedWords({ sound, spoken }: Take, book: string, lang: LangCode): Promise<SaidAloud | null> {
  try {
    const reply = await api.tidy(sound, { book: spoken ? book : undefined, lang })
    showTrace('Wrote down your note', reply.trace)
    const text = reply.text.trim()
    if (!text || (!spoken && text.split(/\s+/).length < FEWEST)) return null
    return { heard: reply.tidied ? reply.heard.trim() : text, text, lang: reply.lang, tidied: reply.tidied, sound }
  } catch (err) {
    // Nothing was heard in it, so the same recording would fare no better.
    if (err instanceof Error && /hear any words|was empty/.test(err.message)) return null
    throw err
  }
}
async function plainWords({ sound, spoken }: Take, lang: LangCode): Promise<SaidAloud | null> {
  const { text, trace } = await wordsIn(sound, { voice: spoken, lang })
  if (trace.length) showTrace('Wrote down what you said', trace)
  return text ? { heard: text, text, lang: null, tidied: false, sound } : null
}

export function SayIt({ lang, book, onHeard }: { lang: LangCode; book: string; onHeard: (said: SaidAloud) => void }) {
  const [writing, setWriting] = useState(false)
  const [trouble, setTrouble] = useState('')
  const take = useTake()
  const sarvam = useSarvam()
  const threaded = hasPart('voice') // a thread lies across the cloth and moves with the voice
  if (voiceSupport() !== 'yes' || (!sarvam && !take.on && !writing)) return null

  async function begin() {
    setTrouble('')
    try {
      const taken = await take.record()
      if (!taken) return
      setWriting(true)
      const said = threaded ? await tidiedWords(taken, book, lang) : await plainWords(taken, lang)
      if (said) onHeard(said)
      else setTrouble(say('I did not catch any words. Try once more, a little closer to the phone.'))
    } catch {
      setTrouble(say('The voice did not come through. You can type here.'))
    }
    setWriting(false)
  }
  return (
    <div className="SayIt">
      {threaded && (take.on || writing) && <div className="SayIt-thread"><VoiceString level={take.level} live={take.on} busy={writing} /></div>}
      <button type="button" disabled={writing} aria-pressed={take.on} onClick={() => (take.on ? take.stop() : void begin())}>
        <Icon name={take.on ? 'stop' : 'mic'} size={22} />
        {take.on ? say('Tap when you finish') : writing ? say('Writing down what you said') : say('Say it instead')}
      </button>
      {threaded && take.on && take.left <= 8 && <span className="SayIt-left">{say('{n} seconds left', { n: take.left })}</span>}
      {trouble && <p role="alert">{trouble}</p>}
    </div>
  )
}
