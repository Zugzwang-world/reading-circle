// The sound of the lines, each fetched once. Every fetch costs money and every clip holds memory,
// so only the line being read and the one after it are ever held.
import { api, type Spoken } from '../engine/api'
import type { TraceStep } from '../engine/api-types'
import type { LangCode } from '../engine/types'

export type Which = { bookId: string; sectionId: string; lineId: string; lang: LangCode }
const keyOf = (w: Which) => `${w.bookId}/${w.sectionId}/${w.lineId}/${w.lang}`

export function newClips() {
  const held = new Map<string, Promise<Spoken>>()
  const steps: TraceStep[] = [] // what Sarvam did, told once the voice stops
  let closed = false
  const free = (clip: Promise<Spoken>) => clip.then((c) => URL.revokeObjectURL(c.url), () => {})
  return {
    steps,
    get(which: Which): Promise<Spoken> {
      const key = keyOf(which)
      const old = held.get(key)
      if (old) return old
      const clip = api.speakLine(which.bookId, which.sectionId, which.lineId, which.lang).then((c) => {
        steps.push(...c.trace)
        if (closed) URL.revokeObjectURL(c.url)
        return c
      })
      clip.catch(() => held.delete(key))
      held.set(key, clip)
      return clip
    },
    keep(wanted: Which[]) {
      const keys = wanted.map(keyOf)
      for (const [key, clip] of held) {
        if (keys.includes(key)) continue
        held.delete(key)
        void free(clip)
      }
    },
    close() {
      closed = true
      for (const clip of held.values()) void free(clip)
      held.clear()
    },
  }
}
