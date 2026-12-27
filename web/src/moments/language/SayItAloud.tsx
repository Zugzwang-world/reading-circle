// The reader says the line themselves. Its words hang on the thread: the ones Saaras heard as written tie their knot,
// the others stay loose with what it heard instead. There is no score, because the ear can be wrong as easily as the voice.
import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { wordsIn } from '../../audio/words'
import { languageOf } from '../../engine/languages'
import { useSarvam } from '../../engine/awake'
import { showTrace } from '../../engine/trace'
import type { Book, LangCode, Line, Section } from '../../engine/types'
import { startRecording, voiceSupport, type Recording } from '../../audio/recorder'
import { Bead, Knot } from '../../thread'
import { Button, Icon } from '../../ui/parts'
import { play } from '../../ui/sound'
import { compareWords, type SaidWord } from './compareWords'
import { say } from '../../engine/words'

const MAX_SECONDS = 28 // Saaras takes 30 seconds at a time
type Phase = 'ready' | 'recording' | 'listening' | 'heard'

export function SayItAloud({ book, section, lang, line, onKeep }: { book: Book; section: Section; lang: LangCode; line: Line; onKeep: (text: string) => void }) {
  const still = useReducedMotion() ?? false
  const [phase, setPhase] = useState<Phase>('ready')
  const [level, setLevel] = useState(0)
  const [trouble, setTrouble] = useState('')
  const [heard, setHeard] = useState<{ text: string; words: SaidWord[] } | null>(null)
  const [tied, setTied] = useState(0) // how many words the thread has reached
  const recording = useRef<Recording | null>(null)
  const alive = useRef(true)
  const sarvam = useSarvam()
  const font = { fontFamily: `'${languageOf(book.language).font}', var(--ui)` }
  const language = say(languageOf(book.language).english)

  useEffect(() => {
    alive.current = true
    return () => { alive.current = false; recording.current?.cancel() } // leaving must never leave the microphone open
  }, [])

  useEffect(() => {
    if (phase !== 'recording') return
    const clock = setInterval(() => setLevel(recording.current?.level() ?? 0), 100)
    return () => clearInterval(clock)
  }, [phase])

  // The knots tie one after another along the thread, in the order the words were said.
  useEffect(() => {
    if (!heard) return
    if (still) return setTied(heard.words.length)
    const clock = setInterval(() => setTied((n) => (n < heard.words.length ? n + 1 : n)), 110)
    return () => clearInterval(clock)
  }, [heard, still])

  async function begin() {
    setTrouble(''); setHeard(null); setTied(0)
    let started: Recording
    try {
      started = await startRecording(MAX_SECONDS * 1000)
    } catch {
      if (alive.current) setTrouble(say('The microphone is not open to this page, so we cannot listen here. You can still say it out loud to yourself.'))
      return setPhase('ready')
    }
    try {
      if (!alive.current) return started.cancel()
      recording.current = started
      setPhase('recording')
      const sound = await started.done
      recording.current = null
      if (!sound || !alive.current) return
      setPhase('listening')
      const reply = await wordsIn(sound, { voice: started.voice().spoken, book: book.id, section: section.id, lang: book.language })
      if (!alive.current) return
      if (!reply.text) {
        setTrouble(say('I did not catch any words. Try once more, a little closer to the phone.'))
        return setPhase('ready')
      }
      showTrace('Listened to you say the line', reply.trace)
      setHeard({ text: reply.text, words: compareWords(line.text, reply.text) })
      setPhase('heard')
      play('knot')
    } catch {
      if (!alive.current) return
      setPhase('ready')
      setTrouble(say('That did not come through. Try once more, a little closer to the phone.'))
    }
  }

  const loose = heard?.words.filter((w) => !w.same).length ?? 0
  const words = heard?.words ?? compareWords(line.text, line.text)

  return (
    <div className="language-aloud">
      <p className="language-strung" lang={book.language} style={font} data-heard={heard ? true : undefined}>
        {words.map((w, i) => {
          const reached = heard !== null && i < tied
          return (
            <span key={i} data-loose={(reached && !w.same) || undefined}>
              <b>{w.word}</b>
              <svg aria-hidden><line x1="0" x2="100%" y1="13" y2="13" /><svg x="50%" y="13" overflow="visible">{reached && <Knot x={0} y={0} r={w.same ? 6 : 8} tied={w.same} />}</svg></svg>
              <i>{reached && !w.same && (w.heard || '…')}</i>
            </span>
          )
        })}
      </p>
      <div role="status">
        {heard && (
          <p className="language-verdict">
            {loose === 0
              ? say('Saaras heard every word as it is written.')
              : lang === book.language
                ? say('The knots are the words Saaras heard as written. Under the loose ones is what it heard instead. It can mishear, so trust someone older at home over it.')
                : say('The knots are the words Saaras heard as written. Under the loose ones is what it heard instead. It can mishear, so trust a person who speaks {language} over it.', { language })}
          </p>
        )}
        {trouble && <p className="language-verdict">{trouble}</p>}
      </div>
      {!sarvam && phase === 'ready' ? <p className="language-verdict">{say('Sarvam cannot listen just now. You can still say it out loud to yourself.')}</p>
        : voiceSupport() !== 'yes' ? <p className="language-verdict">{say('This page cannot use a microphone here. You can still say it out loud to yourself.')}</p>
        : phase === 'heard' ? (
          <div className="language-aloud-ways">
            <Button onClick={() => onKeep(heard!.text)}>{say('Keep it')}</Button>
            <Button tone="ghost" onClick={() => void begin()}><Icon name="mic" /> {say('Say it again')}</Button>
          </div>
        ) : (
          <button type="button" className="language-mic" disabled={phase === 'listening'} onClick={() => (phase === 'recording' ? recording.current?.stop() : void begin())}>
            <Bead size={72} state={phase === 'recording' ? 'listening' : phase === 'listening' ? 'thinking' : 'idle'} level={level} />
            {phase === 'recording' ? say('Tap when you finish') : phase === 'listening' ? say('Listening back') : say('Tap and say the line')}
          </button>
        )}
    </div>
  )
}
