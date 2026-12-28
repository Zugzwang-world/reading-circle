// A phone, any size. Inside it one em is one sixteenth of a screen that is 390 wide, so the app's own sizes can be used as they are.
import { createContext, useContext, type CSSProperties, type ReactNode } from 'react'
import './phone.css'
/** How tall the phone's screen is when it is 390 wide. Screens lay themselves out by it: under 640 they leave out what is not needed. */
const High = createContext(780)
export const useHigh = () => useContext(High)
export function Phone({ w = 21, children, label, className = '', style, tall = 780 }: { /** width in rem */ w?: number; children: ReactNode; label?: string; className?: string; style?: CSSProperties; /** height of the screen when its width is 390; use 560 on a phone-shaped page */ tall?: number }) {
  return (
    <figure className={`ph ${className}`} style={{ fontSize: `${w / 26}rem`, ...style }} role={label ? 'img' : undefined} aria-label={label}>
      <div className="ph-case" style={{ height: `${tall / 16 + 1.5}em` }}><div className="ph-glass"><High.Provider value={tall}>{children}</High.Provider><i className="ph-cam" /></div></div>
    </figure>
  )
}
/** One screen of the app, laid over the one before it. `show` 0 to 1. */
export const Screen = ({ show = 1, ground = '#14183a', children, className = '' }: { show?: number; ground?: string; children: ReactNode; className?: string }) =>
  show <= 0.002 ? null : <div className={`ph-screen ${className}`} style={{ background: ground, opacity: show }}>{children}</div>
/** A finger's touch: a ring that closes, then opens. `at` 0 to 1. */
export const Tap = ({ x, y, at }: { x: number; y: number; at: number }) => at <= 0 || at >= 1 ? null : <i className="ph-tap" style={{ left: `${x}em`, top: `${y}em`, scale: String(at < 0.4 ? 1.9 - at * 2.4 : 0.94 + (at - 0.4) * 1.3), opacity: at < 0.4 ? at * 2.5 : (1 - at) / 0.6 }} />
