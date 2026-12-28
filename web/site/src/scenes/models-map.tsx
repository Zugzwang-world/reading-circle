// The junction seen from above: thread for track, knots for switches, cloth houses for the models.
import type { ReactNode } from 'react'
import { ANSWER, GEMMA, MODELS, stateOf, WAITING, type ModelId, type NewId } from '../data/models'
import { WAITS } from '../data/open'
import { Board } from '../parts/Board'
import { go, on } from '../play/time'
import { Reader, Wheel } from '../world/Train'
import { ClothPiece, House, Knot, Yarn } from './models-cloth'
import { ARRIVE, storyLoc, where } from './models-geo'
import type { tallGeo, wideGeo } from './models-geo'
import { Cargo, Proof, Tick, Wave } from './models-parts'
import type { View } from './Models'

const TURMERIC = '#f2b01e', COTTON = '#d9d5c6', LEAF = '#7fb27f', LAC = '#e0759f', SKY = '#66b6bd', EMBER = '#ff9a5c', LAMP = '#ffdf8a'
const DYE: Record<NewId, string> = { dictate: EMBER, studio: EMBER, agents: LAMP, cowork: LAMP }

const NEWS_SHOWN = (['dictate', 'studio', 'agents', 'cowork'] as const).some((id) => stateOf(id) !== 'away')
/** How much of a tall picture the paper window under the junction takes. */
export const TALL_WIN = 9.4, TALL_TAGS = NEWS_SHOWN ? 2.5 : 0
/** The wagon's bed under the card: it turns with the track, the card stays upright. */
const Bed = ({ x, y, a, w, h }: { x: number; y: number; a: number; w: number; h: number }) => {
  const turn = ((a % 180) + 270) % 180 - 90
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <g transform="translate(0 .15)"><rect x={-w / 2} y={-h / 2} width={w} height={h} rx=".5" fill="rgb(4 4 20 / .4)" transform="translate(0 .35)" />
        {[-1, 1].map((i) => [-1, 1].map((j) => <g key={`${i}${j}`} transform={`translate(${i * w * 0.34} ${j * h * 0.5}) scale(.036) translate(0 13)`}><Wheel x={0} /></g>))}
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx=".4" fill="#7a5230" /><rect x={-w / 2 + 0.25} y={-h / 2 + 0.25} width={w - 0.5} height={h - 0.5} rx=".25" fill="none" stroke="#f5d9b0" strokeWidth=".09" strokeDasharray=".4 .3" /></g>
    </g>
  )
}
const Num = ({ n }: { n: number }) => <i className="md-num">{n}</i>
/** Which steps of the one answer each model takes. The other three have other jobs. */
const STEPS: Partial<Record<ModelId, number[]>> = { '105b': [1], prism: [2, 6], bulbul: [3], saaras: [5] }

/** The four new houses: where each joins the line, and whether it stands above it. */
const NEWS: [NewId, number, boolean][] = [['dictate', 28, true], ['studio', 52, true], ['agents', 28, false], ['cowork', 52, false]]

