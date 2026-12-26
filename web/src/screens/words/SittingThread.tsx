// The sitting as a short thread with a knot for each word reached. A loop waits open; a word they had is pulled tight,
// and one they did not have stays a loose loop.
import { Knot } from '../../thread'

export default function SittingThread({ knots }: { knots: (boolean | undefined)[] }) {
  return (
    <svg className="words-thread" aria-hidden="true">
      <line x1="0" x2="100%" y1="50%" y2="50%" />
      {knots.map((tied, i) => (
        <svg key={i} x={`${((i + 0.5) / knots.length) * 100}%`} y="50%" overflow="visible">
          {tied !== undefined && <Knot x={0} y={0} r={7.5} tied={tied} />}
        </svg>
      ))}
    </svg>
  )
}
