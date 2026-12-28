// The pieces of the question scene: a slip cut from cloth paper with a voice drawn as a thread, and the stamped tag.
import { rand } from '../play/time'

export type Answer = { said: string; gloss?: string; verdict: string; word: 'Yes' | 'Not quite' | 'Not sure'; dye: string; next: string; label: string }

/** A slip of paper, cut by hand, with a tail that points at where the words are going. Units are rem. */
function cut(w: number, h: number, seed: number, tail: 'right' | 'bottom') {
  const j = (n: number) => (rand(seed * 31 + n) - 0.5) * 0.22, r = 0.55
  const edge = (x0: number, y0: number, x1: number, y1: number, n: number, k: number) => Array.from({ length: n - 1 }, (_, i) => { const u = (i + 1) / n; return `L${(x0 + (x1 - x0) * u + (y0 !== y1 ? j(k + i) : 0)).toFixed(2)} ${(y0 + (y1 - y0) * u + (x0 !== x1 ? j(k + i) : 0)).toFixed(2)}` }).join('')
  const right = tail === 'right' ? `L${w} ${h / 2 - 1}L${w + 1.4} ${h / 2 + 0.25}L${w} ${h / 2 + 0.9}` : ''
  const bottom = tail === 'bottom' ? `L${w / 2 + 0.9} ${h}L${w / 2 - 0.15} ${h + 1}L${w / 2 - 0.8} ${h}` : ''
  return `M${r} 0${edge(r, 0, w - r, 0, 7, 0)}L${w - r} 0Q${w} 0 ${w} ${r}${right}L${w} ${h - r}Q${w} ${h} ${w - r} ${h}${bottom || edge(w - r, h, r, h, 7, 20)}L${r} ${h}Q0 ${h} 0 ${h - r}L0 ${r}Q0 0 ${r} 0Z`
}

/** A voice as a thread: it swells with each syllable. */
function wavePath(len: number, seed: number, phase: number, high: number) {
  const n = Math.round(len / 0.13), beats = Math.max(3, Math.round(len / 2.4))
  return 'M' + Array.from({ length: n + 1 }, (_, i) => {
    const x = (len * i) / n, b = (x / len) * beats, k = Math.floor(b)
    const env = Math.sin(Math.PI * (b - k)) ** 1.4 * (0.35 + 0.65 * rand(seed * 17 + k)) * Math.min(1, x / 0.8, (len - x) / 0.8)
    return `${x.toFixed(2)} ${(high / 2 + Math.sin(x * 9.5 + phase) * env * high * 0.48).toFixed(2)}`
  }).join('L')
}
export const Wave = ({ len, seed, phase = 0, played = 0, high = 1.5, dye = '#7a1d2a' }: { len: number; seed: number; phase?: number; played?: number; high?: number; dye?: string }) => {
  const d = wavePath(len, seed, phase, high)
  return (
    <svg className="qu-wave" style={{ width: `${len}rem`, height: `${high}rem` }} viewBox={`0 0 ${len} ${high}`} aria-hidden="true">
      <path d={d} stroke="#c98a0b" />
      {played > 0 && <path d={d} stroke={dye} pathLength={1} strokeDasharray={`${played} 2`} />}
    </svg>
  )
}

/** The inside of a slip, the same whether it rests or flies. */
export function Slip({ a, i, w, h, narrow, picked, playing, t }: { a: Answer; i: number; w: number; h: number; narrow: boolean; picked: boolean; playing: number; t: number }) {
  const tail = narrow ? 'bottom' : 'right'
  return (
    <>
      <svg className="qu-paper" viewBox={`-.4 -.4 ${w + 2.2} ${h + 1.8}`} style={{ width: `${w + 2.2}rem`, height: `${h + 1.8}rem` }} aria-hidden="true">
        <path className="qu-shadow" d={cut(w, h, i + 3, tail)} transform="translate(.15 .45)" />
        <path d={cut(w, h, i + 3, tail)} fill="#f5f3ec" />
        <rect x=".42" y=".42" width={w - 0.84} height={h - 0.84} rx=".4" fill="none" stroke={picked ? '#c98a0b' : '#b8a980'} strokeWidth={picked ? 0.17 : 0.09} strokeDasharray=".5 .34" />
      </svg>
      {!narrow && (
        <span className="qu-play" aria-hidden="true">
          <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#f2b01e" /><circle cx="20" cy="20" r="15" fill="none" stroke="#8a5a00" strokeOpacity=".55" strokeWidth="1.200" strokeDasharray="3.400 2.600" />{picked && playing > 0 && playing < 1 ? <path d="M14.500 13V27M20 9.500V30.500M25.500 15V25" stroke="#191b2e" strokeWidth="3.200" strokeLinecap="round" /> : <path d="M15.500 12V28L29 20Z" fill="#191b2e" stroke="#191b2e" strokeWidth="2.400" strokeLinejoin="round" />}</svg>
        </span>
      )}
      <span className="qu-words">
        <b lang={a.gloss ? 'hi' : undefined}>{a.said}</b>
        {a.gloss && <i>{a.gloss}</i>}
        {(!a.gloss || !narrow) && <Wave len={narrow ? w - 1.1 : a.gloss ? w - 8.4 : w - 7.6} seed={i + 5} high={narrow ? 1 : a.gloss ? 1.05 : 1.7} phase={playing > 0 && playing < 1 ? -t * 16 : 0} played={picked ? playing : 0} />}
      </span>
    </>
  )
}

/** The verdict, stamped in its own dye on a paper tag that hangs from the thread. */
export function Tag({ word, dye, w, h, narrow }: { word: Answer['word']; dye: string; w: number; h: number; narrow: boolean }) {
  const lines = narrow ? word.split(' ') : [word]
  const size = narrow ? (word === 'Yes' ? 3.9 : 2.7) : word === 'Yes' ? Math.min(7.6, w * 0.4) : Math.min(5.1, w * 0.262)
  const cx = w / 2, mid = (2 + h - 1.150) / 2, step = size * 0.9
  return (
    <svg className="qu-tag-art" viewBox={`0 -1.5 ${w} ${h + 2.3}`} style={{ width: `${w}rem`, height: `${h + 2.3}rem` }} aria-hidden="true">
      <path className="qu-shadow" d={`M1.800 0H${w - 1.8}L${w} 1.800V${h}H0V1.800Z`} transform="translate(.2 .55)" />
      <path d={`M1.800 0H${w - 1.8}L${w} 1.800V${h}H0V1.800Z`} fill="#f5f3ec" />
      <path d={`M0 ${h - 0.75}H${w}V${h}H0Z`} fill={dye} />
      <rect x=".7" y="2" width={w - 1.4} height={h - 3.150} rx=".5" fill="none" stroke={dye} strokeWidth=".26" />
      <rect x="1.15" y="2.450" width={w - 2.3} height={h - 4.05} rx=".3" fill="none" stroke={dye} strokeWidth=".09" strokeDasharray=".42 .3" />
      <circle cx={cx} cy="1.050" r=".62" fill="#10143a" stroke="#c98a0b" strokeWidth=".24" />
      <path d={`M${cx} -1.500Q${cx - 0.7} -.2 ${cx} .9`} stroke="#f2b01e" strokeWidth=".22" fill="none" />
      {lines.map((l, i) => <text key={l} x={cx} y={mid + (i - (lines.length - 1) / 2) * step + size * 0.34} textAnchor="middle" fill={dye} style={{ fontSize: `${size}px` }}>{l}</text>)}
    </svg>
  )
}
