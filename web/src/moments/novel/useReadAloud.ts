// Plays a passage in Bulbul's voice, piece by piece. The next piece is fetched while this one plays.
import { useCallback, useEffect, useRef, useState } from 'react'
import { api, type Spoken } from '../../engine/api'
import { showTrace } from '../../engine/trace'
import type { LangCode } from '../../engine/types'
import { speechPieces } from './sentences'

export type ReadAloudState = 'off' | 'loading' | 'playing' | 'failed'

// An iPhone lets a player speak later only if it already played something during the tap. This is that something.
const SILENCE = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA'

const playToEnd = (audio: HTMLAudioElement, url: string) =>
  new Promise<void>((done, fail) => {
    audio.src = url
    audio.onended = () => done()
    audio.onerror = () => fail(new Error('This sound would not play'))
    audio.play().catch(fail)
  })

export function useReadAloud() {
  const [state, setState] = useState<ReadAloudState>('off')
  const player = useRef<HTMLAudioElement | null>(null)
  const turn = useRef(0) // goes up on every start and stop, so an old request never plays late

  const stop = useCallback(() => {
    turn.current++
    player.current?.pause()
    setState('off')
  }, [])

  // Give it text to say, or a call that fetches one piece of sound that is already cut to size.
  const play = useCallback(async (what: string | (() => Promise<Spoken>), lang: LangCode) => {
    const mine = ++turn.current
    const audio = (player.current ??= new Audio())
    audio.onended = audio.onerror = null
    audio.src = SILENCE
    void audio.play().catch(() => {})
    const pieces = typeof what === 'string' ? speechPieces(what).map((text) => () => api.speakText({ text, lang })) : [what]
    const fetchPiece = (i: number) => {
      const sound = pieces[i]?.()
      sound?.catch(() => {}) // the await below reports it
      return sound
    }
    setState('loading')
    try {
      let next = fetchPiece(0)
      for (let i = 0; next; i++) {
        const sound = await next
        if (mine !== turn.current) return URL.revokeObjectURL(sound.url)
        showTrace('Read it aloud', sound.trace)
        next = fetchPiece(i + 1)
        setState('playing')
        await playToEnd(audio, sound.url)
        URL.revokeObjectURL(sound.url)
        if (mine !== turn.current) return
      }
      setState('off')
    } catch {
      if (mine === turn.current) setState('failed')
    }
  }, [])

  useEffect(() => stop, [stop])
  return { state, play, stop }
}
