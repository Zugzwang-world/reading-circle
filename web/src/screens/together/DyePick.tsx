// The colour of a reader's thread and knots, as the others will see it.
import { useId } from 'react'
import { dyes, type Dye } from '../../engine/together'
import { say } from '../../engine/words'
import { Knot } from '../../thread'
import './DyePick.css'

export function DyePick({ dye, onPick }: { dye: Dye; onPick: (d: Dye) => void }) {
  const id = useId()
  return (
    <fieldset className="DyePick">
      <legend>{say('Your colour')}</legend>
      {dyes.map((d) => (
        <label key={d} data-dye={d}>
          <input type="radio" name={id} checked={dye === d} onChange={() => onPick(d)} />
          <svg width="32" height="28" viewBox="-16 -14 32 28" aria-hidden="true"><Knot x={0} y={0} r={10} color="var(--theirs)" /></svg>
          <span className="sr-only">{say({ madder: 'Red', teal: 'Blue green', lac: 'Pink', leaf: 'Green' }[d])}</span>
        </label>
      ))}
    </fieldset>
  )
}
