// Reads any text aloud with Bulbul. The server takes 400 characters at a time, so longer text goes in whole sentences.
import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../../engine/api'
import { showTrace } from '../../engine/trace'
import type { LangCode } from '../../engine/types'

function inParts(text: string, most = 380): string[] {
  const sentences = text.match(/[^.!?।॥]+[.!?।॥"”’]*\s*/g) ?? [text]
  const parts: string[] = []
  for (const s of sentences) {
    const last = parts.length - 1
    if (last >= 0 && parts[last].length + s.length <= most) parts[last] += s
    else parts.push(s.slice(0, most))
  }
  return parts.map((p) => p.trim()).filter(Boolean)
}

export function useSpokenText() {
  const [state, setState] = useState<'quiet' | 'loading' | 'speaking' | 'failed'>('quiet')
  const audio = useRef<HTMLAudioElement | null>(null)
  const turn = useRef(0) // goes up on every stop, so a late reply never starts talking

  const stop = useCallback(() => {
    turn.current++
    audio.current?.pause()
    audio.current = null
    setState('quiet')
  }, [])
  useEffect(() => stop, [stop])

  const speak = useCallback(async (text: string, lang: LangCode) => {
    stop()
    const mine = turn.current
    setState('loading')
    try {
      for (const part of inParts(text)) {
        const { url, trace } = await api.speakText({ text: part, lang })
        if (mine !== turn.current) return
        showTrace('Read it aloud', trace)
        const player = new Audio(url)
        audio.current = player
        await player.play()
        setState('speaking')
        await new Promise((ended) => { player.onended = ended; player.onerror = ended })
        URL.revokeObjectURL(url)
        if (mine !== turn.current) return
      }
      setState('quiet')
    } catch {
      if (mine === turn.current) setState('failed')
    }
  }, [stop])

  return { state, speak, stop }
}
