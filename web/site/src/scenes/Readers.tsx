// One number, felt: a hundred windows of a night train. In 2019 about five and a half had a reader in them; in 2024, four.
import { useEffect, useState } from 'react'
import { Board } from '../parts/Board'
import { useT, useWide } from '../play/Journey'
import { clamp, go, lerp, on } from '../play/time'
import { coachHigh, RdCoach, type Build, type Pane } from './readers-coach'
import './readers.css'

const SOURCE = 'https://ncaer.org/publication/indias-reading-class-is-shrinking/'
const CLOTHS = ['kanjivaram', 'kantha', 'ajrakh', 'phulkari', 'madras', 'ikat', 'bandhani', 'chapan', 'neelkhadi', 'violetjamdani']
/** The windows with a reader in 2019: coach, window, when it lights, how much of it counts, when it goes out. */
const LIT: { coach: number; at: number; on: number; part: number; off?: number }[] = [
  { coach: 0, at: 6, on: 1.95, part: 1 },
  { coach: 2, at: 2, on: 2.35, part: 1 },
  { coach: 6, at: 8, on: 2.75, part: 1 },
  { coach: 9, at: 1, on: 3.15, part: 1 },
  { coach: 4, at: 3, on: 3.55, part: 1, off: 6.25 },
  { coach: 8, at: 7, on: 3.95, part: 0.4, off: 5.55 },
]
const FLIP = 4.85
/** How far the wall and the threads run past each side of the screen, so their ends never show while the scene slides. */
const PAST = 36

const sizeNow = () => { const r = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16; return [innerWidth / r, innerHeight / r] }
/** The page's width and height in rem. */
function useSize() {
  const [s, set] = useState(sizeNow)
  useEffect(() => { const f = () => set(sizeNow()); f(); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  return s
}
/** A lamp switched off: a blink, then dark. */
const lamp = (t: number, from: number, off?: number) => {
  const up = on(t, from, 0.35)
  if (off === undefined || t < off) return up
  const u = t - off
  return u < 0.1 ? 0.25 : u < 0.2 ? 0.85 : Math.max(0, 0.6 - (u - 0.2) * 3)
}

export default function Readers() {
  const t = useT(), wide = useWide(), [W, H] = useSize()
  const count = LIT.reduce((n, l) => n + l.part * (on(t, l.on, 0.35) - (l.off === undefined ? 0 : on(t, l.off, 0.5))), 0)
  const year = t < FLIP + 0.25 ? '2019' : '2024', flap = Math.abs(Math.cos(Math.PI * clamp((t - FLIP) / 0.5)))
  // the train: coaches in rows, standing on the threads
  const cols = wide ? 5 : 2, rows = 10 / cols, side = wide ? 4.6 : 0.7, gx = wide ? 0.95 : 0.65
  const cw = (W - side * 2 - gx * (cols - 1)) / cols, u = cw / 200
  const room = wide ? H * 0.88 - 23.6 : H * 0.88 - 21.2, pitchMax = room / rows
  const rowGap = wide ? 1.15 : 0.22
  const b: Build = wide
    ? { pt: 9, rg: 9, pb: 10, r: 10, wh: clamp(((pitchMax - rowGap) / u - 7 - 28 - 20) / 2, 33, 60) }
    : { pt: 3.500, rg: 3.500, pb: 4, r: 5.500, wh: clamp(((pitchMax - rowGap) / u - 7 - 11 - 11) / 2, 13, 30) }
  const ch = coachHigh(b) * u, pitch = ch + rowGap, tall = pitch * rows - rowGap
  const top = H * 0.88 - tall // where the upper coach begins, in rem
  const lift = wide ? Math.max(0, (top - 24.5) / 2) : 0 // on a squarer page the words come down to meet the train
  return (
    <>
      <div className="wd rd-w" style={wide ? { top: `${7 + lift}rem` } : undefined}>
        <h2 className="h2 rd-h" style={{ opacity: on(t, 0.2), translate: `0 ${(1 - on(t, 0.2, 0.9)) * 1.4}rem` }}>Fewer of us read for pleasure.</h2>
      </div>
      <div className="rd-close" style={wide ? { top: `${16.3 + lift}rem` } : undefined}>
        <p className="sub" style={{ opacity: on(t, 7.6, 0.6), translate: `0 ${(1 - on(t, 7.6, 0.8)) * 0.8}rem` }}>Books are not the problem. <span>The next page is.</span></p>
        <a href={SOURCE} target="_blank" rel="noreferrer" style={{ opacity: on(t, 8.2, 0.6) }}>NCAER, February 2026</a>
      </div>
      <div className="rd-num" style={wide ? { top: `${4.9 + lift}rem` } : undefined}>
        <div className="rd-year" style={{ opacity: on(t, 1.5, 0.4), translate: `0 ${(1 - on(t, 1.5, 0.6)) * -1.5}rem` }}>
          <div style={{ scale: `1 ${Math.max(0.04, flap)}` }}><Board lines={['साल', year, 'વર્ષ']} /></div>
          <p className="rd-key" style={{ opacity: on(t, 7, 0.6) }}><i />lit in 2019</p>
        </div>
        <p className="rd-big" style={{ opacity: on(t, 1.6, 0.5) }}>{count.toFixed(1)}</p>
        <p className="rd-of" style={{ opacity: on(t, 1.75, 0.5) }}>in 100 read for leisure</p>
      </div>
      {/* a platform wall at night, so the train stands out from the fields (tall enough to hide this stop's own board) */}
      <i className="rd-bed" style={{ left: `${-PAST}rem`, right: `${-PAST}rem`, height: `${Math.max(15.4, (rows - 1) * pitch + (wide ? 2.4 : 1))}rem`, opacity: on(t, 0, 0.5) }} />
      <div className="rd-train" role="img" aria-label="A hundred windows on a night train. In 2019, five and a bit are lit with a reader in each. In 2024 four are lit." style={{ height: `${tall}rem` }}>
        {Array.from({ length: rows }, (_, row) => {
          const come = go(t, 0.05 + (rows - 1 - row) * (wide ? 0.12 : 0.06), 1.45), x = -(W + PAST) * (1 - come)
          return (
            <div key={row} className="rd-row" style={{ bottom: `${(rows - 1 - row) * pitch}rem`, height: `${ch}rem`, gap: `${gx}rem`, left: `${side}rem` }}>
              <i className="rd-line" style={{ left: `${-side - PAST}rem`, width: `${W + PAST * 2}rem`, opacity: on(t, 0, 0.5) }} />
              {Array.from({ length: cols }, (_, col) => {
                const n = row * cols + col
                const panes: Record<number, Pane> = {}
                for (const l of LIT) if (l.coach === n) panes[l.at] = { lit: lamp(t, l.on, l.off), blind: l.part < 1 ? lerp(1, 1 - l.part, on(t, l.on + 0.05, 0.6)) : 0, gone: l.off === undefined ? 0 : go(t, l.off - 0.25, 0.7) }
                return (
                  <div key={col} style={{ width: `${cw}rem`, height: `${ch}rem`, translate: `${x}rem 0` }}>
                    <RdCoach n={n} cloth={CLOTHS[n]} b={b} panes={panes} turn={(x / (b.r * u)) * 57.3} />
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>
    </>
  )
}
