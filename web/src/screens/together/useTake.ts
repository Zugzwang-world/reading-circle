// One recording for a note: begun by a tap, ended by a tap or by the clock. Both microphones on the cloth use it.
import { useEffect, useRef, useState } from 'react'
import { startRecording, type Recording } from '../../audio/recorder'

const LONGEST = 28 // seconds: what listens to it takes 30 at a time

export type Take = { sound: Blob; spoken: boolean } // spoken: whether this device heard anybody at all

export function useTake() {
  const [on, setOn] = useState(false)
  const [left, setLeft] = useState(LONGEST)
  const recording = useRef<Recording | null>(null)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false; recording.current?.cancel() } }, [])
  useEffect(() => {
    if (!on) return
    const began = performance.now()
    const clock = window.setInterval(() => setLeft(LONGEST - Math.floor((performance.now() - began) / 1000)), 200)
    return () => clearInterval(clock)
  }, [on])

  /** Null when the cloth was closed meanwhile. Throws when the microphone will not open. */
  async function record(): Promise<Take | null> {
    const started = await startRecording(LONGEST * 1000)
    if (!alive.current) { started.cancel(); return null }
    recording.current = started
    setLeft(LONGEST)
    setOn(true)
    const sound = await started.done
    recording.current = null
    if (!sound || !alive.current) return null
    setOn(false)
    return { sound, spoken: started.voice().spoken }
  }
  return { on, left, record, stop: () => recording.current?.stop(), level: () => recording.current?.level() ?? 0 }
}
