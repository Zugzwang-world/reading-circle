// Reads the section aloud with Bulbul, one line at a time. The next line is fetched while this one plays, so there is no gap.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useMotionValue } from 'motion/react'
import { api, type Spoken } from '../../engine/api'
import type { TraceStep } from '../../engine/api-types'
import type { NumberedLine } from '../../engine/lines'
import { showTrace } from '../../engine/trace'
import type { LangCode } from '../../engine/types'
import { say as inWords } from '../../engine/words'

// Phones only let sound start from a tap. Playing this empty clip inside the tap keeps the player allowed until the voice arrives.
const silence = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA'

type Session = {
  clips: Map<string, Promise<Spoken>>
  steps: TraceStep[]
  spoken: number
  misses: number // lines in a row that did not come through
  turn: number // goes up with every line, so a slow reply for an old line is ignored
  loaded: string | null // the line the player is holding
  paused: boolean
  over: boolean
  timer?: number
}
export type ListeningStatus = 'off' | 'loading' | 'playing' | 'paused'

export function useListening(o: { bookId: string; sectionId: string; lines: NumberedLine[]; lang: LangCode; onEnd: () => void }) {
  const [status, setStatus] = useState<ListeningStatus>('off')
  const [lineId, setLineId] = useState<string | null>(null)
  const [rate, setRateShown] = useState(1)
  const [notice, setNotice] = useState<string | null>(null)
  const within = useMotionValue(0) // how far the voice is through the line, 0 to 1
  const player = useRef<HTMLAudioElement | null>(null)
  const session = useRef<Session | null>(null)
  const speed = useRef(1)
  const latest = useRef(o)
  latest.current = o

  const controls = useMemo(() => {
    const after = (id: string) => {
      const { lines } = latest.current
      return lines[lines.findIndex((l) => l.id === id) + 1]
    }
    function clipFor(s: Session, id: string) {
      const old = s.clips.get(id)
      if (old) return old
      const { bookId, sectionId, lang } = latest.current
      const clip = api.speakLine(bookId, sectionId, id, lang).then((c) => {
        s.steps.push(...c.trace)
        if (s.over) URL.revokeObjectURL(c.url)
        return c
      })
      clip.catch(() => s.clips.delete(id))
      s.clips.set(id, clip)
      return clip
    }
    // Sound clips hold memory until they are released, so only this line and the next are kept.
    function release(s: Session, keep: (string | undefined)[]) {
      for (const [id, clip] of s.clips) {
        if (keep.includes(id)) continue
        s.clips.delete(id)
        clip.then((c) => URL.revokeObjectURL(c.url), () => {})
      }
    }
    function finish(s: Session) {
      if (s.over) return
      s.over = true
      clearTimeout(s.timer)
      player.current?.pause()
      release(s, [])
      if (s.spoken) showTrace(inWords(s.spoken === 1 ? 'Read one line aloud' : 'Read {n} lines aloud', { n: s.spoken }), s.steps)
      if (session.current === s) session.current = null
      setStatus('off')
      setLineId(null)
    }
    function step(s: Session, id: string) {
      const next = after(id)
      if (next) return void say(s, next.id)
      finish(s)
      latest.current.onEnd()
    }
    async function say(s: Session, id: string) {
      const turn = ++s.turn
      const stale = () => s.over || s.turn !== turn || s.paused
      const audio = player.current!
      clearTimeout(s.timer)
      if (s.loaded) audio.pause()
      s.loaded = null
      within.set(0)
      setLineId(id)
      setStatus('loading')
      release(s, [id, after(id)?.id])
      try {
        const clip = await clipFor(s, id)
        if (stale()) return
        audio.src = clip.url
        audio.playbackRate = speed.current // a new source goes back to 1, so it is set every time
        s.loaded = id
        await audio.play()
        if (stale()) return
        s.spoken += 1
        s.misses = 0
        setNotice(null)
        setStatus('playing')
        const next = after(id)
        if (next) clipFor(s, next.id).catch(() => {}) // if this fails, it is tried again when its turn comes
      } catch (err) {
        if (stale()) return
        if (err instanceof Error && err.name === 'NotAllowedError') {
          s.paused = true
          setStatus('paused')
          return setNotice('Press play to start the voice.')
        }
        s.misses += 1
        s.loaded = null
        if (s.misses > 1) {
          setNotice('The voice is not coming through just now. The page is here to read by eye.')
          return finish(s)
        }
        setNotice('That line did not come through. Read it by eye, and the voice will carry on.')
        setStatus('playing')
        const words = latest.current.lines.find((l) => l.id === id)?.text.split(/\s+/).length ?? 8
        s.timer = window.setTimeout(() => step(s, id), Math.min(7000, 1500 + words * 220))
      }
    }

    return {
      playFrom(id: string) {
        const audio = (player.current ??= new Audio())
        if (!session.current) {
          audio.src = silence
          audio.play().catch(() => {})
        }
        const s = (session.current ??= { clips: new Map(), steps: [], spoken: 0, misses: 0, turn: 0, loaded: null, paused: false, over: false })
        s.paused = false
        s.misses = 0
        audio.onended = () => { if (s.loaded && !s.over) step(s, s.loaded) }
        setNotice(null)
        void say(s, id)
      },
      pause() {
        const s = session.current
        if (!s) return
        s.paused = true
        clearTimeout(s.timer)
        player.current?.pause()
        setStatus('paused')
      },
      resume(id: string) {
        const s = session.current
        if (!s) return
        s.paused = false
        setNotice(null)
        if (s.loaded !== id) return void say(s, id)
        player.current?.play().then(() => setStatus('playing'), () => setStatus('paused'))
      },
      stop() { if (session.current) finish(session.current); setNotice(null) },
      setRate(next: number) {
        speed.current = next
        if (player.current) player.current.playbackRate = next
        setRateShown(next)
      },
    }
  }, [within])

  // Asked every frame while it plays: the player's own time event comes only four times a second, too coarse to follow a word.
  useEffect(() => {
    if (status !== 'playing') return
    let frame = requestAnimationFrame(function step() {
      const audio = player.current
      if (session.current?.loaded && audio?.duration) within.set(Math.min(1, audio.currentTime / audio.duration))
      frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [status, within])

  // Leaving the page or changing the language ends the reading.
  useEffect(() => controls.stop, [controls, o.bookId, o.sectionId, o.lang])

  const toggle = useCallback(() => {
    if (status === 'paused' && lineId) controls.resume(lineId)
    else controls.pause()
  }, [controls, status, lineId])

  // The play and pause keys on headphones and the lock screen.
  useEffect(() => {
    if (!('mediaSession' in navigator) || status === 'off') return
    navigator.mediaSession.setActionHandler('play', toggle)
    navigator.mediaSession.setActionHandler('pause', toggle)
    return () => {
      navigator.mediaSession.setActionHandler('play', null)
      navigator.mediaSession.setActionHandler('pause', null)
    }
  }, [status, toggle])

  return { status, lineId, rate, notice, within, toggle, ...controls }
}
export type Listening = ReturnType<typeof useListening>
