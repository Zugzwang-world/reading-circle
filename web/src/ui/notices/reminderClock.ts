// One reminder, at a time the reader picks. A web page can only do this while it is open in a tab,
// so the app says that, and nothing is ever asked for before they press the button.
import { useSyncExternalStore } from 'react'
import { addNotice } from '../../engine/store'
import { go } from '../../engine/router'
import { say } from '../../engine/words'

export type About = { title: string; body: string; to: string }
type Set = About & { at: number; silent: boolean } // silent: the browser said no, so only the thread is tugged

let current: Set | undefined
let timer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()
const change = (next?: Set) => { current = next; listeners.forEach((l) => l()) }

export const useReminder = () => useSyncExternalStore((l) => (listeners.add(l), () => void listeners.delete(l)), () => current)
export const cancelReminder = () => { clearTimeout(timer); change() }

/** The next time the clock shows this hour and minute. */
export function nextTime(clock: string): number {
  const [h, m] = clock.split(':').map(Number)
  const at = new Date()
  at.setHours(h, m, 0, 0)
  if (at.getTime() <= Date.now()) at.setDate(at.getDate() + 1)
  return at.getTime()
}

export async function setReminder(clock: string, about: About) {
  const allowed = 'Notification' in window ? await Notification.requestPermission().catch(() => 'denied') : 'denied'
  clearTimeout(timer)
  const at = nextTime(clock)
  timer = setTimeout(ring, at - Date.now())
  change({ ...about, at, silent: allowed !== 'granted' })
}

function ring() {
  if (!current) return
  const { title, body, to, silent } = current
  change()
  addNotice({ kind: 'pick-up', title: say('Pick up the thread'), body: say('You asked to be reminded about {title}.', { title }), to })
  if (silent) return
  try {
    const note = new Notification(title, { body, tag: 'reading-circle' })
    note.onclick = () => { window.focus(); go(to); note.close() }
  } catch { /* some phones only allow these from an installed app; the thread was tugged already */ }
}
