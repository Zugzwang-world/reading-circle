// A place to say something, by voice or by typing. The reader always sees their words before they are sent.
import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent, ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { languageOf } from '../engine/languages'
import { showTrace } from '../engine/trace'
import type { Book, LangCode, Section } from '../engine/types'
import { isOut, useOut } from '../engine/awake'
import { useConnected } from '../offline/useConnected'
import { Bead } from '../thread'
import { startRecording, voiceSupport, type Recording } from '../audio/recorder'
import { canHearLive, nothingSaid, openLive, type Live, type Said } from '../audio/live'
import { wordsIn } from '../audio/words'
import { LiveWords } from './LiveWords'
import { scrollFor } from './aboveKeyboard'
import { Button, Icon } from './parts'
import VoiceString, { type StringHandle } from './VoiceString'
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
  also?: ReactNode // one more way on, set beside the other ways
  draft?: string // a name for these words: under it they wait, unsent, while the reader looks something up on the page
  onSubmit: (text: string, by: 'voice' | 'typing') => void
}

const MAX_SECONDS = 28 // Saaras takes 30 seconds at a time, so recording stops a little before that
const drafts = new Map<string, { text: string; by: 'voice' | 'typing' }>() // in memory only, gone when the app is closed
type Unsent = { sound: Blob; voice: boolean }
type Phase = 'ready' | 'asking' | 'recording' | 'writing' | 'words'

function micTrouble(err: unknown): string {
  const name = err instanceof Error ? err.name : ''
  if (name === 'NotAllowedError' || name === 'SecurityError')
    return say('The microphone is turned off for this page. You can allow it in your browser settings, or type here.')
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return say('No microphone was found on this device. You can type here.')
  if (name === 'NotReadableError') return say('The microphone would not open. If another app is using it, close that and try again, or type here.')
  return say('The microphone did not start. You can type here.')
}

