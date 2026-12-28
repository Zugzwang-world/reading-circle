// The quiet way to the host for someone who has not finished a book: one line with a knot, beside the sample circle.
import { routes } from '../../../engine/router'
import { hasPart } from '../../../engine/parts'
import { say } from '../../../engine/words'
import { Knot } from '../../../thread'
import './MeetHost.css'

export function MeetHost({ onGo }: { onGo?: () => void }) {
  if (!hasPart('host')) return null
  return (
    <a className="MeetHost" href={`#${routes.host}`} onClick={onGo}>
      <svg width="44" height="30" viewBox="-22 -15 44 30" aria-hidden="true"><path d="M-22 4C-14 8 -8 2 0 3S16 8 22 2" /><Knot x={0} y={1} r={7.5} /></svg>
      <span>{say('Meet the host')}</span>
    </a>
  )
}
