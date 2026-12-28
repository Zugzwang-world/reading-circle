// The signal. Lines made of paper roll towards a semaphore with Prism's name on it. A line that changes the meaning
// is held at madder, sent round the loop to Sarvam 105B to be written again, and let through at leaf.
// Then the picture makes room for what was counted.
import { IDGAH, MODELS } from '../data/models'
import { useT, useWide } from '../play/Journey'
import { clamp, glide, go, lerp, on } from '../play/time'
import { Wheel } from '../world/Train'
import { ClothPiece, House, Knot, useStage, Yarn } from './models-cloth'
import { Beads, Stitches } from './signal-counts'
import { Semaphore } from './signal-semaphore'
import './signal.css'

const TURMERIC = '#f2b01e', LAC = '#e0759f'
const smooth = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x) }
const typed = (s: string, k: number) => <>{s.slice(0, Math.round(s.length * clamp(k)))}<span style={{ opacity: 0 }}>{s.slice(Math.round(s.length * clamp(k)))}</span></>

/** Wheels and a bed, with the rail at y = 0. The load is drawn above it, in the page. */
const Truck = ({ x, y, w, a }: { x: number; y: number; w: number; a: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <path d={`M${-w / 2} -1.35H${w / 2}`} stroke="#191b2e" strokeWidth=".55" strokeLinecap="round" />
    {[-0.38, -0.22, 0.22, 0.38].map((k) => <g key={k} transform={`translate(${w * k} 0) scale(.046)`} style={{ ['--turn' as string]: `${(x / 0.6).toFixed(2)}rad` }}><Wheel x={0} /></g>)}
    <path d={`M${-w / 2 - 0.1} -1.2h-.8M${w / 2 + 0.1} -1.2h.8`} stroke="#191b2e" strokeWidth=".26" />
  </g>
)

export default function Signal() {
  const t = useT(), wide = useWide(), stage = useStage()
  const W = stage.w, S = stage.seam, X = (W - (wide ? 80 : 22)) / 2

  // The picture makes room for the counts between the eighth and the ninth second.
  const room = go(t, 7.8, 1.3)
  const counts = wide ? Math.max(19, Math.min(25, S * 0.408)) : 17.6
  const Ym1 = wide ? S - 16.4 : S - 11.4, Ym2 = wide ? S - counts - 1.8 : S - counts - 0.5, Ym = lerp(Ym1, Ym2, room), Yl = wide ? S - 3 : S - 2.6
  const px = X + (wide ? 58.5 : 19.6), arm = wide ? 10.6 : 5.4
  // The pivot of the arm: the post is as tall as the page lets it be, before the counts and after.
  const top = wide ? lerp(Math.max(13.4, Ym1 - 19), Math.max(11.6, Ym2 - 16.5), room) : 13
  // The arm: up while a good line passes, level for the bad one, up again for the one written anew.
  const clear = t < 1.85 ? 1 : t < 6.8 ? 1 - glide((t - 1.85) / 0.4) : glide((t - 6.8) / 0.45)

  // Where the wagon with the sentence is: in, held, back round the loop to 105B, out again, through.
  // While the sentence is judged it is the biggest thing on the page; afterwards it is one of several.
  const Wg = wide ? 23 : 15, grow = wide ? lerp(1.2, 1, room) : 1, stop = X + (wide ? 43.4 : 9.4), works = X + (wide ? 26 : 7.6), past = X + (wide ? 71.2 : 13.8)
  const back = glide((t - 4.25) / 1.15) * (1 - glide((t - 6.15) / 0.85)), through = glide((t - 7) / 1)
  // On a phone it comes to rest where it can be read without hiding the signal.
  const cx = t < 7 ? lerp(t < 4.25 ? lerp(-Wg, stop, glide((t - 1.15) / 1.7)) : stop, works, back) : lerp(lerp(stop, past, through), wide ? past : X + 8, room)
  const yOn = lerp(Ym1, Yl, smooth(back))
  const wy = t < 7 ? yOn : Ym
  const tilt = back > 0.01 && back < 0.99 ? -Math.sign(works - stop) * -14 * Math.sin(Math.PI * back) : 0
  const plain = lerp(-9, W + 9, clamp((t - 0.35) / 2))

  // The loop: off the main line before the signal, down to 105B, and on round to the main line again.
  const loop = wide
    ? `M${X + 52} ${Ym}C${X + 41} ${Ym} ${X + 41} ${Yl} ${X + 30} ${Yl}H${X + 7}C${X} ${Yl} ${X} ${Ym} ${X - 6} ${Ym}`
    : `M${X + 17} ${Ym}C${X + 11} ${Ym} ${X + 14} ${Yl} ${X + 8} ${Yl}H${X + 3}C${X} ${Yl} ${X} ${Ym} ${X - 4} ${Ym}`

  const found = on(t, 3.45, 0.4), struck = on(t, 3.85, 0.45), again = (t - 5.55) / 0.75, rewritten = t >= 5.5
  const who = t < 3.85 ? 'Sarvam Translate wrote' : t < 5.45 ? 'Prism: sent back' : t < 6.5 ? 'Sarvam 105B writes it again' : 'Written again by Sarvam 105B'
  const passed = on(t, 7.3, 0.4)
  const stitchT = t - 8.65
  const rest = on(t, 13.1, 0.6)
  const button = <a className="btn sg-btn" href="#fool" style={{ opacity: rest, visibility: rest > 0.01 ? 'visible' : 'hidden', translate: `0 ${(1 - rest) * 0.8}rem` }}>Try to fool it</a>

  const original = (
    <p className="sg-hi" lang="hi">{IDGAH.before}<mark style={{ backgroundSize: `${found * 100}% 100%` }}>{IDGAH.word}</mark>{IDGAH.after}</p>
  )
  // The original stands over the wagon while it is judged; at rest it stands beside the signal.
  const origIn = on(t, 3, 0.5)
  const orig = wide
    ? { left: `${lerp(X + 49.5, X + 29.4, room)}rem`, bottom: `${stage.h - lerp(Ym1 + 11.2, Ym2 - 1.1, room)}rem`, width: `${lerp(30, 26, room)}rem` }
    : { left: `${X}rem`, bottom: `${stage.h - (Ym1 - 9.4)}rem`, width: '13.2rem' }

  return (
    <div className="sg-root" ref={stage.ref}>
      <svg className="sg-svg" viewBox={`0 0 ${W} ${stage.h}`} aria-hidden="true">
        <g opacity={on(t, 0.15, 0.6)}><ClothPiece id="sg-weave" x={X - (wide ? 1.4 : X + 0.3)} y={Math.min(Ym - 1.3, S - 14.8)} w={wide ? 82.8 : W + 0.6} h={S + 0.1 - Math.min(Ym - 1.3, S - 14.8)} /></g>
        {/* the post stands behind the line, the line runs in front of it */}
        <g transform={`translate(0 ${(1 - go(t, 0.25, 1)) * 6})`} opacity={on(t, 0.25, 0.5)}><Semaphore x={px} top={top} foot={Ym} clear={clear} arm={arm} /></g>
        {room < 0.999 && <g opacity={1 - room}><Yarn d={loop} dye={LAC} p={go(t, 0.5, 1.2)} /><Knot x={X + (wide ? 52 : 17)} y={Ym} s={on(t, 1.2, 0.4)} dye={LAC} /></g>}
        <Yarn d={`M-2 ${Ym}H${W + 2}`} dye={TURMERIC} p={go(t, 0.15, 1.1)} w={0.52} />
        {/* a good line, let by before the bad one comes */}
        {t > 0.3 && t < 2.45 && <Truck x={plain} y={Ym} w={8} a={0} />}
        {t > 1.1 && <Truck x={cx} y={wy} w={Wg * grow} a={tilt} />}
      </svg>

      <div className="wd sg-w">
        <h2 className="h2" style={{ opacity: on(t, 0.1, 0.6) }}>One writes. One checks.</h2>
        <p className="sub" style={{ opacity: on(t, 0.4) }}>Prism stops a sentence that changes the meaning.</p>
        {!wide && <div className="act">{button}</div>}
      </div>
      {wide && <div className="sg-btn-at" style={{ right: '6rem', top: '7.4rem' }}>{button}</div>}

      {/* Prism's name on the post */}
      <div className="sg-plate" style={{ left: `${px + (wide ? 2.5 : 0)}rem`, top: `${top + (wide ? 0.1 : 3.1)}rem`, opacity: on(t, 0.8, 0.5), translate: wide ? undefined : '-50% 0' }}>
        <b>Sarvam Prism</b><small style={{ color: clear > 0.5 ? '#2f7041' : '#a22a32' }}>{clear > 0.5 ? 'pass' : 'stop'}</small>
      </div>

      {t > 0.3 && t < 2.45 && (
        <div className="sg-load sg-plain" style={{ left: `${plain}rem`, bottom: `${stage.h - Ym + 1.55}rem`, width: '7.4rem' }} aria-hidden="true"><i /><i /><i /></div>
      )}

      {t > 1.1 && (
        <div className={`sg-load ${t >= 3.85 && t < 5.45 ? 'sg-back' : t >= 7 ? 'sg-pass' : ''}`} style={{ left: `${cx}rem`, bottom: `${stage.h - wy + 1.55}rem`, width: `${Wg}rem`, rotate: `${tilt}deg`, scale: String(grow) }}>
          <span className="sg-tag">{who}</span>
          <div className="sg-says">
            {!rewritten
              ? <p>“running to the <mark className="sg-bad" style={{ backgroundSize: `${found * 100}% 100%` }}>tailor’s</mark> <s style={{ backgroundSize: `${struck * 100}% .13em` }}>house to get them mended</s>”</p>
              : <p>{again < 1 ? typed(IDGAH.right, again) : <>now he runs to the <mark className="sg-ok">oilman’s</mark>, for oil</>}</p>}
          </div>
          {!wide && <p className="sg-note" style={{ opacity: passed }}>The book says <b lang="hi">तेली</b>, the oilman.</p>}
          {passed > 0 && <span className="sg-ticked" style={{ scale: String(0.6 + 0.4 * passed), opacity: passed }}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 11L8 16L17 5" fill="none" stroke="#fffdf6" strokeWidth="3.400" strokeLinecap="round" strokeLinejoin="round" /></svg></span>}
        </div>
      )}

      {/* what the book says */}
      {(wide || room < 0.999) && (
        <div className="sg-book" style={{ ...orig, opacity: origIn * (wide ? 1 : 1 - room), translate: `0 ${(1 - origIn) * 1.2}rem` }}>
          <span className="sg-label">Premchand, Idgah. The book says:</span>
          {original}
          <p className="sg-gloss" style={{ opacity: found }}><b lang="hi">तेली</b> means oilman: the shoes need oil.</p>
        </div>
      )}
      {/* at rest, what was sent back stays in sight */}
      {wide && room > 0.001 && (
        <div className="sg-old" style={{ left: `${X + 0.4}rem`, bottom: `${stage.h - Ym + 1.1}rem`, width: '26.6rem', opacity: room }}>
          <span className="sg-label">Sarvam Translate wrote:</span>
          <p>“{IDGAH.wrong}”</p>
          <em>Prism sent it back</em>
        </div>
      )}

      {/* 105B's house, beside the loop */}
      {room < 0.999 && (
        <div className="sg-house" style={{ opacity: (1 - room) * on(t, 0.6, 0.5) }}>
          <House x={wide ? X - 0.8 : X + 15.6} y={Yl - (wide ? 7.4 : 6.6)} w={wide ? 12 : 7.2} h={wide ? 7 : 6.2} wall={MODELS['105b'].wall} roof={MODELS['105b'].roof} name="Sarvam 105B" job="writes it again" lit={on(t, 5.2, 0.5)} />
        </div>
      )}

      {/* what was counted */}
      {t > 8.5 && (wide ? (
        <>
          <div className="sg-count" style={{ left: `${X + 1}rem`, top: `${Ym2 + 1.5}rem`, width: '41.2rem' }}>
            <h3><span style={{ opacity: on(t, 8.7) }}>568 lines.</span> <span style={{ opacity: on(t, 10.2, 0.5) }}>42 sent back.</span></h3>
            <Stitches t={stitchT} w={40} h={Math.max(10.4, counts - 8.2)} />
            <p className="sg-cap" style={{ opacity: on(t, 11.7) }}>22 pages of 15 books, into 11 languages. For 41 of the 42, Prism preferred 105B’s new line. No native reader has checked the pages.</p>
          </div>
          <Answers t={t} left={X + 45.6} top={Ym2 + 1.5} width={35.2} bead={35.2 / 50} />
        </>
      ) : (
        <>
          <div className="sg-count" style={{ left: `${X}rem`, top: `${Ym2 + 0.7}rem`, width: '22rem' }}>
            <h3><span style={{ opacity: on(t, 8.7) }}>568 lines.</span> <span style={{ opacity: on(t, 10.2, 0.5) }}>42 sent back.</span></h3>
            <Stitches t={stitchT} w={20.8} h={3.2} />
            <p className="sg-cap" style={{ opacity: on(t, 11.7) }}>41 times Prism preferred 105B’s line. No native reader yet.</p>
          </div>
          <Answers t={t} left={X} top={Ym2 + 8.3} width={22} bead={0.36} />
        </>
      ))}
    </div>
  )
}

function Answers({ t, left, top, width, bead }: { t: number; left: number; top: number; width: number; bead: number }) {
  return (
    <div className="sg-count sg-answers" style={{ left: `${left}rem`, top: `${top}rem`, width: `${width}rem` }}>
      <h3 style={{ opacity: on(t, 9.9) }}>218 hard answers.</h3>
      <div style={{ opacity: on(t, 10.3, 0.4) }}>
        <p><b>83 wrong answers.</b> 0 called right.</p>
        <Beads n={83} t={t - 10.3} w={width} size={bead} kind={() => 'wrong'} />
      </div>
      <div style={{ opacity: on(t, 11, 0.4) }}>
        <p><b>98 right answers.</b> 0 called wrong. 80 recognised.</p>
        <Beads n={98} t={t - 11} w={width} size={bead} kind={(i) => (i < 80 ? 'known' : 'right')} />
      </div>
      <div style={{ opacity: on(t, 11.7, 0.4) }}>
        <p><b>35 times:</b> “I’m not sure.” <span>(35 of all 218)</span></p>
        <Beads n={35} t={t - 11.7} w={width} size={bead} kind={() => 'unsure'} />
      </div>
      <p className="sg-foot" style={{ opacity: on(t, 12.6) }}>Our own test, 25 and 26 December 2026, labelled by an AI, not a teacher. We tuned on these answers, so expect a little worse on others.</p>
    </div>
  )
}