export function VoiceBox({ book, section, lang, label, placeholder, cta, busy = false, also, draft, onSubmit }: VoiceBoxProps) {
  const support = voiceSupport()
  const forChildren = book?.kind === 'children' // a child's voice is never recorded
  const connected = useConnected() // without one, nobody can write down what was said
  const out = useOut()
  const voice = support === 'yes' && !forChildren && connected && !out
  const [waiting] = useState(() => (draft ? drafts.get(draft) : undefined))
  const [phase, setPhase] = useState<Phase>(voice && !waiting ? 'ready' : 'words')
  const [text, setText] = useState(waiting?.text ?? '')
  const [by, setBy] = useState<'voice' | 'typing'>(waiting?.by ?? 'typing')
  const [seconds, setSeconds] = useState(0)
  const [trouble, setTrouble] = useState('')
  const [unsent, setUnsent] = useState<Unsent | null>(null) // a recording the server could not take yet
  const [coming, setComing] = useState<Said>(nothingSaid) // the words so far, while the reader is speaking
  const recording = useRef<Recording | null>(null)
  const live = useRef<Live | null>(null)
  const tappedAt = useRef(0) // when the reader tapped to finish
  const alive = useRef(true)
  const turn = useRef(0) // goes up when the reader starts or gives up, so a late microphone is closed at once
  const field = useRef<HTMLTextAreaElement>(null)
  const send = useRef<HTMLDivElement>(null)
  const string = useRef<StringHandle>(null)
  const bead = useRef<HTMLSpanElement>(null)
  const fieldId = useId()
  const font = `'${languageOf(lang).font}', var(--ui)`

  useEffect(() => {
    alive.current = true
    // Leaving the screen must never leave the microphone open.
    return () => { alive.current = false; recording.current?.cancel(); live.current?.drop() }
  }, [])

  useEffect(() => {
    if (!draft) return
    if (text.trim()) drafts.set(draft, { text, by })
    else drafts.delete(draft)
  }, [draft, text, by])

  // The connection went, or Sarvam did, while the box was waiting to be spoken to. A recording that is already made stays, to be sent later.
  useEffect(() => { if (!voice && phase === 'ready' && !unsent) setPhase('words') }, [voice, phase, unsent])

  useEffect(() => {
    if (phase !== 'recording') return
    const began = performance.now()
    const clock = window.setInterval(() => {
      setSeconds(Math.floor((performance.now() - began) / 1000))
    }, 200)
    return () => clearInterval(clock)
  }, [phase])

  // The field grows with the words instead of scrolling inside itself.
  useEffect(() => {
    const el = field.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight + 2}px`
  }, [text, phase])

  // On a phone the keyboard covers the lower part of the page. Keep the field above it, and its button too, but never
  // at the price of the question: whoever types has to see what they were asked.
  useEffect(() => {
    const seen = window.visualViewport
    if (phase !== 'words' || !seen) return
    let frame = 0, later = 0
    const place = () => {
      const box = field.current
      if (!box || document.activeElement !== box || seen.scale > 1.05) return
      const asked = document.querySelector('[data-asked]')?.getBoundingClientRect()
      const by = scrollFor({
        top: seen.offsetTop, bottom: seen.offsetTop + seen.height, asked: asked?.height ? asked.top : undefined,
        field: box.getBoundingClientRect().bottom, button: send.current?.firstElementChild?.getBoundingClientRect().bottom ?? 0,
      })
      if (by) scrollBy({ top: by })
    }
    const look = () => {
      stop()
      frame = requestAnimationFrame(place)
      later = window.setTimeout(place, 500) // again once the browser has done its own scrolling
    }
    const stop = () => { cancelAnimationFrame(frame); clearTimeout(later) }
    seen.addEventListener('resize', look)
    addEventListener('touchmove', stop, { passive: true }) // a reader who moves the page is not pulled back
    return () => { stop(); seen.removeEventListener('resize', look); removeEventListener('touchmove', stop) }
  }, [phase])

  async function writeDown({ sound: blob, voice }: Unsent, early?: Live, stoppedAt = 0) {
    setPhase('writing')
    setTrouble('')
    setUnsent(null)
    try {
      const { text: heard, trace } = await wordsIn(blob, { voice, early, stoppedAt, book: book?.id, section: section?.id, lang })
      if (!alive.current) return
      if (trace.length) showTrace('Wrote down what you said', trace)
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
    } catch {
      if (!alive.current) return
      if (isOut()) return setPhase('words') // sending it again would not help, so the way on is typing, and the note there says why
      setTrouble(say('I could not write that down just now. Your recording is still here.'))
      setUnsent({ sound: blob, voice })
      setPhase('ready')
    }
  }

  async function begin() {
    const mine = ++turn.current
    setPhase('asking')
    setTrouble('')
    setUnsent(null)
    setSeconds(0)
    setComing(nothingSaid)
    tappedAt.current = 0
    const early = canHearLive()
      ? openLive({ book: book?.id, section: section?.id, lang }, (words) => { if (alive.current && turn.current === mine) setComing(words) })
      : undefined
    live.current = early ?? null
    try {
      const started = await startRecording(MAX_SECONDS * 1000, early)
      if (!alive.current || turn.current !== mine) return started.cancel()
      const from = performance.now()
      recording.current = started
      setPhase('recording')
      const blob = await started.done
      recording.current = null
      if (!blob || !alive.current) return
      const stoppedAt = tappedAt.current || performance.now()
      if (performance.now() - from < 600) {
        early?.drop()
        setTrouble(say('That was very short. Tap, speak, then tap again when you finish.'))
        setPhase('ready')
        return
      }
      await writeDown({ sound: blob, voice: started.voice().spoken }, early, stoppedAt)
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
    // The focus has to come in the same turn as the tap, or an iPhone will not open the keyboard.
    flushSync(() => setPhase('words'))
    field.current?.focus()
  }

  const ready = text.trim().length > 0 && !busy
  function submit(e?: FormEvent) {
    e?.preventDefault()
    if (!ready) return
    if (draft) drafts.delete(draft)
    onSubmit(text.trim(), by)
    field.current?.blur() // the keyboard makes room for what happens next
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
          {voice && canHearLive() && <LiveWords said={phase === 'recording' || phase === 'writing' ? coming : nothingSaid} lang={lang} />}
          <div className="VoiceBox-stage">
            <VoiceString ref={string} hang={12} rider={bead} live={phase === 'recording'} busy={phase === 'writing' || phase === 'asking'} level={() => recording.current?.level() ?? 0} />
            <button
              type="button"
              className="VoiceBox-mic"
              disabled={busy || phase === 'asking' || phase === 'writing'}
              onPointerDown={() => string.current?.pluck(0.5, phase === 'recording' ? -16 : 20)}
              onClick={() => {
                if (phase !== 'recording') return void begin()
                tappedAt.current = performance.now()
                recording.current?.stop()
              }}
              aria-label={phase === 'recording' ? say('Stop recording') : say('{label}: speak', { label })}
            >
              <span className="VoiceBox-rider" ref={bead}>
                <Bead size={164} state={phase === 'recording' ? 'listening' : phase === 'writing' ? 'thinking' : 'idle'} />
                {phase !== 'writing' && <span className="VoiceBox-sign">{phase === 'recording' ? <span className="VoiceBox-stop" /> : <Icon name="mic" size={34} />}</span>}
              </span>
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
            {also}
          </div>
        </div>
      ) : (
        <form className="VoiceBox-form" onSubmit={submit}>
          {trouble && <p className="VoiceBox-trouble" role="alert">{trouble}</p>}
          <label htmlFor={fieldId}>{by === 'voice' ? say('Here is what I heard. Change anything you like.') : label}</label>
          <div className="VoiceBox-field">
            <textarea
              id={fieldId} ref={field} rows={2} maxLength={600} value={text} placeholder={placeholder} lang={lang} style={{ fontFamily: font }}
              onChange={(e) => { setText(e.target.value); string.current?.pluck(0.08 + (0.84 * (e.target.value.length % 38)) / 38, 7) }}
              onFocus={() => string.current?.pluck(0.5, 12)} onKeyDown={onKey} disabled={busy}
            />
            <VoiceString ref={string} />
          </div>
          {/* Pressing a button must not close the keyboard first: the page would move from under the finger. */}
          <div className="VoiceBox-send" ref={send} onMouseDown={(e) => e.preventDefault()}>
            <Button type="submit" tone="main" disabled={!ready}>{cta}</Button>
            {voice && <Button type="button" tone="ghost" disabled={busy} onClick={() => void begin()}><Icon name="mic" />{by === 'voice' ? say('Say it again') : say('Speak instead')}</Button>}
            {also}
          </div>
          {!forChildren && support === 'insecure' && <p className="VoiceBox-note">{say('Voice needs a secure page, so this one takes typing only.')}</p>}
          {!forChildren && !connected && <p className="VoiceBox-note">{say('No connection just now, so nothing you say aloud can be written down. You can type.')}</p>}
          {!forChildren && support === 'yes' && connected && out && <p className="VoiceBox-note">{say('Sarvam cannot write down what you say just now. You can type.')}</p>}
        </form>
      )}
    </section>
  )
}
export default VoiceBox
