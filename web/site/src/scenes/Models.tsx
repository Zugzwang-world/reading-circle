// Sarvam Junction. One spoken answer goes round the line, and at every stop it turns into something else.
// The boxes can be touched: the wagon goes there along the track and a paper slip says what goes in and comes out.
import { useEffect, useState } from 'react'
import { ANSWER, COUNT, GEMMA, MODELS, stateOf, type ModelId } from '../data/models'
import { useT, useWide } from '../play/Journey'
import { clamp, go, on } from '../play/time'
import { useStage } from './models-cloth'
import { ARRIVE, LIT, move, stationLoc, storyLoc, tallGeo, wideGeo, type Geo, type Loc } from './models-geo'
import { TALL_TAGS, TALL_WIN, TallMap, WideMap } from './models-map'
import { Slip } from './models-parts'

const MOVE = 1
/** What is on the wagon, by the story's own second. */
const cargoAt = (t: number) => (t < 4.1 ? 'q' : t < 5.9 ? 'qc' : t < 7.6 ? 'wave' : t < 9.8 ? 'said' : t < 11.7 ? 'text' : t < 13.1 ? 'pair' : 'yes')

export interface View {
  t: number; st: number; loc: Loc; cargo: string; flip: number; picked: ModelId | null
  /** has the story (or a touch) got as far as this second */ seen: (at: number, dur?: number) => number
  lit: (id: ModelId) => number; pick: (id: ModelId) => void
}

export default function Models() {
  const t = useT(), wide = useWide(), stage = useStage()
  const [pick, setPick] = useState<{ id: ModelId; at: number; st: number; from: Loc } | null>(null)
  const [back, setBack] = useState<{ at: number; from: Loc; held: number } | null>(null)
  const [paused, setPaused] = useState(0)

  // The picture's own size: 80 wide on a wide page, 22 wide on a tall one, and as tall as there is room for.
  const H = wide ? Math.max(30, Math.min(41, stage.seam - 14.8)) : Math.max(24, Math.min(31, stage.seam - (TALL_TAGS ? 14.6 : 15.5)))
  const W = wide ? wideGeo(H) : null, T = wide ? null : tallGeo(H - TALL_WIN - TALL_TAGS)
  const geo: Geo = (W ?? T)!.geo

  const st = pick ? pick.st : Math.max(back?.held ?? 0, t - paused)
  const target = pick && stationLoc(geo, pick.id, pick.from)
  const loc = pick ? move(geo, pick.from, target!, (t - pick.at) / MOVE) : back && t - back.at < MOVE ? move(geo, back.from, storyLoc(geo, back.held), (t - back.at) / MOVE) : storyLoc(geo, st)

  const close = () => { if (!pick) return; setBack({ at: t, from: loc, held: pick.st }); setPaused(t + MOVE - pick.st); setPick(null) }
  const choose = (id: ModelId) => {
    if (pick?.id === id) return close()
    setBack(null); setPick({ id, at: t, st: pick?.st ?? st, from: loc })
  }
  useEffect(() => {
    if (!pick) return
    const f = (e: KeyboardEvent) => e.key === 'Escape' && close()
    addEventListener('keydown', f); return () => removeEventListener('keydown', f)
  })

  // The stops a touch has reached are drawn even if the story has not got there yet.
  const reached: Partial<Record<ModelId, number>> = { '105b': ARRIVE.a + 1.8, prism: ARRIVE.p1 + 0.6, bulbul: ARRIVE.b + 0.8, saaras: ARRIVE.s + 1.4 }
  const forced = pick && t - pick.at > MOVE * 0.7 ? reached[pick.id] : undefined
  const seen = (at: number, dur = 0.55) => (forced !== undefined && Math.abs(at - forced) < 1.4 ? 1 : on(st, at, dur))
  const lit = (id: ModelId) => (stateOf(id) !== 'open' ? 0 : Math.max(on(st, LIT[id], 0.5), pick?.id === id ? on(t, pick.at + MOVE * 0.7, 0.3) : 0))

  // What the wagon carries, and the turn of the card when it changes.
  const own: Record<ModelId, string> = { '105b': 'q', prism: target && geo.stops.p2 === target.s ? 'pair' : 'qc', bulbul: 'wave', saaras: 'text', translate: 'translate', mayura: 'mayura', vision: 'vision', dictate: 'dictate', studio: 'studio', agents: 'agents', cowork: 'cowork' }
  const since = pick ? t - pick.at - MOVE * 0.55 : 1
  const cargo = pick && since > 0 ? own[pick.id] : cargoAt(st)
  const turn = [4.1, 5.9, 7.6, 9.8, 11.7, 13.1].map((c) => (st - c) / 0.36 + 0.5).find((u) => u > 0 && u < 1)
  const flip = !pick && turn !== undefined ? Math.max(0.04, Math.abs(1 - 2 * clamp(turn))) : 1

  const view: View = { t, st, loc, cargo, flip, picked: pick?.id ?? null, seen, lit, pick: choose }
  const rest = on(st, 14.1, 0.6)
  const button = <a className="btn md-btn" href="#sarvam" style={{ opacity: rest, visibility: rest > 0.01 ? 'visible' : 'hidden', translate: `0 ${(1 - rest) * 0.8}rem` }}>See each step slowly</a>

  return (
    <div className={`md-root ${wide && H >= 37 ? 'md-roomy' : ''}`} ref={stage.ref}>
      <div className="wd md-w">
        <h2 className="h2" style={{ opacity: on(t, 0.1, 0.6) }}>{COUNT} on one line.</h2>
        <p className="sub" style={{ opacity: on(t, 0.4) }}>Follow one spoken answer through the junction.</p>
        {!wide && <p className="md-gemma" style={{ opacity: on(t, 0.8) }}>{GEMMA}</p>}
      </div>
      <div className="md-pic" style={{ left: `${(stage.w - (wide ? 80 : 22)) / 2}rem`, top: `${stage.seam - H - (wide ? 1 : 0.5)}rem`, width: `${wide ? 80 : 22}rem`, height: `${H}rem`, opacity: on(t, 0.15, 0.6), translate: `0 ${(1 - go(t, 0.15, 1.1)) * 2.5}rem` }}>
        {W ? <WideMap g={W} H={H} v={view} button={button} /> : <TallMap g={T!} H={H} side={(stage.w - 22) / 2} v={view} button={button} />}
        {pick && <Slip m={MODELS[pick.id]} onClose={close} style={wide
          ? { ...(['105b', 'translate', 'dictate', 'agents'].includes(pick.id) ? { right: '2rem' } : { left: '1rem' }), top: `${H / 2}rem`, translate: '0 -50%', opacity: on(t, pick.at + 0.35, 0.4) }
          : { left: 0, right: 0, bottom: 0, opacity: on(t, pick.at + 0.35, 0.4) }} />}
        <p className="md-sr" aria-live="polite">{st >= 13.1 ? `${ANSWER.question} ${ANSWER.said} ${ANSWER.line} ${ANSWER.verdict}` : ''}</p>
      </div>
    </div>
  )
}
