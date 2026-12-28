// A signal house's name on a small yellow plate, with a lamp that comes on when that Sarvam product has done its part;
// and the paper ticket that says a stop is not open yet.
import type { CSSProperties } from 'react'
import { WAITS, type State } from '../data/open'
import './plate.css'

export const Plate = ({ name, did, lit, show = 1, style }: { name: string; /** what it does, in a few words */ did?: string; lit: number; show?: number; style?: CSSProperties }) =>
  show <= 0.002 ? null : (
    <span className="plt" style={{ ...style, opacity: show, translate: `0 ${(1 - show) * -0.9}rem` }}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.500" fill={lit > 0.5 ? '#3f9a56' : '#4b4f78'} stroke="#191b2e" strokeWidth="2.400" /><circle cx="7.600" cy="7.400" r="2" fill="#eafbe6" opacity={0.25 + 0.75 * lit} /></svg>
      <b>{name}</b>{did && <i>{did}</i>}
    </span>
  )
export const Ticket = ({ state, show, style }: { state: State; show: number; style?: CSSProperties }) =>
  state !== 'soon' || show <= 0.002 ? null : <p className="tkt" style={{ ...style, opacity: show, rotate: `${-2.500 - (1 - show) * 9}deg` }}><b>{WAITS.short}</b><span>{WAITS.long}</span></p>
