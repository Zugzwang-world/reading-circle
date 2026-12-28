// Looking after the thread: try tomorrow now, a reminder, a copy to keep, and starting over.
import { useRef, useState } from 'react'
import { DAY, moveClockOneDay, toLine } from '../../engine/notices'
import { go, routes } from '../../engine/router'
import { getReader, setSetting, startOver, useReader } from '../../engine/store'
import { forgetPages } from '../../offline/pages'
import { broughtBook, currentBook } from '../../engine/left-off'
import { takeBack, useMyCopies } from '../../engine/my-voice'
import { forgetOffers } from '../../engine/next-book'
import { forgetTogether, useTogether } from '../../engine/together'
import { forgetUnsent } from '../../engine/unsent'
import { getSection } from '../../books'
import { Button, Sheet } from '../../ui/parts'
import RemindMe from '../../ui/notices/RemindMe'
import { cancelReminder } from '../../ui/notices/reminderClock'
import { saveText } from './knots'
import type { AnyKnot } from './knots'
import { dayInWords, say } from '../../engine/words'

export default function Care({ knots }: { knots: AnyKnot[] }) {
  const ahead = useReader((s) => s.simulatedDays)
  const words = useReader((s) => s.words)
  const last = useReader((s) => s.lastPlace)
  const copies = useMyCopies()
  const notes = useTogether((k) => k.sent.length + k.arrived.length)
  const place = last && getSection(last.bookId, last.sectionId)
  const [nothing, setNothing] = useState(false)
  const [asking, setAsking] = useState(false)

  const leaving = useRef(false)
  const tomorrow = () => {
    if (leaving.current) return // a double tap is still one day
    const at = moveClockOneDay()
    const shelf = currentBook(getReader()), brought = broughtBook(getReader())
    if (!at && !shelf && !brought) return setNothing(true)
    leaving.current = true
    // Stopped inside the text: the return is laid over that page. Stopped anywhere else, coming back is the shelf,
    // with where they got to on it and a note on the thread.
    if (at?.line && !brought && (!shelf || shelf === at.book)) go(toLine(at.book.id, at.section.id, at.line.id))
    else go(routes.shelf)
  }
  const today = () => { setSetting({ simulatedDays: 0, lastSeenAt: Date.now() }); setNothing(false) }

  return (
    <section className="care">
      <div className="care-part">
        <h2>{say('See what tomorrow looks like')}</h2>
        <p>{say("This moves the app's clock one day ahead, on this device only, so you can feel what coming back is like without waiting.")}</p>
        <div className="care-actions">
          <Button tone="quiet" onClick={tomorrow}>{say('Skip to tomorrow')}</Button>
          {ahead > 0 && <Button tone="ghost" onClick={today}>{say('Go back to today')}</Button>}
        </div>
        {ahead > 0 && <p className="care-small">{say(ahead === 1 ? 'The clock is {n} day ahead. It would be {day}.' : 'The clock is {n} days ahead. It would be {day}.', { n: ahead, day: dayInWords(Date.now() + ahead * DAY, { weekday: 'long', day: 'numeric', month: 'long' }) })}</p>}
        {nothing && <p className="care-small" role="status">{say('No section is half read, so there is no line to pick up. Stop partway through one and try this again.')}</p>}
      </div>
      {place && (
        <div className="care-part">
          <h2>{say('A reminder, if you want one')}</h2>
          <RemindMe book={place.book} section={place.section} body={say('You were reading {section}.', { section: say(place.section.title) })} />
        </div>
      )}
      <div className="care-part">
        <h2>{say('This is only on your device')}</h2>
        <p>{say('Your thread is kept in this browser. If you clear it the thread is gone, so save a copy if you want to keep it.')}</p>
        <div className="care-actions">
          {(knots.length > 0 || words.length > 0) && <Button tone="quiet" onClick={() => saveText(knots, words)}>{say('Save it as a text file')}</Button>}
          <Button tone="ghost" onClick={() => setAsking(true)}>{say('Start over')}</Button>
        </div>
      </div>
      <Sheet open={asking} onClose={() => setAsking(false)} title={say('Start over?')}>
        <div className="care-ask">
          <p>{say('This deletes everything you said, the words you kept, your places and your finished cloths from this device. It cannot be undone.')}</p>
          {notes > 0 && <p>{say('The notes you left and the notes left for you go from here too. Whoever has a link of yours can still open it.')}</p>}
          {copies.length > 0 && <p>{say('The copy of your voice at Sarvam is deleted too. From then on the app’s voice reads the notes you sent.')}</p>}
          <div className="care-actions">
            <Button tone="main" onClick={() => setAsking(false)}>{say('Keep my thread')}</Button>
            <Button tone="quiet" onClick={() => { cancelReminder(); startOver(); forgetTogether(); void takeBack(); forgetUnsent(); forgetOffers(); forgetPages(); setAsking(false); go(routes.shelf) }}>{say('Delete everything')}</Button>
          </div>
        </div>
      </Sheet>
    </section>
  )
}
