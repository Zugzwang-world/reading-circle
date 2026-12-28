// The same switches as src/engine/parts.ts, for the functions.
import type { Part } from '../src/engine/parts.js'
import { Problem } from './request.js'

export const isOn = (part: Part) => (process.env.VITE_NEW_PARTS ?? '').split(',').includes(part)
export function onlyWith(part: Part): void {
  if (!isOn(part)) throw new Problem(404, 'This part is not switched on.')
}
