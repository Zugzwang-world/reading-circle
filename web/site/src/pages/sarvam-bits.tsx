// Small things the ten pictures share: a place in the picture, stitched sound, typing, and the signal drawn in its box.
import type { CSSProperties, ReactNode } from 'react'
import { rand } from '../play/time'
import { Semaphore } from '../scenes/signal-semaphore'

/** Something placed in the picture, in the picture's own rem. */
export const At = ({ x, y, w, h, className = '', style, from, children }: { x: number; y: number; w?: number; h?: number; className?: string; style?: CSSProperties; /** where a thread starts */ from?: string; children?: ReactNode }) => (
  <div className={`sv-at ${className}`} data-from={from} style={{ left: `${x}rem`, top: `${y}rem`, width: w === undefined ? undefined : `${w}rem`, height: h === undefined ? undefined : `${h}rem`, ...style }}>{children}</div>
)
/** A drawing that covers the picture, its units the picture's rem. */
export const Draw = ({ w, h, children, className = '' }: { w: number; h: number; children: ReactNode; className?: string }) => (
  <svg className={`sv-draw ${className}`} viewBox={`0 0 ${w} ${h}`} style={{ width: `${w}rem`, height: `${h}rem` }} aria-hidden="true">{children}</svg>
)
/** Letters as they are typed. The rest keeps its place, so nothing moves. */
export const typed = (s: string, k: number) => { const n = Math.round(s.length * Math.min(1, Math.max(0, k))); return <>{s.slice(0, n)}<span style={{ opacity: 0 }}>{s.slice(n)}</span></> }

/** A sound, as stitches of different heights from x0 to x1. It moves while `live`. */
export function Stitched({ t, live, x0, x1, y, h, n = 22, dye = '#f2b01e', p = 1 }: { t: number; live: number; x0: number; x1: number; y: number; h: number; n?: number; dye?: string; p?: number }) {
  const step = (x1 - x0) / n
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        if ((i + 0.5) / n > p) return null
        const base = (0.25 + 0.75 * rand(i + 9)) * (0.35 + 0.65 * Math.sin((Math.PI * (i + 0.5)) / n))
        const v = base * (1 - live * 0.5 * (1 - Math.abs(Math.sin(t * 9 - i * 0.8))))
        const x = x0 + (i + 0.5) * step
        return <path key={i} d={`M${x} ${y - (v * h) / 2}V${y + (v * h) / 2}`} stroke={dye} strokeWidth={Math.abs(step) * 0.5} strokeLinecap="round" />
      })}
    </g>
  )
}

/** The signal in a picture: `clear` 0 stop, 0.5 half way, 1 pass. `hold` paints it indigo while it is not sure (amber for partly). */
export function Signal({ x, top, foot, arm, clear, hold = 0, tint = 'indigo' }: { x: number; top: number; foot: number; arm: number; clear: number; hold?: number; tint?: 'indigo' | 'amber' }) {
  const [cloth, glass] = tint === 'amber' ? ['#c98a0b', '#ffc91f'] : ['#4a55b8', '#6673e0']
  return (
    <g>
      <Semaphore x={x} top={top} foot={foot} clear={clear} arm={arm} />
      {hold > 0 && (
        <g opacity={hold}>
          <g transform={`translate(${x} ${top + 0.9}) rotate(${clear * 43})`}>
            <path d={`M.9 -.9H${-arm}V.9H.9Z`} fill={cloth} />
            <path d={`M${-arm + 1.5} -.9h1.5v1.8h-1.5Z`} fill="#f5f3ec" />
            <path d={`M.4 -.55H${-arm + 0.35}V.55H.4`} fill="none" stroke="#ffe9c4" strokeOpacity=".75" strokeWidth=".1" strokeDasharray=".5 .36" />
          </g>
          <circle cx={x} cy={top + 0.9} r=".86" fill={glass} /><ellipse cx={x - 0.28} cy={top + 0.6} rx=".26" ry=".18" fill="#fff" opacity=".7" />
        </g>
      )}
    </g>
  )
}
/** A tick of leaf-green cloth. */
export const Tick = ({ s = 1.8 }: { s?: number }) => <svg viewBox="0 0 20 20" style={{ width: `${s}rem`, height: `${s}rem`, flex: 'none' }} aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#3f7a4e" /><path d="M5 10.500L8.500 14L15 7" fill="none" stroke="#fffdf6" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" /></svg>
