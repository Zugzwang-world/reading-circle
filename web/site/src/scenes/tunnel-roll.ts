// How fast the land goes by at the tunnel. The camera and the hill both read it, so the hill stands still on the land.
import { REACH } from '../world/Line'
import { clamp } from '../play/time'

export const ROLL = 13, SPEED = 0.15
/** How far the train has come at second t, in rem. The same curve as `rolled` in play/Journey.tsx. */
export const gone = (t: number) => { const u = clamp(t / ROLL); return SPEED * ROLL * (u - u ** 3 / 3) * 1.5 * (REACH / 16) }
