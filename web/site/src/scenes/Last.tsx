// The reward. The line the train runs on comes off the track as a thread, goes into a shuttle, and every answer a
// reader gave is woven into one band of cloth. The finished cloth is cut and hung up. Then it is the visitor's turn.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { clothPicture, DYES, FRINGE, MOTIF_NAMES, rows, TURN, warpPicture, weave, type Answer, type Band } from '../art/weave'
import { useT } from '../play/Journey'
import { clamp, go, lerp, on, reduced } from '../play/time'
import { Beater, Foot, Loom, Petals, Poles, Scissors, Shuttle, Toran } from './last-loom'
import { useStage, type Stage } from './last-stage'
import './last.css'

/** Meera is invented. Her answers are sample words, each one to the question after a part of Tagore's "The Home-Coming". */
const MEERA: Answer[] = [
  { section: 'The log', say: 'Roll the log, brother and all!' },
  { section: 'The stranger', say: 'He is his mother’s brother.' },
  { section: 'An uncle’s offer', say: 'He is far too happy to leave.' },
  { section: 'Fourteen', say: 'To be noticed, and to be loved.' },
  { section: 'The holidays', say: 'I read the last page twice.' },
]
const BOOK = 'The Home-Coming'
const ENDS = 128, PIC = ENDS + TURN * 2, PX = 6 // threads across, the picture's width in threads, pixels to a thread
const BEGIN = 0.8, EACH = 1.4, TAKES = 1.22, NAME_AT = 7.75, MOST = 4

/** How far each of Meera's bands has got: 0 to 1. The last is the book's name. */
const progress = (t: number, k: number) => (k < MEERA.length ? clamp((t - BEGIN - k * EACH) / TAKES) : clamp((t - NAME_AT) / 0.45))

interface Mine { say: string; at: number }

/** Where everything stands, in rem. */
function layout({ W, seam, wide }: Stage, total: number) {
  if (wide) {
    const right = W - 2.4, left = Math.max(0.56 * W + 1.6, right - 37), cx = (left + right) / 2
    const top0 = 8.4, w0 = Math.min(22, right - left - 6)
    const w1 = clamp(((seam - 1.2 - 8) * PIC) / total, 24, 27.5), y1 = Math.max(8, (seam - 1.2 - (total * w1) / PIC) * 0.75)
    return { left, right, cx, top0, w0, w1, y1, winH: seam - 0.9 - y1, beam: seam - 2.4, tagGap: 1.5, tagW: 16.4, tagF: 1.34, pad: 1.7 }
  }
  const right = W - 1, y1 = 22.4, w = Math.min(14, ((seam - 0.3 - y1) * PIC) / total), cx = right - w / 2 - 0.9
  return { left: cx - w / 2 - 1, right: right - 0.1, cx, top0: 15, w0: w, w1: w, y1, winH: seam + 0.2 - y1, beam: seam - 3.2, tagGap: 0.7, tagW: Math.min(10.6, cx - w / 2 - 1.3), tagF: 0.88, pad: 0.55 }
}

