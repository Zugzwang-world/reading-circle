// The way in from the reading page: a small tab on the listening bar, for someone whose hands are about to be busy.
import { go, routeNow, routes } from '../engine/router'
import { say } from '../engine/words'
import { Icon } from '../ui/parts'
import './WayIn.css'

export default function WayIn({ line, onLeave }: { line: number; onLeave: () => void }) {
  const [, book, section = 's1'] = routeNow().path
  return (
    <button type="button" className="WayIn" onClick={() => { onLeave(); go(`${routes.handsFree(book, section)}?from=${line}`) }}>
      <Icon name="sound" size={20} />{say('Hands-free')}
    </button>
  )
}
