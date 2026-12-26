// The way on: the next section with its own first line as the reason, and an honest place to stop.
import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { drawnIn, say, sayWith } from '../../engine/words'
import type { Book, Section } from '../../engine/types'
import { placeInChapter } from '../../books/long/chapters'
import Land from '../../land/Land'
import { howFar } from '../../land/how-far'
import { useReader } from '../../engine/store'
import { inQuotes } from '../../engine/notices'
import { go, routes } from '../../engine/router'
import { Knot, ThreadPath } from '../../thread'
import { Button } from '../../ui/parts'
import { play } from '../../ui/sound'
import RemindMe from '../../ui/notices/RemindMe'

export default function NextUp({ book, next }: { book: Book; next: Section }) {
  const [stopping, setStopping] = useState(false)
  const first = next.paragraphs[0]?.lines[0]?.text ?? ''
  const about = { title: say(next.title), minutes: say(next.minutes === 1 ? '1 minute' : '{n} minutes', { n: next.minutes }) }

  if (stopping) {
    return (
      <section className="nextUp" aria-live="polite">
        <Loose />
        <h2 className="nextUp-title">{say('Your place is kept')}</h2>
        <p className="nextUp-why">{say('Next time you start at {title}. It takes about {minutes}.', about)}</p>
        <RemindMe about={{ title: say(book.title), body: say('{title} is next. It takes about {minutes}.', about), to: routes.read(book.id, next.id) }} />
        <div className="nextUp-actions">
          <Button tone="main" onClick={() => go(routes.shelf)}>{say('Back to the shelf')}</Button>
          <Button tone="ghost" onClick={() => setStopping(false)}>{say('Read on after all')}</Button>
        </div>
      </section>
    )
  }
  return (
    <section className="nextUp">
      <Arriving book={book} next={next} title={say('Next, {title}', about)} />
      {first && <p className="nextUp-why">{sayWith('It opens: {line}', { line: <span lang={drawnIn(first, book.language)}>“{inQuotes(say(first), 120)}”</span> })}</p>}
      <div className="nextUp-actions">
        <Button tone="main" onClick={() => { play('page'); go(routes.read(book.id, next.id)) }}>{say('Read {title}', about)}</Button>
        <Button tone="quiet" onClick={() => setStopping(true)}>{say('Stop here for today')}</Button>
      </div>
      <p className="nextUp-stop">{say('The next section takes about {minutes}. If that is more than you have now, the end of a section is a good place to stop.', about)}</p>
    </section>
  )
}

// The train comes into the next stop. Outside it is a little lighter than it was, by one section of this book,
// and the name of the stop stands on a yellow board, as at every railway station in India.
const COMING_IN = 2.4 // seconds
function Arriving({ book, next, title }: { book: Book; next: Section; title: string }) {
  const still = useReducedMotion()
  const progress = useReader((s) => s.progress[book.id])
  const now = howFar(book, progress), one = 1 / book.sections.length
  const [there, setThere] = useState(!!still)
  useEffect(() => setThere(true), [])
  const stop = book.sections.indexOf(next), at = placeInChapter(book, next)
  return (
    <div className="arriving">
      <Land className="arriving-land" kind={book.kind} done={there ? now : Math.max(0, now - one)} travel={(there ? stop : stop - 1) * 1.6} seconds={COMING_IN} horizon={0.6} />
      <motion.h2 className="arriving-board" initial={still ? false : { x: '105%' }} animate={{ x: 0 }} transition={{ duration: COMING_IN, ease: [0.4, 0, 0.1, 1] }}>
        <small>{at ? say('Chapter {c}, part {p} of {all}', { c: at.chapter.number, p: at.part, all: at.chapter.sections.length }) : say('Section {n} of {all}', { n: stop + 1, all: book.sections.length })}</small>
        <span>{title}</span>
      </motion.h2>
    </div>
  )
}

// The thread comes out of the cloth and waits as an open loop, because the next knot is not tied yet.
function Loose() {
  return (
    <svg className="nextUp-loose" width="28" height="28" aria-hidden>
      <ThreadPath d="M14 -120 C20 -70 8 -26 14 20" width={3.4} />
      <Knot x={14} y={18} r={8.5} tied={false} />
    </svg>
  )
}
