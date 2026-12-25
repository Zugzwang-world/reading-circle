// Reads a longer text aloud with Bulbul, one part after another, because each request takes up to 400 characters.
import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../../engine/api'
import { showTrace } from '../../engine/trace'
import type { LangCode } from '../../engine/types'

export function partsOf(text: string, most = 380): string[] {
  const sentences = text.match(/[^.!?।]+[.!?।]*["”’')]*\s*/g) ?? [text]
  const parts: string[] = []
  for (const sentence of sentences) {
    const last = parts[parts.length - 1]
    if (last && last.length + sentence.length <= most) parts[parts.length - 1] = last + sentence
    else for (let i = 0; i < sentence.length; i += most) parts.push(sentence.slice(i, i + most))
  }
  return parts.map((p) => p.trim()).filter(Boolean)
}

export function useSpeech() {
  const [state, setState] = useState<'idle' | 'loading' | 'playing' | 'failed'>('idle')
  const run = useRef(0) // a new run cancels the one before it
  const audio = useRef<HTMLAudioElement | null>(null)

  const stop = useCallback(() => {
    run.current++
    audio.current?.pause()
    audio.current = null
    setState('idle')
  }, [])
  useEffect(() => () => { run.current++; audio.current?.pause() }, [])

  const say = useCallback(async (text: string, lang: LangCode) => {
    stop()
    const mine = run.current
    setState('loading')
    try {
      for (const part of partsOf(text)) {
        const spoken = await api.speakText({ text: part, lang })
        if (mine !== run.current) return
        showTrace('Read a view aloud', spoken.trace)
        const player = new Audio(spoken.url)
        audio.current = player
        setState('playing')
        await new Promise<void>((done, fail) => {
          player.onended = () => done()
          player.onpause = () => { if (mine !== run.current) done() }
          player.onerror = () => fail(new Error('The sound did not play'))
          player.play().catch(fail)
        })
        URL.revokeObjectURL(spoken.url)
        if (mine !== run.current) return
      }
      setState('idle')
    } catch {
      if (mine === run.current) setState('failed')
    }
  }, [stop])

  return { state, say, stop }
}
