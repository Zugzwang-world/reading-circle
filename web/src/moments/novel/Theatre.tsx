// The shadow theatre: a cotton cloth with a lamp behind it, the puppets on it, and a thread to pull for each one.
// The book's own cloth is the curtain. It lifts once, when the moment opens.
import { memo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Cloth, Knot } from '../../thread'
import { play } from '../../ui/sound'
import type { Book, Character } from '../../engine/types'
import type { Mood } from './cast'
import { placesFor, type Placed } from './staging'
import { Leathers, Puppet } from './Puppet'
import { say } from '../../engine/words'

type Pulls = { people: Character[]; picked: string | null; onTug: (id: string | null) => void; onPick: (id: string) => void }

export const Theatre = memo(function Theatre({ book, placed, mood, open, still, pulls }: {
  book: Book; placed: Placed[]; mood: Mood; open: boolean; still: boolean; pulls?: Pulls
}) {
  const size = placed.length > 3 ? 0.86 : placed.length === 3 ? 1.02 : 1.2
  return (
    <div className="novel-theatre">
      <div className="novel-cloth" data-mood={mood}>
        <div className="novel-light" />
        <div className="novel-light novel-light-soft" />
        <div className="novel-light novel-light-storm" />
        <div className="novel-light novel-light-strange" />
        <svg className="novel-stage" data-few={(placed.length < 3 && !pulls) || undefined} viewBox="0 0 600 520" preserveAspectRatio="xMidYMax meet" role="img"
          aria-label={say('Shadow puppets of {names}', { names: placed.map((p) => p.actor.name).join(', ') })}>
          <Leathers />
          {/* Whoever stands back is drawn first, so the one in front overlaps them. */}
          {[...placed].sort((a, b) => Number(b.far) - Number(a.far)).map(({ actor, ...where }) => (
            <Puppet key={actor.id} look={actor.look} {...where} size={size} still={still} />
          ))}
        </svg>
        <div className="novel-weave" />
        <motion.div className="novel-curtain" initial={still ? false : { y: '0%' }} animate={{ y: open ? '-94%' : '0%' }}
          transition={still ? { duration: 0 } : { type: 'spring', stiffness: 38, damping: 12 }}>
          <Cloth seed={book.id} kind={book.kind} />
        </motion.div>
      </div>
      <AnimatePresence initial={false}>
        {pulls && (
          <motion.div key="pulls" className="novel-pulls" data-count={pulls.people.length} exit={{ opacity: 0, y: -24 }} transition={{ duration: 0.3 }}>
            {pulls.people.map((person, i) => (
              <Pull key={person.id} person={person} left={placesFor(pulls.people.length)[i] / 6} still={still} {...pulls} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
})

// Pull it down or simply tap it. Either way the puppet comes forward.
function Pull({ person, left, picked, onTug, onPick, still }: Pulls & { person: Character; left: number; still: boolean }) {
  const [tugging, setTugging] = useState(false)
  const chosen = picked === person.id
  const pick = () => { setTugging(false); onTug(null); onPick(person.id) }
  return (
    <div className="novel-pull" style={{ left: `${left}%` }}>
      <motion.button type="button" aria-pressed={chosen} data-dim={(picked !== null && !chosen) || undefined}
        drag={still ? false : 'y'} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.45 }}
        dragTransition={{ bounceStiffness: 420, bounceDamping: 11 }}
        onDrag={(_, info) => { if (!tugging && info.offset.y > 12) { setTugging(true); onTug(person.id); play('tug') } }}
        onDragEnd={(_, info) => (info.offset.y > 30 ? pick() : (setTugging(false), onTug(null)))}
        onClick={pick}>
        <span className="novel-pull-thread" aria-hidden />
        <svg className="novel-pull-knot" viewBox="-20 -20 40 40" aria-hidden><Knot x={0} y={0} r={chosen ? 13 : 10} tied={chosen} /></svg>
        <strong>{person.name}</strong>
        <span className="novel-pull-who">{person.who}</span>
      </motion.button>
    </div>
  )
}
