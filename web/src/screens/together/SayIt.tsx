// Speak the note instead of typing it. Saaras writes it down, and the writer still sees and can change every word.
import { useEffect, useRef, useState } from 'react'
import { wordsIn } from '../../audio/words'
import { useSarvam } from '../../engine/awake'
import { showTrace } from '../../engine/trace'
import type { LangCode } from '../../engine/types'
import { say } from '../../engine/words'
import { startRecording, voiceSupport, type Recording } from '../../audio/recorder'
import { Icon } from '../../ui/parts'

const LONGEST = 28_000 // Saaras takes 30 seconds at a time

export function SayIt({ lang, onHeard }: { lang: LangCode; onHeard: (text: string) => void }) {
  const [state, setState] = useState<'ready' | 'on' | 'writing'>('ready')
  const [trouble, setTrouble] = useState('')
  const recording = useRef<Recording | null>(null)
  const alive = useRef(true)
  const sarvam = useSarvam()
  useEffect(() => { alive.current = true; return () => { alive.current = false; recording.current?.cancel() } }, [])
  if (voiceSupport() !== 'yes' || (!sarvam && state === 'ready')) return null

  async function begin() {
    setTrouble('')
    try {
      const started = await startRecording(LONGEST)
      if (!alive.current) return started.cancel()
      recording.current = started
      setState('on')
      const sound = await started.done
      recording.current = null
      if (!sound || !alive.current) return
      setState('writing')
      const heard = await wordsIn(sound, { voice: started.voice().spoken, lang })
      if (!alive.current) return
      if (heard.trace.length) showTrace('Wrote down what you said', heard.trace)
      if (heard.text) onHeard(heard.text)
      else setTrouble(say('I did not catch any words. Try once more, a little closer to the phone.'))
    } catch {
      if (alive.current) setTrouble(say('The voice did not come through. You can type here.'))
    }
    if (alive.current) setState('ready')
  }
  return (
    <div className="SayIt">
      <button type="button" disabled={state === 'writing'} aria-pressed={state === 'on'} onClick={() => (state === 'on' ? recording.current?.stop() : void begin())}>
        <Icon name={state === 'on' ? 'stop' : 'mic'} size={22} />
        {state === 'on' ? say('Tap when you finish') : state === 'writing' ? say('Writing down what you said') : say('Say it instead')}
      </button>
      {trouble && <p role="alert">{trouble}</p>}
    </div>
  )
}
