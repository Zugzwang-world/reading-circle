// The ways in to what a visitor would not come upon by themselves. Saying a note: one line near the start of a story,
// with the cloth already open. Talking a book over: the host, met on the sample circle without having finished a book.
import { useSarvam } from '../../engine/awake'
import { hasPart, type Part } from '../../engine/parts'
import { routes } from '../../engine/router'
import { say } from '../../engine/words'
import { Knot } from '../../thread'
import './WaysIn.css'

const A_LINE = `${routes.read('home-coming', 's1')}?note=p2.l5`

export const SayOnce = ({ onGo }: { onGo?: () => void }) =>
  <Way part="voice" to={A_LINE} name={say('Say it once.')} what={say('They hear you in their language.')} onGo={onGo} />

export const TalkOver = () =>
  <Way part="host" to={routes.host} name={say('Talk a book over.')} what={say('Start where readers differ.')} />

function Way({ part, to, name, what, onGo }: { part: Part; to: string; name: string; what: string; onGo?: () => void }) {
  const sarvam = useSarvam()
  if (!hasPart(part) || !sarvam) return null
  return (
    <a className="WayIn" href={`#${to}`} onClick={onGo}>
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><Knot x={11} y={11} r={6} tied /></svg>
      <span><b>{name}</b> {what}</span>
    </a>
  )
}
