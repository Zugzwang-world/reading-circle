// Where the reader's eye is taken to be. It starts near the top of the screen and ends lower down,
// so the first and last lines both get their turn.
import type { Places } from './usePlaces'

export const eyeStart = 0.3
export const eyeTravel = 0.36
// Not innerHeight: that one changes when a phone's address bar slides away, and the thread would leap with it.
export const viewHeight = () => document.documentElement.clientHeight

// The height of the eye on the sheet when the page is scrolled by y.
export const eyeAt = ({ view, room, pageTop }: Places, y: number) =>
  y + view * (eyeStart + eyeTravel * (room > 0 ? Math.min(1, Math.max(0, y / room)) : 1)) - pageTop
