// What the woven verse shows, said plainly: the words many readers lean on, and the ones only this reader did.
import { compareReadings, type Reading } from './lean'
import { say } from '../../engine/words'

const list = (texts: string[]) => texts.map((t) => `“${t.replace(/[.,;:]+$/, '')}”`).reduce((first, second) => say('{first} and {second}', { first, second }))

export default function Everyone({ readings, texts }: { readings: Reading[]; texts: string[] }) {
  const { counts, most, readers, onlyMine, mineIsClear } = compareReadings(readings)
  const shared = texts.filter((_, i) => counts[i] === most && most > 1)
  const alone = texts.filter((_, i) => onlyMine[i])
  const untouched = texts.filter((_, i) => counts[i] === 0)
  return (
    <div className="everyone">
      <h2>{say('Every reading at once')}</h2>
      {shared.length > 0 && <p>{say(most < readers ? '{n} of {all} readers lean on {words}.' : readers === 2 ? 'Both of you lean on {words}.' : 'All {n} of you lean on {words}.', { n: most, all: readers, words: list(shared.slice(0, 2)) })}</p>}
      {alone.length > 0 && <p className="everyone-mine">{say('Only you leaned on {words}.', { words: list(alone.slice(0, 2)) })}</p>}
      {mineIsClear && alone.length === 0 && shared.length > 0 && <p className="everyone-mine">{say('Someone leaned on your words before you did.')}</p>}
      {untouched.length > 0 && untouched.length < 3 && <p>{say('Nobody here leaned on {words}.', { words: list(untouched) })}</p>}
      <p className="everyone-key">{say('The bright thread is yours. The others run from the oldest reader to the newest, left to right.')}</p>
    </div>
  )
}