export default function Last() {
  const t = useT(), root = useRef<HTMLDivElement>(null), stage = useStage(root), canvas = useRef<HTMLCanvasElement>(null)
  const [mine, setMine] = useState<Mine[]>([]), [draft, setDraft] = useState(''), [hot, setHot] = useState(-1), [fonts, setFonts] = useState(false)
  useEffect(() => { let live = true; document.fonts.load('700 13px Anek').then(() => live && setFonts(true)); return () => { live = false } }, [])
  const calm = reduced()

  // The cloth: Meera's five, the book's name, then whatever the visitor wrote.
  const bands = useMemo(() => {
    const hers = weave(MEERA, { title: BOOK })
    if (!mine.length) return hers
    let from = rows(hers)
    const theirs = weave([...MEERA, ...mine.map((m) => ({ section: 'you', say: m.say }))]).slice(MEERA.length).map((b): Band => { const at = { ...b, from }; from += b.picks; return at })
    return [...hers, ...theirs]
  }, [mine, fonts]) // eslint-disable-line react-hooks/exhaustive-deps
  const HERS = MEERA.length + 1, own = rows(bands.slice(0, HERS))
  const L = layout(stage, own + FRINGE), wide = stage.wide, seam = stage.seam

  // ---- what time it is for the cloth ----
  const cut = clamp((t - 8.2) / 0.55), rolled = go(t, 8.65, 0.5), m = go(t, 9.02, 0.55), unroll = go(t, 9.55, 1.45)
  const shown = t < 9.55 ? 1 - rolled * 0.94 : 0.06 + 0.94 * unroll
  const extra = mine.map((q) => (calm ? 1 : clamp((t - q.at - 0.25) / 1.5)))
  let done = 0
  for (let k = 0; k < bands.length; k++) done += bands[k].picks * (k < HERS ? progress(t, k) : extra[k - HERS] ?? 0)
  const busy = extra.findIndex((p) => p < 1), weaving = busy >= 0

  // ---- where the cloth is ----
  const w = lerp(L.w0, L.w1, m), x = L.cx - w / 2, y = lerp(L.top0, L.y1, m), k = w / PIC
  const winRows = L.winH / (L.w1 / PIC), scroll = m >= 1 ? Math.max(0, done + FRINGE - winRows) : 0
  const sway = (row: number) => (calm || m < 1 ? 0 : (wide ? 0.34 : 0.2) * unroll * clamp((row - scroll) / Math.max(60, done - scroll)) ** 1.5 * (Math.sin(t * 1.3 - row * 0.012) + 0.35 * Math.sin(t * 2.7 - row * 0.03)))
  const end = scroll + (done - scroll + FRINGE) * shown // how far down the cloth is let out
  const edge = y + (done - scroll) * k                  // the last row woven

  // The canvas holds the cloth and the bare warp under it.
  const margin = 0.8, boxX = x - margin, boxW = w + margin * 2, boxH = m < 1 ? L.beam - y + 0.2 : L.winH + 0.8
  useLayoutEffect(() => {
    const cv = canvas.current!, dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(boxW * stage.fs * dpr), H = Math.max(1, Math.round(boxH * stage.fs * dpr))
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H }
    const g = cv.getContext('2d')!, u = stage.fs * dpr, pic = clothPicture(bands), s = (w * u) / pic.width, total = rows(bands)
    g.clearRect(0, 0, W, H); g.imageSmoothingQuality = 'high'
    const at = (row: number) => (row - scroll) * PX * s
    // bare warp, where no weft has gone yet; the scissors take it from left to right
    if (m < 1 && cut < 1 && t < 8.75) {
      const warp = warpPicture(ENDS), top = at(done)
      g.save(); g.beginPath(); g.rect((margin + cut * (w + 1)) * u - (cut ? 0 : margin * u), 0, W, H); g.clip()
      g.fillStyle = 'rgba(243,238,222,.88)'; g.fillRect((margin + w * 0.015) * u, top, w * 0.97 * u, H - top)
      g.drawImage(warp, 0, 0, warp.width, 1, margin * u, top, w * u, H - top)
      g.restore()
    } else if (weaving) {
      const warp = warpPicture(ENDS), top = at(done)
      g.drawImage(warp, 0, 0, warp.width, 1, margin * u + sway(done) * u, top, w * u, Math.max(0, Math.min(3.4 * u, (seam - y) * u - top)))
    }
    const slice = (from: number, to: number) => {
      for (let r = from; r < to - 0.001; r += 3) { const n = Math.min(3, to - r); g.drawImage(pic, 0, r * PX, pic.width, n * PX, margin * u + sway(r) * u, at(r), pic.width * s, n * PX * s + 0.7) }
    }
    slice(scroll, Math.min(done, end))
    const loose = !weaving && (m >= 1 || cut > 0) // the fringe, once the warp is cut
    if (loose) {
      const n = Math.min(FRINGE * (m < 1 ? cut : 1), end - done)
      if (n > 0.2) g.drawImage(pic, 0, total * PX, pic.width, n * PX, margin * u + sway(done) * u, at(done), pic.width * s, n * PX * s)
    }
    // soft folds, so it hangs like cloth
    if (m >= 1 && !calm) {
      g.globalCompositeOperation = 'source-atop'
      const fold = g.createLinearGradient(margin * u, 0, (margin + w) * u, 0)
      for (let i = 0; i <= 12; i++) { const v = Math.sin(i * 1.55 - t * 0.9); fold.addColorStop(i / 12, v > 0 ? `rgba(255,248,230,${0.11 * v * unroll})` : `rgba(16,10,40,${-0.14 * v * unroll})`) }
      g.fillStyle = fold; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'
    }
  })

  // ---- the shuttle ----
  const meeraBand = bands.slice(0, HERS).findIndex((_, i) => progress(t, i) > 0 && progress(t, i) < 1)
  const run = weaving ? t - mine[busy].at : t - BEGIN
  const flying = weaving ? run > 0.05 : t > BEGIN - 0.2 && t < NAME_AT + 0.55
  const pass = Math.floor(Math.max(0, run) / 0.36), into = Math.max(0, run) / 0.36 - pass
  const across = pass % 2 ? 1 - go(into, 0, 1) : go(into, 0, 1)
  const reach = wide ? 1.5 : 0.4, shX = x - reach + across * (w + reach * 2) + sway(done), shY = edge + (wide ? 0.66 : 0.5)
  const press = Math.max(0, 1 - into * 3.5) * (flying ? 1 : 0)

  // ---- the thread: off the rail at the lower left, over the train, into the shuttle, or tied to the finished cloth ----
  const tie = { x: x + 0.5 + sway(Math.max(0, done - 3)), y: y + (done - scroll - 3) * k }
  const eye = flying ? { x: shX - (wide ? 3.2 : 1.45), y: shY } : t < BEGIN ? { x: x - 1.5, y: y + 0.6 } : tie
  const lift = wide ? 9.4 : 8.6, hop = Math.min(eye.x - 1, wide ? L.left - 3 : L.left - 2.5)
  const thread = wide
    ? `M2 ${seam}C6.5 ${seam - 0.2} 4.5 ${seam - lift} 12 ${seam - lift}C${hop * 0.5} ${seam - lift} ${hop * 0.62} ${seam - lift + 2.6} ${hop} ${seam - lift - 0.6}C${hop + 3.5} ${seam - lift - 1.7} ${eye.x - 6} ${eye.y + (eye.y < seam - lift ? 2.4 : -0.4)} ${eye.x} ${eye.y}`
    : `M.4 ${seam}C2.6 ${seam - 0.2} .9 ${seam - lift} 4 ${seam - lift}C${hop * 0.6} ${seam - lift} ${hop * 0.7} ${seam - lift + 1.2} ${hop} ${seam - lift - 0.4}C${hop + 1} ${seam - lift - 1} ${eye.x - 1.6} ${eye.y + 0.4} ${eye.x} ${eye.y}`
  const pulled = on(t, 0.15, 0.9)

  // ---- the tags ----
  const tags = bands.map((b, i) => {
    if (b.motif === 'name') return null
    const theirs = i >= HERS, q = theirs ? i - HERS : -1
    const starts = theirs ? mine[q].at + 0.05 : BEGIN + i * EACH, p = theirs ? extra[q] : progress(t, i)
    const top = y + (b.from - scroll) * k, high = b.picks * k
    const seen = m < 1 ? 1 - clamp(rolled * 3) + clamp((m - 0.7) * 3) : 1
    const inCloth = m >= 1 ? clamp((end - b.from - b.picks * 0.3) / 12) * clamp((b.from + b.picks * 0.5 - scroll) / 6) : 1
    const show = (theirs ? clamp((t - starts) / 0.3) : on(t, starts + 0.05, 0.45)) * (t >= 8.65 && t < 9.6 ? clamp(1 - rolled * 3) : theirs ? 1 : Math.min(1, seen + inCloth)) * inCloth
    const per = Math.max(8, Math.floor((L.tagW - L.pad * 1.7) / (L.tagF * 0.45))), lines = Math.ceil(b.say.length / per)
    const h = lines * L.tagF * 1.12 + (wide ? 1.3 : 0.7) + (hot === i ? L.tagF * 1.25 : 0)
    return { i, b, theirs, show, p, starts, h, cy: top + high / 2, at: top + high / 2 }
  })
  // nobody's tag sits on another's
  let floor = seam - 0.6
  for (let i = tags.length - 1; i >= 0; i--) { const g = tags[i]; if (!g || g.show <= 0.01) continue; g.cy = Math.min(g.cy, floor - g.h / 2); floor = g.cy - g.h / 2 - (wide ? 0.55 : 0.25) }
  let roof = wide ? 5.6 : y - 1
  for (const g of tags) { if (!g || g.show <= 0.01) continue; g.cy = Math.max(g.cy, roof + g.h / 2); roof = g.cy + g.h / 2 + (wide ? 0.55 : 0.25) }
  const tagRight = x - L.tagGap

  // ---- letters leaving a tag for the loom: the words becoming the pattern ----
  const flights: { c: string; x: number; y: number; s: number; o: number; r: number; dye: string }[] = []
  for (const g of tags) {
    if (!g || calm) continue
    const since = t - g.starts - 0.15
    if (since < 0 || since > 1.7) continue
    const letters = [...g.b.say].filter((c) => /[\p{L}]/u.test(c)), n = Math.min(14, letters.length), dye = DYES[g.b.dyes[0] === 'cotton' ? g.b.dyes[1] : g.b.dyes[0]]
    for (let j = 0; j < n; j++) {
      const u = (since - j * 0.072) / 0.6
      if (u <= 0 || u >= 1) continue
      const from = { x: tagRight - 1.5 - (j % 4) * (wide ? 2.4 : 1.3), y: g.cy - g.h * 0.2 }, to = { x: x + w * (0.08 + ((j * 0.37) % 0.8)), y: edge }
      flights.push({ c: letters[Math.floor((j * letters.length) / n)], x: lerp(from.x, to.x, go(u, 0, 1)), y: lerp(from.y, to.y, u) - Math.sin(Math.PI * u) * (wide ? 3.2 : 1.6), dye, s: (wide ? 2.3 : 1.35) * (1 - u * 0.45), o: clamp(u * 5) * clamp((1 - u) * 4), r: (j % 2 ? 1 : -1) * (1 - u) * 30 })
    }
  }

  const gone = go(t, 8.9, 0.55), up = go(t, 9.15, 0.6), come = on(t, 0.05, 0.9), form = on(t, 9.9, 0.7)
  const full = mine.length >= MOST
  const send = (e: FormEvent) => {
    e.preventDefault()
    const say = draft.replace(/\s+/g, ' ').trim()
    if (!say || full) return
    setMine([...mine, { say, at: Math.max(t, (mine[mine.length - 1]?.at ?? -9) + 1.8) }]); setDraft(''); setHot(-1)
  }
  const bar = y - (wide ? 1.15 : 0.7), poleL = x - (wide ? 1.7 : 0.55), poleR = x + w + (wide ? 1.7 : 0.55)
  const thin = wide ? 1 : 0.62
  const roll = shown < 0.999 && t > 8.65 ? y + (end - scroll) * k : null
  const wound = m >= 1 ? clamp(scroll / 40) : 0

  return (
    <div className="la" ref={root}>
      <div className="wd la-w">
        <h2 className="h2 la-h"><span style={{ opacity: on(t, 0.2), translate: `0 ${(1 - on(t, 0.2, 0.9)) * 1.4}rem` }}>The last page.</span> <span style={{ opacity: on(t, 0.55), translate: `0 ${(1 - on(t, 0.55, 0.9)) * 1.4}rem` }}>And a cloth of your own words.</span></h2>
        {wide && <p className="sub" style={{ opacity: on(t, 1.2) }}>Every answer becomes one band.</p>}
        <form className="la-form" onSubmit={send} style={{ opacity: form, translate: `0 ${(1 - form) * 1.4}rem`, visibility: form > 0.01 ? 'visible' : 'hidden' }}>
          <label htmlFor="la-line">Weave a line of your own</label>
          <div className="la-row">
            <input id="la-line" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={80} disabled={full} placeholder={full ? 'The cloth is full.' : 'One line about a book you love'} autoComplete="off" enterKeyHint="done" />
            <button className="btn" type="submit" disabled={full}>Weave it</button>
          </div>
          <p className="la-note" aria-live="polite">Stays on this page. Nothing is sent.</p>
        </form>
      </div>

      <svg className="la-svg" viewBox={`0 0 ${stage.W} ${stage.H}`} aria-hidden="true">
        {gone < 1 && <g opacity={(1 - gone) * come} transform={`translate(0 ${gone * 9 + (1 - come) * 6})`}>
          <g transform={`scale(${thin})`}><Loom left={L.left / thin} right={L.right / thin} top={L.top0 / thin} beam={L.beam / thin} ground={(seam + 0.35) / thin} warpX={(L.cx - L.w0 / 2) / thin} warpW={L.w0 / thin} turn={(done / own) * 260} skeins={wide} /></g>
        </g>}
        <g transform={`translate(${x + w / 2} ${seam + 0.3}) scale(${thin}) translate(${-x - w / 2} ${-seam - 0.3})`}><Foot x={x + w / 2} y={seam + 0.3} show={on(t, 10.2, 0.8)} /></g>
        {up > 0 && <g opacity={clamp(up * 2)} transform={`translate(0 ${(1 - up) * 12})`}><g transform={`scale(${thin})`}><Poles left={poleL / thin} right={poleR / thin} bar={bar / thin} ground={(seam + 0.35) / thin} /></g></g>}
      </svg>

      <canvas ref={canvas} className="la-cloth" role="img" aria-label={`A woven cloth for ${BOOK}, one band for each answer.`} style={{ left: `${boxX}rem`, top: `${y}rem`, width: `${boxW}rem`, height: `${boxH}rem`, opacity: come, translate: `0 ${(1 - come) * 6}rem` }} />

      <svg className="la-svg" viewBox={`0 0 ${stage.W} ${stage.H}`} aria-hidden="true">
        {/* loops over the crossbar, and the older rows rolled round it */}
        {m >= 1 && Array.from({ length: 9 }, (_, i) => { const lx = x + 0.5 + (i * (w - 1)) / 8; return <path key={i} d={`M${lx - 0.3} ${y + 0.5}V${bar - 0.3}Q${lx} ${bar - 1} ${lx + 0.3} ${bar - 0.3}V${y + 0.5}`} fill="#e6e0cd" stroke="#b9ad8c" strokeWidth=".07" /> })}
        {wound > 0 && <g><rect x={x - 0.35} y={bar - 0.35 - wound * 0.45} width={w + 0.7} height={1.25 + wound * 0.9} rx={(1.25 + wound * 0.9) / 2} fill="#8f2832" /><path d={`M${x} ${bar - 0.05}H${x + w}`} stroke="#f2b01e" strokeWidth=".16" /><path d={`M${x} ${bar + 0.5 + wound * 0.25}H${x + w}`} stroke="#f5f3ec" strokeWidth=".14" strokeDasharray=".35 .3" /><rect x={x - 0.35} y={bar - 0.25 - wound * 0.45} width={w + 0.7} height={0.32} rx={0.16} fill="#fff" opacity=".25" /></g>}
        {roll !== null && <g transform={`translate(${sway(end)} 0)`}><rect x={x - 0.5} y={roll - 0.75} width={w + 1} height={1.5} rx={0.75} fill="#a32d37" /><rect x={x - 0.5} y={roll - 0.62} width={w + 1} height={0.4} rx={0.2} fill="#fff" opacity=".28" /><rect x={x - 0.5} y={roll + 0.2} width={w + 1} height={0.45} rx={0.22} fill="rgb(20 8 30 / .25)" /><path d={`M${x} ${roll}H${x + w}`} stroke="#f2b01e" strokeWidth=".18" strokeDasharray=".6 .35" /><circle cx={x - 0.5} cy={roll} r={0.75} fill="#e6e0cd" /><circle cx={x - 0.5} cy={roll} r={0.36} fill="#a32d37" /><circle cx={x + w + 0.5} cy={roll} r={0.75} fill="#e6e0cd" /><circle cx={x + w + 0.5} cy={roll} r={0.36} fill="#a32d37" /></g>}

        {/* the strings that tie each tag to its band */}
        {tags.map((g) => g && g.show > 0.01 && (
          <g key={g.i} opacity={g.show}>
            <path d={`M${tagRight - 0.55} ${g.cy}C${tagRight + 0.3} ${g.cy} ${x - 0.6} ${g.at} ${x + 0.45 + sway(g.b.from + g.b.picks / 2)} ${g.at}`} fill="none" stroke={hot === g.i ? '#c98a0b' : '#5e3d22'} strokeWidth={wide ? 0.13 : 0.09} />
            <circle cx={x + 0.45 + sway(g.b.from + g.b.picks / 2)} cy={g.at} r={wide ? 0.34 : 0.22} fill="#f2b01e" stroke="#8a5a06" strokeWidth=".07" />
          </g>
        ))}

        {hot >= 0 && bands[hot] && <rect x={x - 0.12 + sway(bands[hot].from + bands[hot].picks / 2)} y={y + (bands[hot].from - scroll) * k} width={w + 0.24} height={bands[hot].picks * k} fill="none" stroke="#f2b01e" strokeWidth=".3" strokeDasharray=".8 .45" rx=".25" />}

        {gone < 1 && t > 0.4 && <g opacity={(1 - clamp((t - NAME_AT - 0.45) / 0.3)) * come}><Beater x={x} w={w} y={edge + (wide ? 1.35 : 1) - press * 0.7} rods={wide ? Math.min(L.beam - 1.2, Math.max(edge + 7, L.top0 + 25)) : -1} /></g>}

        <path d={thread} fill="none" stroke="rgb(60 30 0 / .3)" strokeWidth=".3" strokeLinecap="round" pathLength={1} strokeDasharray={`${pulled} 2`} transform="translate(.08 .2)" />
        <path d={thread} fill="none" stroke="#f2b01e" strokeWidth={wide ? 0.26 : 0.2} strokeLinecap="round" pathLength={1} strokeDasharray={`${pulled} 2`} />
        <circle cx={wide ? 2 : 0.4} cy={seam} r=".36" fill="#f2b01e" stroke="#8a5a06" strokeWidth=".08" opacity={pulled} />
        {!flying && t > BEGIN && shown > 0.98 && <circle cx={eye.x} cy={eye.y} r={wide ? 0.42 : 0.28} fill="#f2b01e" stroke="#8a5a06" strokeWidth=".08" />}

        {flying && <g>
          <path d={`M${(pass % 2 ? x + w : x) + sway(done)} ${edge + 0.08}L${shX - (pass % 2 ? -1 : 1) * (wide ? 3.2 : 1.45)} ${shY}`} stroke="#f2b01e" strokeWidth=".16" fill="none" />
          <g transform={`translate(${shX} ${shY}) scale(${wide ? 1.4 : 0.66})`}><Shuttle x={0} y={0} /></g>
        </g>}

        {t > 8.1 && t < 8.9 && <Scissors x={x - 1 + go(t, 8.18, 0.62) * (w + 3)} y={y + own * k + (wide ? 2.5 : 1.6)} open={Math.abs(Math.sin(t * 22))} />}

        {wide && <Toran left={poleL} right={poleR} y={bar + 0.1} t={calm ? 0 : t} drop={on(t, 10.55, 0.7)} />}
        {flights.map((f, i) => <text key={i} className="la-fly" transform={`translate(${f.x} ${f.y}) rotate(${f.r})`} fontSize={f.s} textAnchor="middle" opacity={f.o} fill={f.dye}>{f.c}</text>)}
        <Petals x={x - 2} w={w + 4} top={bar} bottom={seam} t={calm ? 0 : t} show={on(t, 10.9, 1)} />
      </svg>

      {tags.map((g) => {
        if (!g || g.show <= 0.01) return null
        const n = Math.round(g.b.say.length * g.p), pattern = MOTIF_NAMES[g.b.motif]
        return (
          <div key={g.i} className={`la-tag${g.theirs ? ' la-you' : ''}${hot === g.i ? ' la-hot' : ''}`} onPointerEnter={() => setHot(g.i)} onPointerLeave={() => setHot(-1)}
            style={{ right: `${stage.W - tagRight}rem`, top: `${g.cy}rem`, maxWidth: `${L.tagW}rem`, fontSize: `${L.tagF}rem`, opacity: g.show, translate: `${(1 - g.show) * -2}rem -50%` }}>
            <div className="la-slip">
              {hot === g.i && <small>{g.theirs ? 'Your words' : 'Meera’s words'} · {pattern}</small>}
              <span>{g.b.say.slice(0, n)}</span><span className="la-dim">{g.b.say.slice(n)}</span>
            </div>
          </div>
        )
      })}
      <p className="la-who" style={{ right: `${stage.W - tagRight}rem`, top: `${y + (bands[MEERA.length].from + bands[MEERA.length].picks / 2 - scroll) * k}rem`, opacity: (t < 8.6 ? on(t, NAME_AT, 0.4) : clamp((m - 0.6) * 3) * clamp((end - own + 6) / 10)) * clamp((bands[MEERA.length].from + 8 - scroll) / 8) }}>Meera is invented.</p>

      {/* each band can be touched */}
      {t > 1.5 && bands.map((b, i) => {
        const top = y + (b.from - scroll) * k, high = b.picks * k
        if (b.motif === 'name' || top < y - 0.1 || b.from + b.picks > done + 0.5 || shown < 0.99) return null
        return <button key={i} type="button" className="la-band" aria-label={`${i >= HERS ? 'Your words' : 'Meera’s words'}: ${b.say}`} style={{ left: `${x}rem`, top: `${top}rem`, width: `${w}rem`, height: `${high}rem` }}
          onPointerEnter={() => setHot(i)} onPointerLeave={() => setHot(-1)} onFocus={() => setHot(i)} onBlur={() => setHot(-1)} onClick={() => setHot(i)} />
      })}
    </div>
  )
}
