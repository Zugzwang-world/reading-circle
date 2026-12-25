// Says a sentence aloud with Bulbul, one at a time, and stops when the screen is left.
import { useEffect, useRef, useState } from 'react'
import { api } from '../engine/api'
import { showTrace } from '../engine/trace'
import type { LangCode } from '../engine/types'

// iPhone only lets an audio element play later if it already played something during the tap. This is that something.
const SILENCE = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA'

export function useSpeech() {
  const [state, setState] = useState<'idle' | 'loading' | 'speaking' | 'failed'>('idle')
  const player = useRef<HTMLAudioElement | null>(null)
  const kept = useRef<{ key: string; url: string } | null>(null)
  const turn = useRef(0)

  function stop() {
    turn.current++
    player.current?.pause()
    setState('idle')
  }

  async function say(text: string, lang: LangCode) {
    const mine = ++turn.current
    const audio = (player.current ??= new Audio())
    const key = `${lang} ${text}`
    try {
      setState('loading')
      if (kept.current?.key !== key) {
        audio.src = SILENCE
        void audio.play().catch(() => {})
        const spoken = await api.speakText({ text: text.slice(0, 400), lang })
        showTrace('Read it aloud', spoken.trace)
        if (kept.current) URL.revokeObjectURL(kept.current.url)
        kept.current = { key, url: spoken.url }
      }
      if (turn.current !== mine) return
      audio.src = kept.current!.url
      audio.onended = () => { if (turn.current === mine) setState('idle') }
      await audio.play()
      if (turn.current === mine) setState('speaking')
    } catch {
      if (turn.current === mine) setState('failed')
    }
  }

  useEffect(() => () => {
    turn.current++
    player.current?.pause()
    if (kept.current) URL.revokeObjectURL(kept.current.url)
    kept.current = null
  }, [])

  return { state, say, stop }
}
