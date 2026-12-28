// What the wagon carries, the sound it becomes, and the paper slip that opens when a signal house is touched.
import { ANSWER, stateOf, type Model } from '../data/models'
import { WAITS } from '../data/open'
import { rand } from '../play/time'

/** A sound, as stitches of different heights. It moves while `live`. */
export function Wave({ t, live, n, w, h, dye }: { t: number; live: boolean; n: number; w: number; h: number; dye: string }) {
  const step = w / n
  return (
    <svg className="md-wave" viewBox={`0 0 ${w} ${h}`} style={{ width: `${w}rem`, height: `${h}rem` }} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const base = 0.2 + 0.8 * rand(i + 3) * Math.sin((Math.PI * (i + 0.5)) / n), v = live ? base * (0.55 + 0.45 * Math.abs(Math.sin(t * 8.5 + i * 0.9))) : base
        return <path key={i} d={`M${(i + 0.5) * step} ${(h - v * (h - 0.2)) / 2}V${(h + v * (h - 0.2)) / 2}`} stroke={dye} strokeWidth={step * 0.52} strokeLinecap="round" />
      })}
    </svg>
  )
}
export const Tick = ({ s = 1.1 }: { s?: number }) => <svg className="md-tick" viewBox="0 0 20 20" style={{ width: `${s}rem`, height: `${s}rem` }} aria-hidden="true"><path d="M3 11L8 16L17 5" fill="none" stroke="#3f7a4e" strokeWidth="3.400" strokeLinecap="round" strokeLinejoin="round" /><path d="M3 11L8 16L17 5" fill="none" stroke="#e8f3e4" strokeWidth=".8" strokeDasharray="1.6 2" /></svg>

/** The thing itself, as it is at this moment: it changes at every stop. */
export function Cargo({ kind, t }: { kind: string; t: number }) {
  if (kind === 'q' || kind === 'qc') return <div className="md-cg"><b className="md-cg-q">What does Phatik tell the boys…</b>{kind === 'qc' && <span className="md-cg-tick"><Tick s={1.5} /></span>}</div>
  if (kind === 'wave') return <div className="md-cg"><Wave t={t} live n={15} w={6} h={2.4} dye="#a8366a" /></div>
  if (kind === 'said') return <div className="md-cg md-cg-col"><Wave t={t} live n={15} w={6} h={1.2} dye="#b8323a" /><b className="md-cg-hi">भाई समेत…</b></div>
  if (kind === 'text') return <div className="md-cg"><b className="md-cg-hi" lang="hi">{ANSWER.said}</b></div>
  if (kind === 'pair') return <div className="md-cg md-cg-pair"><b lang="hi">भाई समेत…</b><i /><em>…Makhan over…</em></div>
  if (kind === 'yes') return <div className="md-cg"><b className="md-cg-yes">Yes.</b><Tick s={1.7} /></div>
  if (kind === 'translate') return <div className="md-cg md-cg-col"><b className="md-cg-scripts">अ অ அ అ ಅ</b><small>one page</small></div>
  if (kind === 'mayura') return <div className="md-cg md-cg-col"><b className="md-cg-hi">“…”</b><small>your words</small></div>
  if (kind === 'vision') return <div className="md-cg"><svg viewBox="0 0 44 32" style={{ width: '3.200rem' }} aria-hidden="true"><rect x="1" y="5" width="42" height="26" rx="4" fill="#54386f" /><path d="M13 5L16 1H28L31 5" fill="#54386f" /><circle cx="22" cy="18" r="8.500" fill="#f5f3ec" /><circle cx="22" cy="18" r="4.500" fill="#191b2e" /></svg><small>your notes</small></div>
  if (kind === 'dictate') return <div className="md-cg md-cg-col"><b className="md-cg-hi" lang="hi"><s>उम्म…</s> माखन</b><small>what you meant</small></div>
  if (kind === 'studio') return <div className="md-cg md-cg-col"><Wave t={t} live n={15} w={6} h={1.3} dye="#1f7f86" /><small>your own voice</small></div>
  if (kind === 'agents') return <div className="md-cg md-cg-col"><Wave t={t} live n={9} w={4} h={1.3} dye="#c98a0b" /><small>two minutes</small></div>
  if (kind === 'cowork') return <div className="md-cg"><svg viewBox="0 0 60 30" style={{ width: '5rem' }} aria-hidden="true">{[3, 12, 21].map((y, i) => <g key={y}><rect x="2" y={y} width={[44, 52, 38][i]} height="6" rx="1.500" fill="#ffdc7a" /><path d={`M5 ${y + 3}H${[40, 48, 34][i]}`} stroke="#565a70" strokeWidth="1.600" /></g>)}</svg></div>
  return null
}
/** The book's line, with the thread's gold drawn under the words that bear the answer out. */
export function Proof({ k }: { k: number }) {
  const [before, after] = ANSWER.line.split(BEARS)
  return <p className="md-line">{before}<mark style={{ backgroundSize: `${k * 100}% .32em` }}>{BEARS}</mark>{after}</p>
}
const BEARS = 'roll the log and Makhan over together'

/** The paper slip for one model. */
export function Slip({ m, onClose, style }: { m: Model; onClose: () => void; style?: React.CSSProperties }) {
  return (
    <div className="md-slip" role="dialog" aria-label={m.name} style={style}>
      <div className="md-slip-paper">
        <h3>{m.name}</h3>
        <dl>
          <dt>Goes in</dt><dd>{m.goes}</dd>
          <dt>Comes out</dt><dd>{m.comes}</dd>
          <dt>What it does</dt><dd>{m.here}</dd>
          {stateOf(m.id) === 'soon' && <><dt>Now</dt><dd>{WAITS.short}. It waits for its first run on Sarvam.</dd></>}
          {m.fns.length > 0 && <><dt>Called by</dt>
          <dd><span className="md-fns">{m.fns.map((f) => <span key={f}>{f}</span>)}</span>{m.also && <small>{m.also}</small>}</dd></>}
        </dl>
      </div>
      <button className="md-close" onClick={onClose}>Close</button>
    </div>
  )
}
