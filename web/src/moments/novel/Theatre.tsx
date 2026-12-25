// The shadow theatre: a cotton cloth with a lamp behind it, the puppets on it, and a thread to pull for each one.
// The book's own cloth is the curtain. It lifts once, when the moment opens.
import { memo, useEffect, useRef, useState, type MouseEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Cloth, Knot } from '../../thread'
import { play } from '../../ui/sound'
import type { Book, Character } from '../../engine/types'
import type { Light } from './light'
import { backdropOf, quilt, type Place } from './places'
import { Rain, Scenery } from './Scenery'
import { placesFor, type Scene } from './staging'
import { swingTheLamp } from './swing'
import { OnFloor } from './Things'
import { Leathers, Puppet } from './Puppet'
import { say } from '../../engine/words'
import './Scenery.css'

type Pulls = { people: Character[]; picked: string | null; onTug: (id: string | null) => void; onPick: (id: string) => void }

export const Theatre = memo(function Theatre({ book, place, scene, light, swings, open, still, pulls }: {
  book: Book; place: Place; scene: Scene; light: Light; swings: number; open: boolean; still: boolean; pulls?: Pulls
}) {
  const { placed, floor, rolled, focus, beat } = scene
  const cloth = useRef<HTMLDivElement>(null)
  useEffect(() => { if (swings && !still && cloth.current) swingTheLamp(cloth.current) }, [swings, still])
  // A tap on a puppet is as good as a tap on its thread. The keyboard has the threads, which are buttons.
  const tapped = (e: MouseEvent<HTMLElement>) => {
    const box = e.currentTarget.querySelector('.novel-stage')!.getBoundingClientRect()
    const x = 300 + (e.clientX - box.left - box.width / 2) / Math.min(box.width / 600, box.height / 520)
    const away = placesFor(pulls!.people.length).map((at) => Math.abs(at - x))
    const nearest = away.indexOf(Math.min(...away))
    if (away[nearest] < 75) pulls!.onPick(pulls!.people[nearest].id)
  }
  const size = placed.length > 3 ? 0.86 : placed.length === 3 ? 1.02 : 1.2
  return (
    <div className="novel-theatre">
      <div className="novel-cloth" ref={cloth} onClick={pulls && tapped} data-tap={pulls ? '' : undefined}>
        <div className="novel-breath">
        <div className="novel-lamp"><div className="novel-light" /></div>
        <Scenery at={place.at} sheet="back" focus={focus} still={still} />
        <Scenery at={place.at} sheet="middle" focus={focus} still={still} />
        <AnimatePresence initial={false}>
          <motion.div key={light} className="novel-tint" data-light={light} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: still ? 0 : 1.3 }} />
        </AnimatePresence>
        <AnimatePresence initial={false}>{light === 'rain' && <Rain key="rain" beat={beat} still={still} />}</AnimatePresence>
        <div className="novel-flare" />
        <div className="novel-sway">
        <svg className="novel-stage" data-few={(placed.length < 3 && !pulls) || undefined} viewBox="0 0 600 520" preserveAspectRatio="xMidYMax meet" role="img"
          aria-label={`${say('Shadow puppets of {names}', { names: placed.filter((p) => !p.away).map((p) => say(p.actor.name)).join(', ') })}. ${say('Behind them, {place}.', { place: say(backdropOf(place.at).name) })}`}>
          <Leathers />
          <OnFloor what={floor} rolled={rolled} still={still} />
          {/* Whoever stands back is drawn first, so the one in front overlaps them. */}
          {[...placed].sort((a, b) => Number(b.far || b.seat === 'bed') - Number(a.far || a.seat === 'bed')).map(({ actor, away: _away, ...where }) => (
            <g key={actor.id}><Puppet look={actor.look} {...where} size={size} still={still} />{where.seat === 'bed' && quilt}</g>
          ))}
        </svg>
        </div>
        <Scenery at={place.at} sheet="front" focus={focus} still={still} />
        <div className="novel-weave" />
        </div>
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
  const name = say(person.name)
  // With four strings a column is narrow, so a name with a very long word in it is set narrower, never cut off.
  const long = name.split(' ').some((word) => word.length > 10)
  const pick = () => { setTugging(false); onTug(null); onPick(person.id) }
  return (
    <div className="novel-pull" style={{ left: `${left}%` }}>
      <motion.button type="button" aria-pressed={chosen} data-dim={(picked !== null && !chosen) || undefined}
        drag={still ? false : 'y'} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.45 }}
        dragTransition={{ bounceStiffness: 420, bounceDamping: 11 }}
        onDrag={(_, info) => { if (!tugging && info.offset.y > 12) { setTugging(true); onTug(person.id); play('tug') } }}
        onDragEnd={(_, info) => (info.offset.y > 30 ? pick() : (setTugging(false), onTug(null)))}
        onClick={pick}>
        <span className="novel-pull-thread" data-thread="" data-thread-behind=".novel-cloth" aria-hidden />
        <svg className="novel-pull-knot" viewBox="-20 -20 40 40" aria-hidden><Knot x={0} y={0} r={chosen ? 13 : 10} tied={chosen} /></svg>
        <strong data-long={long || undefined}>{name}</strong>
        <span className="novel-pull-who">{say(person.who)}</span>
      </motion.button>
    </div>
  )
}
