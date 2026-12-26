// A sitting opened when no word is waiting: it says so, and when the next one is.
import { now, type KeptWord } from '../../engine/store'
import { whenNext } from '../../engine/when-back'
import { say } from '../../engine/words'
import { placeOfWord } from '../../engine/words-place'
import WayBack from './WayBack'

export default function NothingWaiting({ words }: { words: KeptWord[] }) {
  const askable = words.filter(placeOfWord)
  return (
    <>
      <h1>{say('Nothing is waiting.')}</h1>
      <p className="words-next">{whenNext(askable, now()) ?? say(askable.length ? 'All the words you kept are resting.' : 'A word you keep while reading comes back here the next day.')}</p>
      <WayBack />
    </>
  )
}
