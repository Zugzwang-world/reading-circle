// One step of an event: the hoop, what happened there in plain words, and the exact values when Technical is on.
import { motion, useTransform, type MotionValue } from 'motion/react'
import type { TraceStep } from '../../engine/api-types'
import CutThread from './CutThread'
import Hoop from './Hoop'
import { through, type StepBeats } from './timeline'
import { counts, cut, percent, probabilities, readable, scriptOf, seconds, sentence, stations, took, type Amount } from './words'
import { dayInWords, say } from '../../engine/words'

// A measured time that counts up while the station works, then stays on the real value.
function Clock({ step, clock, beats }: { step: TraceStep; clock: MotionValue<number>; beats: StepBeats }) {
  const text = useTransform(clock, (c) => {
    const part = through(c, beats.work)
    return part >= 1 ? took(step) : part > 0 ? seconds(step.ms * part) : '\u00a0'
  })
  if (step.cached || !step.ms) return <span className="trace-station__time">{took(step)}</span>
  return <><motion.span className="trace-station__time" aria-hidden>{text}</motion.span><span className="sr-only">{took(step)}</span></>
}

// A probability as a length of thread. The full width is 100%.
function Bar({ amount, first, clock, beats, exact }: { amount: Amount; first: boolean; clock: MotionValue<number>; beats: StepBeats; exact: boolean }) {
  const scaleX = useTransform(clock, (c) => amount.value * (1 - (1 - through(c, beats.work)) ** 3))
  const known = useTransform(clock, [beats.work.to - 0.3, beats.work.to], [0, 1])
  return (
    <li className="trace-bar" data-first={first || undefined}>
      <span className="trace-bar__label">{say(amount.label)}</span>
      <span className="trace-bar__track"><motion.span className="trace-bar__fill" style={{ scaleX }} /></span>
      <motion.span className="trace-bar__value" style={{ opacity: known }}>{exact ? amount.value.toFixed(3) : percent(amount.value)}</motion.span>
    </li>
  )
}

function Technical({ step }: { step: TraceStep }) {
  return (
    <dl className="trace-facts">
      <dt>{say('Model')}</dt><dd>{step.model}</dd>
      <dt>{say('Endpoint')}</dt><dd>{step.endpoint ?? say(stations[step.product].endpoint)}</dd>
      <dt>{say('Time')}</dt><dd>{step.made ? say('Made on {day} and kept with the app. No call made now', { day: dayInWords(Date.parse(step.made)) }) : step.cached ? say('From our cache, no call made') : step.ms > 0 ? say('{n} ms, measured', { n: Math.round(step.ms) }) : say('Not measured')}</dd>
      {counts(step).map((c) => <div key={c.key} className="trace-facts__pair"><dt>{c.label}</dt><dd>{c.value.toLocaleString('en-IN')}</dd></div>)}
      {step.input && <><dt>{say('Sent')}</dt><dd {...scriptOf(step.input)}>{step.input}</dd></>}
    </dl>
  )
}

type Props = { step: TraceStep; clock: MotionValue<number>; beats: StepBeats; technical: boolean; last: boolean; hoopRef: (el: HTMLElement | null) => void }

export default function Station({ step, clock, beats, technical, last, hoopRef }: Props) {
  const station = stations[step.product]
  const amounts = probabilities(step)
  const told = sentence(step)
  // The name is there from the start, faint, so the whole route can be seen; the rest lands when the work is done.
  const named = useTransform(clock, [beats.travel.to - 0.2, beats.travel.to + 0.15], [0.45, 1])
  const landed = useTransform(clock, [beats.work.to - 0.1, beats.work.to + 0.25], [0, 1])
  const rise = useTransform(landed, [0, 1], [12, 0])
  return (
    <li className="trace-station">
      <div className="trace-station__hoop" ref={hoopRef}>
        <Hoop motif={station.motif} amounts={amounts} clock={clock} beat={beats.work} />
      </div>
      <div className="trace-station__words">
        <motion.div style={{ opacity: named }}>
          <h3 className="trace-station__name">{say(station.name)} <span>{say(station.verb)}</span></h3>
          <Clock step={step} clock={clock} beats={beats} />
        </motion.div>
        {amounts.length > 0 && (
          <motion.ul className="trace-bars" style={{ opacity: named }}>
            {amounts.slice(0, technical ? 12 : 3).map((a, i) => <Bar key={a.key} amount={a} first={i === 0} clock={clock} beats={beats} exact={technical} />)}
          </motion.ul>
        )}
        <motion.div style={{ opacity: landed, y: rise }}>
          <p className="trace-station__sentence" lang={told.lang}>{told.text}</p>
          {/* The last output is shown large at the end of the thread, so it is not repeated here. */}
          {step.output && (technical || !last) && <p className="trace-station__output" {...scriptOf(step.output)}>{technical ? step.output : cut(readable(step.output), 110)}</p>}
        </motion.div>
        {step.rejected && <CutThread reason={step.rejected} clock={clock} at={beats.work.to} />}
        {technical && <motion.div style={{ opacity: landed }}><Technical step={step} /></motion.div>}
      </div>
    </li>
  )
}
