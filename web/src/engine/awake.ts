// Whether Sarvam can answer just now. The server is asked when a screen wants to know, and any reply that says "out" is
// believed at once. While it is out it is asked again every few minutes, so everything comes back by itself.
import { useEffect, useSyncExternalStore } from 'react'
import { useConnected } from '../offline/useConnected'

const EVERY = 5 * 60_000 // the server keeps its own answer that long too
let out = false
let askedAt = -Infinity
const listeners = new Set<() => void>()
const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l))
function change(now: boolean) {
  if (out === now) return
  out = now
  listeners.forEach((l) => l())
}

/** A reply said that Sarvam cannot answer: no credits, or the day's part is used up. */
export function noteOut() { change(true); askAgain() }
export const isOut = () => out

let waiting: ReturnType<typeof setTimeout> | undefined
function askAgain() {
  clearTimeout(waiting)
  waiting = setTimeout(() => void ask(), EVERY)
}
async function ask() {
  askedAt = performance.now()
  try {
    const reply = await fetch('/api/awake')
    if (reply.ok) change(!(await reply.json()).awake)
  } catch { /* no word from the server is no reason to alarm anyone */ }
  if (out) askAgain()
}

export function useOut(): boolean {
  useEffect(() => { if (performance.now() - askedAt > EVERY) void ask() }, [])
  return useSyncExternalStore(subscribe, isOut)
}
/** Sarvam can be asked: there is a connection, and it answers. Where this is false, nothing that needs it is offered first. */
export function useSarvam(): boolean {
  const connected = useConnected()
  return !useOut() && connected
}
