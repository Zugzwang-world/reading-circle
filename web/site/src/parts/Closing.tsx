// The last page of the tour, without the guide's voice: what one section costs, what is there today, who tried it, and
// where it goes next. The threads are as long as the prices, all on one scale. The cheapest is a single stitch, so a hoop
// holds it up larger. The plans are stations ahead of the train.
import type { CSSProperties, ReactNode } from 'react'
import { about, aloud, byEye, BY_EYE, exactly, FACTS, inHindi, PAGE, PLANS, PRICES, STORY, TRIED, type Part } from '../data/figures'
import { MODELS } from '../data/models'
import { theirs } from '../data/people'
import './closing.css'

/** How much larger the hoop shows the stitch. */
const HOOP = 28
const most = Math.max(inHindi.rupees, aloud.rupees)
/** Prism's own teal sits too close to Saaras's blue in so small a piece, so here it is a greener one. */
const dye = (id: Part['id']) => (id === 'prism' ? '#0b8f7c' : MODELS[id].wall)
/** Long as the price is: the dearest thread is 100 units. */
const long = (r: number) => (r / most) * 100
const css = (v: Record<string, string | number>) => v as CSSProperties
const NAMES: Record<string, string> = { '105b': '105B', prism: 'Prism', saaras: 'Saaras', translate: 'Sarvam Translate', bulbul: 'Bulbul' }

const Row = ({ part, i }: { part: Part; i: number }) => (
  <li className="cl-row"><p><b>{part.does}</b><span>{NAMES[part.id]}, kept for the next reader</span></p>
    <div className="cl-line"><i className="cl-thread" style={css({ '--long': long(part.rupees), '--dye': MODELS[part.id].wall, '--late': `${1.1 + i * 0.5}s` })} /><strong>{about(part.rupees)}</strong></div></li>
)
const People = () => {
  const n = TRIED.length
  return (
    <section className="cl-people" aria-label="Who tried it">
      <h3>{n === 1 ? 'One person' : `${n} people`} tried it, and told us what they think.</h3>
      <ul>{TRIED.map((t) => <li key={t.id}>{t.p.poster && <img src={theirs(t.p.poster)} alt="" />}<b>{t.p.name || 'A reader'}</b><span>{t.did}</span></li>)}</ul>
    </section>
  )
}

export function Closing({ act }: { act: ReactNode }) {
  return (
    <div className="cl" data-people={TRIED.length > 0 || undefined} tabIndex={0} role="region" aria-label="The numbers and the plans">
      <header className="cl-top"><h1 className="h2">Read, answered and checked: about {about(byEye)} a section.</h1>{act}</header>

      <section className="cl-cost" aria-label="What one section costs">
        <h2>What Sarvam charges for one section <span>“{PAGE.title}”, {PAGE.lines} lines of {PAGE.by}</span></h2>
        <ul>
          <li className="cl-row cl-eye"><p><b>Read it yourself, answer out loud, have it checked</b></p>
            <div className="cl-line"><i className="cl-thread cl-stitch" style={css({ '--long': long(byEye), '--dye': '#191b2e', '--late': '.5s' })} /><strong>{about(byEye)}</strong></div>
            <div className="cl-hoop" aria-label={`The same stitch, ${HOOP} times larger`}>
              <div className="cl-ring"><em>{HOOP}× larger</em>
                <div className="cl-parts">{BY_EYE.map((p, i) => <i key={p.id} className="cl-thread" style={css({ '--long': long(p.rupees) * HOOP, '--dye': dye(p.id), '--late': `${0.9 + i * 0.25}s` })} />)}</div>
                <ol>{BY_EYE.map((p) => <li key={p.id} style={css({ '--dye': dye(p.id) })}><b>{NAMES[p.id]}</b> {p.does} <strong>{exactly(p.rupees)}</strong></li>)}</ol>
              </div>
            </div>
          </li>
          <Row part={inHindi} i={0} /><Row part={aloud} i={1} />
        </ul>
        <p className="cl-story">All of {PAGE.book}: about <b>{about(STORY.eye)}</b> if you read it yourself, <b>{about(STORY.all)}</b> in Hindi and read to you.</p>
        <small>From <a href={PRICES.page} target="_blank" rel="noreferrer">Sarvam’s list prices</a> on {PRICES.on}, before tax. An answer of {PAGE.seconds} seconds, 105B at its introductory price.</small>
      </section>

      <div className="cl-side">
        {TRIED.length > 0 && <People />}
        <section className="cl-facts" aria-label="What is there today">
          <h3>What is there today</h3>
          <ul>{FACTS.map((f, i) => {
            const inside = <><strong>{f.big} <small>{f.of}</small></strong><span>{f.says}</span></>
            return <li key={f.of} style={css({ '--dye': f.dye, animationDelay: `${0.3 + i * 0.09}s` })}>{f.to ? <a href={f.to}>{inside}</a> : inside}</li>
          })}</ul>
        </section>
      </div>

      <section className="cl-road" aria-label="Where it goes next">
        <h3>Where it goes next <span>Plans, in this order</span></h3>
        <ol>{PLANS.map((p) => <li key={p.name}><i>{p.when}</i><b>{p.name}</b><span>{p.says}</span></li>)}</ol>
      </section>
      <div className="cl-end">{act}</div>
    </div>
  )
}
