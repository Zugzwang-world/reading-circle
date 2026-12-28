// A little more of their voice: they read a line or two of the book aloud. Never a line after the note's own, which
// would give the story away.
import { useEffect, useState } from 'react'
import { numberedLines } from '../../engine/lines'
import { api } from '../../engine/api'
import { languageOf } from '../../engine/languages'
import type { Book, LangCode } from '../../engine/types'
import { say } from '../../engine/words'
import { Bead } from '../../thread'
import { Button, Icon } from '../../ui/parts'
import VoiceString from '../../ui/VoiceString'
import '../../ui/VoiceBox.css'
import type { OwnVoiceState } from './useOwnVoice'
import { useTake } from './useTake'

const ENOUGH = 150 // letters: about ten seconds of reading

type Props = { why: 'short' | 'unclear'; book: Book; sectionId: string; lineId: string; reading: LangCode; voice: OwnVoiceState }

export function ReadAloud({ why, book, sectionId, lineId, reading, voice }: Props) {
  const lines = numberedLines(book.sections.find((s) => s.id === sectionId)!)
  const [inTheirs, setInTheirs] = useState<Record<string, string>>({}) // the page as they have been reading it
  const [trouble, setTrouble] = useState('')
  const take = useTake()
  useEffect(() => {
    if (reading !== book.language) api.translate(book.id, sectionId, reading).then((page) => setInTheirs(page.lines), () => {})
  }, [book.id, sectionId, reading])

  const words = (id: string, own: string) => inTheirs[id] ?? own
  let from = lines.findIndex((l) => l.id === lineId), letters = 0
  const last = from
  while (from >= 0 && (letters += words(lines[from].id, lines[from].text).length) < ENOUGH) from--
  const read = lines.slice(Math.max(0, from), last + 1)
  const translated = read.every((l) => inTheirs[l.id])
  const lang = translated ? reading : book.language

  async function begin() {
    setTrouble('')
    voice.unlock()
    try {
      const taken = await take.record()
      if (!taken) return
      if (taken.spoken) voice.more(taken.sound)
      else setTrouble(say('I did not catch any words. Try once more, a little closer to the phone.'))
    } catch {
      setTrouble(say('The microphone did not start. You can leave your voice out.'))
    }
  }

  return (
    <div className="ReadAloud">
      <p className="OwnVoice-now" role="status">
        {why === 'short' ? say('A little more of your voice is needed. Read this aloud:') : say('It was too noisy, or there were two voices. Find a quieter place and read this aloud, or leave your voice out.')}
      </p>
      <blockquote lang={lang} style={{ fontFamily: lang === 'en-IN' ? 'var(--read)' : `'${languageOf(lang).font}', var(--ui)` }}>
        {read.map((l) => (translated ? inTheirs[l.id] : l.text)).join(' ')}
      </blockquote>
      <div className="VoiceBox" data-phase={take.on ? 'recording' : 'ready'}>
        <div className="VoiceBox-stage">
          <VoiceString hang={10} level={take.level} live={take.on} />
          <button type="button" className="VoiceBox-mic" onClick={() => (take.on ? take.stop() : void begin())} aria-label={take.on ? say('Stop recording') : say('Tap and read')}>
            <span className="VoiceBox-rider">
              <Bead size={132} state={take.on ? 'listening' : 'idle'} />
              <span className="VoiceBox-sign">{take.on ? <span className="VoiceBox-stop" /> : <Icon name="mic" size={30} />}</span>
            </span>
          </button>
        </div>
      </div>
      <p className="ReadAloud-said" aria-hidden="true">{take.on ? (take.left <= 8 ? say('{n} seconds left', { n: take.left }) : say('Tap when you finish')) : say('Tap and read')}</p>
      {trouble && <p className="OwnVoice-now" role="alert">{trouble}</p>}
      <Button tone="ghost" onClick={voice.leaveOut}>{say('Leave my voice out')}</Button>
    </div>
  )
}
