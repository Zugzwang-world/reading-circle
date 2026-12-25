// The last things Sarvam did, newest last, so the "What Sarvam did" panel can show them.
import { useSyncExternalStore } from 'react'
import type { TraceStep } from './api-types'
import { waitOf } from './api'

// ahead: the reply was made ready before the reader asked for it, so no wait of theirs belongs to it.
export type TraceEvent = { id: number; title: string; steps: TraceStep[]; at: number; ahead: boolean }
let events: TraceEvent[] = []
let n = 0
const listeners = new Set<() => void>()
// Call this after every api reply: showTrace('Marked your answer', reply.trace)
// askedAt is for a reply that may have been fetched early: when the reader came to want it, on performance.now's clock.
export function showTrace(title: string, steps: TraceStep[] | undefined, askedAt?: number) {
  if (!steps?.length) return
  const ahead = askedAt !== undefined && steps.every((s) => (waitOf(s)?.to ?? Infinity) <= askedAt)
  events = [...events, { id: ++n, title, steps, at: Date.now(), ahead }].slice(-40)
  listeners.forEach((l) => l())
}
export const useTrace = () => useSyncExternalStore((l) => (listeners.add(l), () => void listeners.delete(l)), () => events)
