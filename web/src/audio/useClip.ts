// One sound that Sarvam made, being played. It can be started some time after the tap that asked for it, it knows how
// loud it is at this moment and how much of its talking is over, and it stops when the screen is left.
import { useEffect, useRef, useState } from 'react'
import { envelopeOf, type Envelope } from './envelope'

// iPhone only lets an audio element play later if it already played something during a tap. This is that something.
const SILENCE = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA'

export function useClip() {
  const audio = useRef<HTMLAudioElement | null>(null)
  const shape = useRef<Envelope | null>(null)
  const fetched = useRef(new Set<string>())
  const [playing, setPlaying] = useState(false)
  function element() {
    if (audio.current) return audio.current
    const made = (audio.current = new Audio())
    made.onplaying = () => setPlaying(made.src !== SILENCE)
    made.onpause = made.onended = () => setPlaying(false)
    return made
  }
  useEffect(() => () => { audio.current?.pause(); fetched.current.forEach((url) => URL.revokeObjectURL(url)) }, [])

  return {
    playing,
    /** Call this inside the tap, when the sound itself will come later. */
    unlock() {
      const player = element()
      player.src = SILENCE
      void player.play().catch(() => {})
    },
    /** False when the browser will not start it without another tap. */
    async play(url: string): Promise<boolean> {
      const player = element()
      fetched.current.add(url)
      shape.current = null
      player.src = url
      void fetch(url).then((r) => r.blob()).then(envelopeOf).then((e) => { if (player.src === url) shape.current = e }).catch(() => {})
      try { await player.play(); return true } catch { return false }
    },
    stop: () => audio.current?.pause(),
    level: () => (audio.current && !audio.current.paused ? (shape.current?.level(audio.current.currentTime) ?? 0.3) : 0),
    /** How much of the talking is over, from 0 to 1. */
    said() {
      const player = audio.current
      if (!player) return 0
      return shape.current ? shape.current.said(player.currentTime) : player.currentTime / (player.duration || 1)
    },
  }
}
