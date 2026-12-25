// A place to say something, by voice or by typing. The reader always sees their words before they are sent.
import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { api } from '../engine/api'
import { languageOf } from '../engine/languages'
import { showTrace } from '../engine/trace'
import type { Book, LangCode, Section } from '../engine/types'
import { Bead } from '../thread'
import { startRecording, voiceSupport, type Recording } from '../audio/recorder'
import VoiceWave from '../audio/VoiceWave'
import { Button, Icon } from './parts'
import './VoiceBox.css'
import { say } from '../engine/words'

export type VoiceBoxProps = {
  book?: Book
  section?: Section
  lang: LangCode
  label: string
  placeholder: string
  cta: string
  busy?: boolean
  onSubmit: (text: string, by: 'voice' | 'typing') => void
}

const MAX_SECONDS = 28 // Saaras takes 30 seconds at a time, so recording stops a little before that
type Phase = 'ready' | 'asking' | 'recording' | 'writing' | 'words'

function micTrouble(err: unknown): string {
  const name = err instanceof Error ? err.name : ''
  if (name === 'NotAllowedError' || name === 'SecurityError')
    return say('The microphone is turned off for this page. You can allow it in your browser settings, or type here.')
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return say('No microphone was found on this device. You can type here.')
  if (name === 'NotReadableError') return say('The microphone would not open. If another app is using it, close that and try again, or type here.')
  return say('The microphone did not start. You can type here.')
}

