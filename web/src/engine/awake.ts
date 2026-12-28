// Whether Sarvam can answer just now. The server is asked when a screen wants to know, and any reply that says "out" is
// believed at once. While it is out it is asked again every few minutes, so everything comes back by itself.
import { useEffect, useSyncExternalStore } from 'react'
import { useConnected } from '../offline/useConnected'

const EVERY = 5 * 60_000 // the server keeps its own answer that long too, so it can take ten minutes in all to come back
const HOUR = 60 * 60_000
let patience = EVERY // doubles each time Sarvam is said to be there and then is not, as for a visitor who has used up their own part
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
export function noteOut() {
  askAgain(patience)
  if (!out) patience = Math.min(patience * 2, HOUR)
  change(true)
}
export const isOut = () => out

let waiting: ReturnType<typeof setTimeout> | undefined
function askAgain(after: number) {
  clearTimeout(waiting)
  waiting = setTimeout(() => void ask(), after)
}
async function ask() {
  askedAt = performance.now()
  try {
    const reply = await fetch('/api/awake')
    // The app may also stand on a page that has no server of ours behind it. The answer is then a 404, or a page instead of data.
    const ours = reply.headers.get('content-type')?.includes('json') ?? false
    if (reply.status === 404 || (reply.ok && !ours)) change(true)
    else if (reply.ok) change(!(await reply.json()).awake)
  } catch { /* no word from the server is no reason to alarm anyone */ }
  if (out) askAgain(EVERY)
}

export function useOut(): boolean {
  useEffect(() => { if (!out && performance.now() - askedAt > EVERY) void ask() }, []) // while it is out the timer asks, not the screens
  return useSyncExternalStore(subscribe, isOut)
}
/** Sarvam can be asked: there is a connection, and it answers. Where this is false, nothing that needs it is offered first. */
export function useSarvam(): boolean {
  const connected = useConnected()
  return !useOut() && connected
}
