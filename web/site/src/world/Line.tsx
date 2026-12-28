// The line, the train on it, and the yellow boards beside it. Placed by hand on every frame, never drawn again by React.
import { useImperativeHandle, useMemo, useRef, type Ref } from 'react'
import { Board } from '../parts/Board'
import { isWide } from '../play/Journey'
import { Train } from './Train'
import './line.css'

/** Pixels of track in one screen of the ride, at size 1. The same number moves the bank in land.ts. */
export const REACH = 640
export interface LineHandle { size: (w: number, h: number) => void; draw: (v: { cam: number; seam: number; x: number; size: number; bank: string; t: number; open: number }) => void }
const letters = [...'अআఅஅઅഅಅਅଅکमকతநખമಮਸଆसপనயગ']

export function Line({ ref, boards, cams }: { ref: Ref<LineHandle>; boards: (string[] | null)[]; cams: (wide: boolean) => number[] }) {
  const svg = useRef<SVGSVGElement>(null), train = useRef<SVGGElement>(null), sewn = useRef<SVGPathElement>(null), cord = useRef<SVGPathElement>(null), chalk = useRef<SVGPathElement>(null), posts = useRef<HTMLDivElement>(null), puffs = useRef<SVGGElement>(null)
  const S = useMemo(() => ({ W: 1, H: 1, cams: [] as number[] }), [])
  useImperativeHandle(ref, () => ({
    size(W, H) { S.W = W; S.H = H; S.cams = cams(isWide()); svg.current!.setAttribute('viewBox', `0 0 ${W} ${H}`) },
    draw({ cam, seam, x, size, t }) {
      const run = cam * REACH * size, g = train.current!
      g.setAttribute('transform', `translate(${x.toFixed(2)} ${seam.toFixed(2)}) scale(${size.toFixed(4)})`)
      g.style.setProperty('--turn', `${(run / size / 13).toFixed(3)}rad`); g.style.setProperty('--bob', `${(Math.sin(run / 26) * 0.5 + 0.5).toFixed(3)}`)
      const left = -40, nose = x - 2 * size, p = 30 * size
      cord.current!.setAttribute('d', `M${left} ${seam}H${nose - 6 * size}`); cord.current!.style.strokeWidth = `${3.6 * size}`
      sewn.current!.setAttribute('d', `M${left} ${seam + 5.5 * size}H${nose - 14 * size}`); sewn.current!.style.strokeWidth = `${11 * size}`; sewn.current!.style.strokeDasharray = `${2.6 * size} ${p / 2 - 2.6 * size}`; sewn.current!.style.strokeDashoffset = String(((run + left) % (p / 2)).toFixed(2))
      chalk.current!.setAttribute('d', `M${nose + 10 * size} ${seam}H${S.W + 40}`); chalk.current!.style.strokeWidth = `${2 * size}`; chalk.current!.style.strokeDasharray = `${7 * size} ${8 * size}`; chalk.current!.style.strokeDashoffset = String(((run + nose) % (15 * size)).toFixed(2))
      // Letters for steam, from ten scripts.
      const k = puffs.current!.children; for (let i = 0; i < k.length; i++) { const every = 3.4, u = ((t + 40 + (i * every) / k.length) % every) / every, e = k[i] as SVGTextElement; const n = Math.floor((t + 40 + (i * every) / k.length) / every); e.setAttribute('transform', `translate(${(-82 - u * 118 + Math.sin(u * 5 + i) * 9).toFixed(1)} ${(-122 - u ** 0.7 * 84).toFixed(1)}) scale(${(0.55 + u * 1.15).toFixed(3)}) rotate(${(Math.sin(i * 7 + u * 3) * 22).toFixed(1)})`); e.style.opacity = String((Math.min(1, u * 7) * (1 - u) ** 1.2 * 0.92).toFixed(3)); const w = letters[(i * 5 + n * 7) % letters.length]; if (e.textContent !== w) e.textContent = w }
      const b = posts.current!.children; for (let i = 0; i < b.length; i++) { const wide = S.W / S.H > 0.9, home = wide ? 0.925 * S.W : 0.8 * S.W, sx = home - (cam - S.cams[i]) * REACH * size, el = b[i] as HTMLElement; const seen = sx > -300 && sx < S.W + 300; el.style.visibility = seen ? 'visible' : 'hidden'; if (seen) el.style.transform = `translate3d(${sx.toFixed(1)}px, ${(seam - 6 * size).toFixed(1)}px, 0) translate(-50%, -100%)` }
    },
  }), [S, cams])
  return (
    <>
      <div className="ln-boards" ref={posts} aria-hidden="true">{boards.map((b, i) => (b ? <Board key={i} lines={b} posts /> : <i key={i} />))}</div>
      <svg className="jr-line" ref={svg} aria-hidden="true">
        <path ref={chalk} className="ln-chalk" /><path ref={sewn} className="ln-sewn" /><path ref={cord} className="ln-cord" />
        <g ref={train} className="train"><g ref={puffs} className="puffs">{Array.from({ length: 7 }, (_, i) => <text key={i} textAnchor="middle" />)}</g><Train /></g>
      </svg>
    </>
  )
}