export function VoiceBox({ book, section, lang, label, placeholder, cta, busy = false, onSubmit }: VoiceBoxProps) {
  const support = voiceSupport()
  const forChildren = book?.kind === 'children' // a child's voice is never recorded
  const voice = support === 'yes' && !forChildren
  const [phase, setPhase] = useState<Phase>(voice ? 'ready' : 'words')
  const [text, setText] = useState('')
  const [by, setBy] = useState<'voice' | 'typing'>('typing')
  const [seconds, setSeconds] = useState(0)
  const [level, setLevel] = useState(0)
  const [trouble, setTrouble] = useState('')
  const [unsent, setUnsent] = useState<Blob | null>(null) // a recording the server could not take yet
  const recording = useRef<Recording | null>(null)
  const alive = useRef(true)
  const turn = useRef(0) // goes up when the reader starts or gives up, so a late microphone is closed at once
  const field = useRef<HTMLTextAreaElement>(null)
  const send = useRef<HTMLDivElement>(null)
  const fieldId = useId()
  const font = `'${languageOf(lang).font}', var(--ui)`

  useEffect(() => {
    alive.current = true
    // Leaving the screen must never leave the microphone open.
    return () => { alive.current = false; recording.current?.cancel() }
  }, [])

  useEffect(() => {
    if (phase !== 'recording') return
    const began = performance.now()
    const clock = window.setInterval(() => {
      setSeconds(Math.floor((performance.now() - began) / 1000))
      setLevel(recording.current?.level() ?? 0)
    }, 100)
    return () => clearInterval(clock)
  }, [phase])

  // The field grows with the words instead of scrolling inside itself.
  useEffect(() => {
    const el = field.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight + 2}px`
  }, [text, phase])

  async function writeDown(blob: Blob) {
    setPhase('writing')
    setTrouble('')
    setUnsent(null)
    try {
      const reply = await api.listen(blob, { book: book?.id, section: section?.id, lang })
      showTrace('Wrote down what you said', reply.trace)
      if (!alive.current) return
      const heard = reply.text.trim()
      if (!heard) {
        setTrouble(say('I did not catch any words. Try once more, a little closer to the phone.'))
        setPhase('ready')
        return
      }
      // Saying it again replaces what was heard before; typed words are kept and added to.
      setText((old) => (by === 'typing' && old.trim() ? `${old.trim()} ${heard}` : heard))
      setBy('voice')
      setPhase('words')
      requestAnimationFrame(() => send.current?.querySelector('button')?.focus({ preventScroll: true }))
    } catch (err) {
      if (!alive.current) return
      // Saaras heard nothing in it, so sending the same recording again would not help. Anything else can be retried.
      const nothingHeard = err instanceof Error && /hear any words|was empty/.test(err.message)
      setTrouble(nothingHeard ? say('I did not catch any words. Try once more, a little closer to the phone.') : say('I could not write that down just now. Your recording is still here.'))
      if (!nothingHeard) setUnsent(blob)
      setPhase('ready')
    }
  }

  async function begin() {
    const mine = ++turn.current
    setPhase('asking')
    setTrouble('')
    setUnsent(null)
    setSeconds(0)
    try {
      const started = await startRecording(MAX_SECONDS * 1000)
      if (!alive.current || turn.current !== mine) return started.cancel()
      const from = performance.now()
      recording.current = started
      setPhase('recording')
      const blob = await started.done
      recording.current = null
      if (!blob || !alive.current) return
      if (performance.now() - from < 600) {
        setTrouble(say('That was very short. Tap, speak, then tap again when you finish.'))
        setPhase('ready')
        return
      }
      await writeDown(blob)
    } catch (err) {
      if (!alive.current || turn.current !== mine) return
      setTrouble(micTrouble(err))
      setPhase('words') // the way forward is always open: the typing field
    }
  }

  function typeInstead() {
    turn.current++
    recording.current?.cancel()
    setTrouble('')
    setPhase('words')
    requestAnimationFrame(() => field.current?.focus())
  }

  const ready = text.trim().length > 0 && !busy
  function submit(e?: FormEvent) {
    e?.preventDefault()
    if (ready) onSubmit(text.trim(), by)
  }
  function onKey(e: KeyboardEvent) {
    // With a real keyboard Enter sends. On a phone it stays a new line. Never while a script is still being composed.
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && matchMedia('(pointer: fine)').matches) submit(e)
  }

  const left = MAX_SECONDS - seconds
  const said = {
    ready: say('Tap and speak'),
    asking: say('Your browser is asking for the microphone'),
    recording: left <= 8 ? say('{n} seconds left', { n: left }) : say('Tap when you finish'),
    writing: say('Writing down what you said'),
    words: '',
  }[phase]

  return (
    <section className="VoiceBox" data-phase={phase} aria-label={label}>
      <p className="sr-only" role="status">
        {phase === 'recording' ? say('Recording. Up to {n} seconds.', { n: MAX_SECONDS }) : phase === 'writing' ? said : phase === 'words' && by === 'voice' ? say('Here is what I heard: {text}', { text }) : ''}
      </p>

      {phase !== 'words' ? (
        <div className="VoiceBox-voice">
          <div className="VoiceBox-stage">
            <VoiceWave live={phase === 'recording'} level={() => recording.current?.level() ?? 0} />
            <button
              type="button"
              className="VoiceBox-mic"
              disabled={busy || phase === 'asking' || phase === 'writing'}
              onClick={() => (phase === 'recording' ? recording.current?.stop() : void begin())}
              aria-label={phase === 'recording' ? say('Stop recording') : say('{label}: speak', { label })}
            >
              <Bead size={164} state={phase === 'recording' ? 'listening' : phase === 'writing' ? 'thinking' : 'idle'} level={level} />
              {phase !== 'writing' && <span className="VoiceBox-sign">{phase === 'recording' ? <span className="VoiceBox-stop" /> : <Icon name="mic" size={34} />}</span>}
            </button>
          </div>
          <p className="VoiceBox-said" aria-hidden>
            {phase === 'recording' && <span className="VoiceBox-count">0:{String(seconds).padStart(2, '0')}</span>}
            <span>{said}</span>
          </p>
          {trouble && <p className="VoiceBox-trouble" role="alert">{trouble}</p>}
          <div className="VoiceBox-other">
            {unsent && <Button tone="main" onClick={() => void writeDown(unsent)}>{say('Try again')}</Button>}
            {phase !== 'writing' && <Button tone="ghost" onClick={typeInstead}><Icon name="pen" />{say('Type instead')}</Button>}
          </div>
        </div>
      ) : (
        <form className="VoiceBox-form" onSubmit={submit}>
          {trouble && <p className="VoiceBox-trouble" role="alert">{trouble}</p>}
          <label htmlFor={fieldId}>{by === 'voice' ? say('Here is what I heard. Change anything you like.') : label}</label>
          <textarea
            id={fieldId} ref={field} rows={2} maxLength={600} value={text} placeholder={placeholder} lang={lang} style={{ fontFamily: font }}
            onChange={(e) => setText(e.target.value)} onKeyDown={onKey} disabled={busy}
          />
          <div className="VoiceBox-send" ref={send}>
            <Button type="submit" tone="main" disabled={!ready}>{cta}</Button>
            {voice && <Button type="button" tone="ghost" disabled={busy} onClick={() => void begin()}><Icon name="mic" />{by === 'voice' ? say('Say it again') : say('Speak instead')}</Button>}
          </div>
          {!forChildren && support === 'insecure' && <p className="VoiceBox-note">{say('Voice needs a secure page, so this one takes typing only.')}</p>}
        </form>
      )}
    </section>
  )
}
export default VoiceBox
