// The last things Sarvam did, newest last, so the "What Sarvam did" panel can show them.
import { useSyncExternalStore } from 'react'
import type { TraceStep } from './api-types'

export type TraceEvent = { id: number; title: string; steps: TraceStep[]; at: number }
let events: TraceEvent[] = []
let n = 0
const listeners = new Set<() => void>()
// Call this after every api reply: showTrace('Marked your answer', reply.trace)
export function showTrace(title: string, steps: TraceStep[] | undefined) {
  if (!steps?.length) return
  events = [...events, { id: ++n, title, steps, at: Date.now() }].slice(-40)
  listeners.forEach((l) => l())
}
export const useTrace = () => useSyncExternalStore((l) => (listeners.add(l), () => void listeners.delete(l)), () => events)
