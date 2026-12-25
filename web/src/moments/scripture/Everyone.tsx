// What the woven verse shows, said plainly: the words many readers lean on, and the ones only this reader did.
import { compareReadings, type Reading } from './lean'

const list = (texts: string[]) => texts.map((t) => `“${t.replace(/[.,;:]+$/, '')}”`).join(' and ')

export default function Everyone({ readings, texts }: { readings: Reading[]; texts: string[] }) {
  const { counts, most, readers, onlyMine } = compareReadings(readings)
  const shared = texts.filter((_, i) => counts[i] === most && most > 1)
  const alone = texts.filter((_, i) => onlyMine[i])
  const untouched = texts.filter((_, i) => counts[i] === 0)
  return (
    <div className="everyone">
      <h2>Every reading at once</h2>
      {shared.length > 0 && <p>{most === readers ? `All ${readers} of you` : `${most} of ${readers} readers`} lean on {list(shared.slice(0, 2))}.</p>}
      {alone.length > 0 && <p className="everyone-mine">Only you leaned on {list(alone.slice(0, 2))}.</p>}
      {alone.length === 0 && shared.length > 0 && <p className="everyone-mine">Someone leaned on your words before you did.</p>}
      {untouched.length > 0 && untouched.length < 3 && <p>Nobody here leaned on {list(untouched)}.</p>}
      <p className="everyone-key">The bright thread is yours. The others run from the oldest reader to the newest, left to right.</p>
    </div>
  )
}
