// Said on the shelf while there is no connection: what still opens, so that nobody has to find out by tapping.
import { say } from '../../engine/words'
import { Bead } from '../../thread'
import './Asleep.css'

/** midway: they are in the middle of a book, and that one is here. */
export default function CutOff({ midway = false }: { midway?: boolean }) {
  return (
    <div className="asleep" role="status">
      <p>
        <Bead state="idle" size={16} />
        <span>{say(midway
          ? 'No connection just now, but you can read on.'
          : 'No connection just now. The shorter books still open, and so does any long one you have opened here before.')}</span>
      </p>
    </div>
  )
}