export function WideMap({ g, H, v, button }: { g: ReturnType<typeof wideGeo>; H: number; v: View; button: ReactNode }) {
  const { t, st, seen, lit } = v, { yT, yB, p1, p2, mid, xR } = g
  const sew = (at: number, dur = 0.9) => go(t, at, dur), at = where(g.geo, v.loc)
  const done = Math.max(storyLoc(g.geo, st).s, v.loc.side ? 0 : v.loc.s) // gold as far as the answer, or the wagon, has been
  const gap = p1 + 1.75, phh = p2 - 1.75 - gap // the Prism house stands between its two platforms
  const box = (id: ModelId, x: number, y: number, w: number, h: number, k: number) => (
    <div className="md-up" style={{ opacity: on(t, 0.45 + k * 0.1, 0.5), translate: `0 ${(1 - on(t, 0.45 + k * 0.1, 0.8)) * 1.2}rem` }}>
      <House x={x} y={y} w={w} h={h} wall={MODELS[id].wall} roof={MODELS[id].roof} name={MODELS[id].name} job={MODELS[id].job} lit={lit(id)} pressed={v.picked === id} onClick={() => v.pick(id)} label={`${MODELS[id].name}. What goes in and comes out`} steps={STEPS[id]} />
      {stateOf(id) === 'soon' && <span className="md-soon" style={{ left: `${x + w - 6.300}rem`, top: `${y > 10 ? y + h - 0.75 : y - 0.85}rem` }}>{WAITS.short}</span>}
    </div>
  )
  const fresh = (id: NewId, x: number, y: number, w: number, h: number, k: number) => (stateOf(id) === 'away' ? null : box(id, x, y, w, h, k))
  const typed = (s: string, from: number, dur: number) => { const n = Math.round(s.length * Math.min(1, Math.max(0, (st - from) / dur))); const k = seen(from + dur) === 1 ? s.length : n; return <>{s.slice(0, k)}<span style={{ opacity: 0 }}>{s.slice(k)}</span></> }
  // Each thing is set down from the wagon: it starts where the wagon stands and travels to its place.
  const slip = (from: number, x0: number, y0: number, x1: number, y1: number) => { const u = seen(from, 0.7); return { opacity: Math.min(1, u * 1.8), translate: `${(x0 - x1) * (1 - u)}rem ${(y0 - y1) * (1 - u)}rem`, scale: String(0.3 + 0.7 * u) } }
  const low = H - yB + 1.85 // distance of the lower slips' feet from the picture's foot
  return (
    <>
      <svg className="md-svg" viewBox={`0 0 80 ${H}`} aria-hidden="true">
        <ClothPiece id="md-weave" x={-1.6} y={-0.9} w={83.2} h={H + 1.4} />
        {/* the junction, sewn in */}
        <Yarn d={g.loop} dye={COTTON} p={sew(0.3, 1.2)} w={0.26} dim={0.62} />
        <Yarn d={g.stubs.translate} dye={LEAF} p={sew(0.9)} /><Yarn d={g.stubs.mayura} dye={LAC} p={sew(1)} /><Yarn d={g.stubs.vision} dye={SKY} p={sew(1.1)} /><Yarn d={g.stubs.you} dye={TURMERIC} p={sew(1.1)} />
        {NEWS.map(([id, x, up]) => stateOf(id) !== 'away' && <Yarn key={id} d={up ? `M${x} 5.2V${yT}` : `M${x} ${yB}V${yB + 2.4}`} dye={DYE[id]} p={sew(1.2)} dim={stateOf(id) === 'open' ? 1 : 0.7} />)}
        <Yarn d={g.geo.main.d} dye="#8c7f68" p={sew(0.5, 1.3)} w={0.3} />
        {/* the thread turns gold as the answer travels */}
        {done > 0.05 && <path d={g.geo.main.d} fill="none" stroke={TURMERIC} strokeWidth=".52" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${done} ${g.geo.main.total + 5}`} />}
        {done > 0.05 && <path d={g.geo.main.d} fill="none" stroke="#fff3cf" strokeOpacity=".75" strokeWidth=".12" strokeDasharray=".22 .42" style={{ clipPath: 'none' }} opacity={st >= 13 ? 0.8 : 0} />}
        {g.knots.map(([x, y], i) => <Knot key={i} x={x} y={y} s={on(t, 1.1 + i * 0.07, 0.4)} dye={i === 6 ? LEAF : TURMERIC} />)}
        {/* the side lines light up in their own dyes */}
        {([['translate', `M10.4 ${mid}H${g.xL}`, LEAF], ['mayura', `M40 5.2V${yT}`, LAC], ['vision', `M40 ${yB}V${yB + 2.4}`, SKY]] as const).map(([id, d, c]) => lit(id) > 0 && <path key={id} d={d} fill="none" stroke={c} strokeWidth={0.55} strokeLinecap="round" pathLength={1} strokeDasharray={`${lit(id)} 2`} />)}
        {/* you, at a window */}
        <g transform={`translate(71.2 ${mid - 6.1})`} opacity={on(t, 0.9, 0.5)}>
          <rect x="0" y="0" width="7.8" height="7.6" rx=".9" fill="#ffd98a" style={{ filter: st < ARRIVE.y ? 'brightness(.72)' : undefined }} />
          <g transform="translate(.45 .7) scale(.2)"><Reader n={12} w={34} h={34} /></g>
          <rect x="0" y="0" width="7.8" height="7.6" rx=".9" fill="none" stroke="#f5f3ec" strokeWidth=".45" /><rect x="-.55" y="-.55" width="8.9" height="8.7" rx="1.3" fill="none" stroke="#f5f3ec" strokeOpacity=".45" strokeWidth=".1" strokeDasharray=".45 .35" />
        </g>
        <Bed x={at.x} y={at.y} a={at.a} w={8.6} h={2.7} />
      </svg>

      <p className="md-key" style={{ left: '0.4rem', top: '0.7rem', opacity: on(t, 1.3, 0.5) }}><span><i style={{ background: TURMERIC }} />One answer, as an example</span><span><i style={{ background: COTTON, opacity: 0.7 }} />Other jobs</span><em>Touch any house.</em></p>

      {box('105b', 12.8, 0, 10, 5.45, 0)}{fresh('dictate', 23.8, 0, 8.8, 5.45, 7)}
      {box('mayura', 34.2, 0, 11.6, 5.45, 1)}{fresh('studio', 47, 0, 10.2, 5.45, 8)}
      {box('bulbul', 58.2, 0, 10, 5.45, 2)}
      {box('translate', -1, mid - 4.2, 11.4, 8.4, 3)}
      {box('prism', 33.6, gap, 12.8, phh, 4)}
      {fresh('agents', 24, yB + 1.8, 9.2, H - yB - 1.8, 9)}{box('vision', 34.2, yB + 1.8, 11.6, H - yB - 1.8, 5)}
      {fresh('cowork', 47, yB + 1.8, 10.2, H - yB - 1.8, 10)}{box('saaras', 58.2, yB + 1.8, 9.200, H - yB - 1.8, 6)}
      <div className="md-up" style={{ opacity: on(t, 1.1, 0.5) }}><House x={13} y={yB + 1.8} w={10} h={H - yB - 1.8} wall="#6a5138" roof="#43321f" name="The book" job="Tagore’s story" lit={on(st, ARRIVE.v - 1.5, 0.5)} /></div>
      <div className="md-board" style={{ right: '0.2rem', top: '0.5rem', opacity: on(t, 0.7, 0.5) }}><Board lines={['जंक्शन', 'Sarvam Junction', 'ਜੰਕਸ਼ਨ']} /></div>
      <p className="md-at" style={{ left: '71rem', top: `${mid - 8.3}rem`, width: '8.2rem', opacity: on(t, 1.2) }}>You</p>

      {/* what each stop made of it */}
      <div className="md-scrap md-q" style={{ left: '14.8rem', top: `${yT + 1.9}rem`, width: '16.4rem', ...slip(1.35, 19, yT, 23, yT + 5.3) }}>
        <Num n={1} /><p className="md-q-t">{typed(ANSWER.question, 1.4, 1.5)}</p>
        <p className="md-checked" style={{ opacity: seen(4.2, 0.4) }}><Num n={2} /><Tick /><span>The lines answer it.</span></p>
      </div>
      <div className="md-scrap md-heard" style={{ left: '50rem', top: `${yT + 2.1}rem`, width: '13.4rem', ...slip(5.9, 60.5, yT, 56.7, yT + 4.2) }}>
        <Num n={3} /><Wave t={st} live={st > 5.9 && st < 7.2 && !v.picked} n={26} w={10.4} h={2.6} dye="#a8366a" />
      </div>
      <div className="md-bubble" style={{ left: '69.4rem', top: `${mid + 2.6}rem`, width: '11rem', ...slip(7.6, xR, mid, 74.9, mid + 5.8) }}>
        <Num n={4} /><b lang="hi">{ANSWER.said}</b><small>aloud, in Hindi</small>
      </div>
      <div className="md-scrap md-text" style={{ left: '50rem', bottom: `${low}rem`, width: '13.4rem', ...slip(9.6, 60.5, yB, 56.7, yB - 4) }}>
        <Num n={5} /><p lang="hi">{typed(ANSWER.said, 9.7, 0.9)}</p>
      </div>
      <div className="md-scrap md-proof" style={{ left: '14.8rem', bottom: `${low}rem`, width: '16.4rem', ...slip(11.6, 40, p2, 23, yB - 5) }}>
        <Num n={6} /><Proof k={seen(12.4, 0.8)} />
        <p className="md-verdict" style={{ opacity: seen(13.1, 0.4) }}>{ANSWER.verdict}</p>
      </div>

      {/* the wagon's load */}
      <div className="md-load" style={{ left: `${at.x}rem`, top: `${at.y - 0.15}rem`, opacity: on(t, 0.9, 0.35), scale: `1 ${v.flip}` }}><Cargo kind={v.cargo} t={st} /></div>

      <p className="md-gemma md-gemma-w" style={{ left: '68.6rem', top: `${yB + 1.9}rem`, width: '11.6rem', opacity: on(t, 1.6) }}>{GEMMA}</p>
      <div className="md-btn-at" style={{ left: '0.3rem', bottom: '1.2rem' }}>{button}</div>
    </>
  )
}

export function TallMap({ g, H, side, v, button }: { g: ReturnType<typeof tallGeo>; H: number; side: number; v: View; button: ReactNode }) {
  const { t, st, seen, lit } = v, { x, r1, r2, r3 } = g, at = where(g.geo, v.loc), mapH = H - TALL_WIN
  const sew = (from: number, dur = 0.9) => go(t, from, dur)
  const done = Math.max(storyLoc(g.geo, st).s, v.loc.side ? 0 : v.loc.s) // gold as far as the answer, or the wagon, has been
  const box = (id: ModelId, cx: number, cy: number, k: number) => (
    <div className="md-up" style={{ opacity: on(t, 0.4 + k * 0.09, 0.5) }}>
      <House x={cx - 3.3} y={cy - 2.2} w={6.6} h={4.4} wall={MODELS[id].wall} roof={MODELS[id].roof} name={MODELS[id].name} job={MODELS[id].short} lit={lit(id)} pressed={v.picked === id} onClick={() => v.pick(id)} label={`${MODELS[id].name}. What goes in and comes out`} steps={STEPS[id]} />
    </div>
  )
  const step = st < ARRIVE.p1 + 0.2 ? 1 : st < ARRIVE.b ? 2 : st < ARRIVE.y ? 3 : st < ARRIVE.s ? 4 : st < ARRIVE.p2 ? 5 : st < 13.1 ? 6 : 7
  const who = ['', 'Sarvam 105B writes a question', 'Sarvam Prism checks it', 'Bulbul v4 Flash says it', 'For example, you answer in Hindi', 'Saaras v4 writes it down', 'Sarvam Prism lays it beside the line', 'The line in the book'][step]
  const rest = on(st, 14.1, 0.6)
  return (
    <>
      <svg className="md-svg" viewBox={`0 0 22 ${H}`} aria-hidden="true">
        <ClothPiece id="md-weave-t" x={-side - 0.3} y={-0.7} w={22.6 + side * 2} h={H + 1.3} />
        <Yarn d={g.loop} dye={COTTON} p={sew(0.3, 1.2)} w={0.22} dim={0.6} />
        <Yarn d={g.cross} dye="#8c7f68" p={sew(0.4, 1.2)} w={0.22} />
        <Yarn d={g.geo.main.d} dye="#8c7f68" p={sew(0.5, 1.2)} w={0.26} />
        {done > 0.05 && <path d={g.geo.main.d} fill="none" stroke={TURMERIC} strokeWidth=".42" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${done} ${g.geo.main.total + 5}`} />}
        {([['translate', `M${x[0]} ${r1}V${r2}`, LEAF], ['mayura', `M${x[0]} ${r1}H${x[1]}`, LAC], ['vision', `M${x[0]} ${r3}H${x[1]}`, SKY]] as const).map(([id, d, c]) => lit(id) > 0 && <path key={id} d={d} fill="none" stroke={c} strokeWidth={0.45} pathLength={1} strokeDasharray={`${lit(id)} 2`} />)}
        <Bed x={at.x} y={at.y} a={at.a} w={3.4} h={1.6} />
        <g transform={`translate(${at.x} ${at.y - 0.1}) scale(1 ${v.flip})`}>
          <rect x="-1.15" y="-.8" width="2.3" height="1.6" rx=".18" fill="#fffdf6" stroke={TURMERIC} strokeWidth=".16" />
          {v.cargo === 'yes' ? <path d="M-.55 0L-.15 .4L.6 -.4" fill="none" stroke="#3f7a4e" strokeWidth=".3" strokeLinecap="round" /> : v.cargo === 'wave' || v.cargo === 'said' ? [0.3, 0.7, 1, 0.55, 0.85, 0.35].map((h, i) => <path key={i} d={`M${-0.7 + i * 0.28} ${-h * 0.5}V${h * 0.5}`} stroke="#a8366a" strokeWidth=".17" strokeLinecap="round" />) : <path d="M-.7 -.35H.7M-.7 0H.5M-.7 .35H.65" stroke="#565a70" strokeWidth=".14" />}
        </g>
      </svg>
      {box('105b', x[0], r1, 0)}{box('mayura', x[1], r1, 1)}{box('bulbul', x[2], r1, 2)}
      {box('translate', x[0], r2, 3)}{box('prism', x[1], r2, 4)}
      <div className="md-up" style={{ opacity: on(t, 1, 0.5) }}><House x={x[2] - 3.3} y={r2 - 2.2} w={6.6} h={4.4} wall="#a06c14" roof="#6c480c" steps={[4]} name="You" job="answer" lit={on(st, ARRIVE.y, 0.5)} /></div>
      <div className="md-up" style={{ opacity: on(t, 1.1, 0.5) }}><House x={x[0] - 3.3} y={r3 - 2.2} w={6.6} h={4.4} wall="#6a5138" roof="#43321f" name="The book" job="Tagore" lit={on(st, ARRIVE.v - 1.5, 0.5)} /></div>
      {box('vision', x[1], r3, 5)}{box('saaras', x[2], r3, 6)}
      {NEWS_SHOWN && (
        <div className="md-tags" style={{ top: `${r3 + 2.55}rem`, opacity: on(t, 1.3, 0.5) }}>
          {(['dictate', 'studio', 'agents', 'cowork'] as const).map((id) => stateOf(id) !== 'away' && <button key={id} type="button" data-on={v.picked === id || undefined} onClick={() => v.pick(id)} style={{ borderBottomColor: DYE[id] }}><i style={{ background: lit(id) > 0.5 ? '#3f9a56' : '#4b4f78' }} />{MODELS[id].name}</button>)}
        </div>
      )}
      <p className="md-touch" style={{ top: `${mapH + 0.05}rem`, opacity: on(t, 1.4, 0.5) }}>{WAITING ? 'Touch any name. The last four are not open yet.' : 'Touch any name.'}</p>

      <div className="md-win" style={{ top: `${mapH + 1.1}rem`, height: `${H - mapH - 1.1}rem`, opacity: seen(1.3, 0.4) }}>
        {(step < 7 || rest <= 0) && <p className="md-win-who">{step < 7 && <Num n={step} />}{who}</p>}
        <div style={{ scale: `1 ${v.flip}` }}>
          {step === 1 && <p className="md-q-t">{ANSWER.question}</p>}
          {step === 2 && <><p className="md-q-t">{ANSWER.question}</p><p className="md-checked"><Tick /><span>The lines answer it.</span></p></>}
          {step === 3 && <Wave t={st} live={!v.picked && st < 7.2} n={36} w={18} h={3.4} dye="#a8366a" />}
          {(step === 4 || step === 5) && <p className="md-win-hi" lang="hi">{ANSWER.said}</p>}
          {step === 6 && <><p className="md-win-hi md-win-hi2" lang="hi">{ANSWER.said}</p><Proof k={seen(12.4, 0.8)} /></>}
          {step === 7 && <><Proof k={1} /><p className="md-verdict" style={{ opacity: seen(13.1, 0.4) }}>{ANSWER.verdict}</p></>}
        </div>
        {rest > 0 && <div className="md-win-btn">{button}</div>}
      </div>
    </>
  )
}
