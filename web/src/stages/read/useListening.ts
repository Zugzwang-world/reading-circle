// The page's view of the voice. The voice itself lives outside the page, so that it can go on to the next section;
// a page only hears of it while the voice is on that page's own section.
import { useCallback, useEffect, useRef } from 'react'
import { useMotionValue } from 'motion/react'
import { useReader } from '../../engine/store'
import type { Book, LangCode, Section } from '../../engine/types'
import * as voice from '../../listening/voice'

export type ListeningStatus = voice.Voice['status']

export function useListening(o: { book: Book; section: Section; lang: LangCode; onEnd: () => void }) {
  const all = voice.useVoice((v) => v)
  const mine = all.book?.id === o.book.id && all.section?.id === o.section.id
  const status: ListeningStatus = mine ? all.status : 'off'
  const lineId = mine ? all.lineId : null
  const { keepOn, rate } = useReader((s) => s.listening)
  const within = useMotionValue(0) // how far the voice is through the line, 0 to 1
  const latest = useRef(o)
  latest.current = o

  useEffect(() => within.set(0), [lineId, within])
  // Asked every frame while it plays: the player's own time event comes only four times a second, too coarse to follow a word.
  useEffect(() => {
    if (status !== 'playing') return
    let frame = requestAnimationFrame(function step() {
      const at = voice.progress()
      if (at !== null) within.set(at)
      frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [status, within])

  const ended = mine && all.ended
  useEffect(() => { if (ended) latest.current.onEnd() }, [ended])

  const playFrom = useCallback((id: string) => voice.playFrom(latest.current.book, latest.current.section, id, latest.current.lang), [])
  const toggle = useCallback(() => (voice.voiceNow().status === 'paused' ? voice.resume() : voice.pause()), [])

  return {
    status, lineId, within, rate, keepOn, playFrom, toggle,
    notice: mine ? all.notice : null,
    next: mine ? all.next : null,
    waiting: mine ? all.waiting : 0,
    slept: mine && all.slept,
    sleep: all.sleep,
    pause: voice.pause, stop: voice.stop, setRate: voice.setRate, setKeepOn: voice.setKeepOn, setSleep: voice.setSleep,
    openWaiting: voice.openWaiting, dismiss: voice.dismiss,
  }
}
export type Listening = ReturnType<typeof useListening>
