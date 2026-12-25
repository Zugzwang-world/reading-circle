// Looking after the thread: try tomorrow now, a reminder, a copy to keep, and starting over.
import { useState } from 'react'
import { DAY, moveClockOneDay, toLine } from '../../engine/notices'
import { go, routes } from '../../engine/router'
import { setSetting, startOver, useReader } from '../../engine/store'
import { getSection } from '../../books'
import { Button, Sheet } from '../../ui/parts'
import RemindMe from '../../ui/notices/RemindMe'
import { cancelReminder } from '../../ui/notices/reminderClock'
import { saveText } from './knots'
import type { AnyKnot } from './knots'

export default function Care({ knots }: { knots: AnyKnot[] }) {
  const ahead = useReader((s) => s.simulatedDays)
  const last = useReader((s) => s.lastPlace)
  const place = last && getSection(last.bookId, last.sectionId)
  const [nothing, setNothing] = useState(false)
  const [asking, setAsking] = useState(false)

  const tomorrow = () => {
    const half = moveClockOneDay()
    if (half) go(toLine(half.book.id, half.section.id, half.line.id))
    else setNothing(true)
  }
  const today = () => { setSetting({ simulatedDays: 0, lastSeenAt: Date.now() }); setNothing(false) }

  return (
    <section className="care">
      <div className="care-part">
        <h2>See what tomorrow looks like</h2>
        <p>This moves the app's clock one day ahead, on this device only, so you can feel what coming back is like without waiting.</p>
        <div className="care-actions">
          <Button tone="quiet" onClick={tomorrow}>Skip to tomorrow</Button>
          {ahead > 0 && <Button tone="ghost" onClick={today}>Go back to today</Button>}
        </div>
        {ahead > 0 && <p className="care-small">The clock is {ahead} {ahead === 1 ? 'day' : 'days'} ahead. It would be {new Date(Date.now() + ahead * DAY).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}.</p>}
        {nothing && <p className="care-small" role="status">No section is half read, so there is no line to pick up. Stop partway through one and try this again.</p>}
      </div>
      {place && (
        <div className="care-part">
          <h2>A reminder, if you want one</h2>
          <RemindMe about={{ title: place.book.title, body: `You were reading ${place.section.title}.`, to: routes.read(place.book.id, place.section.id) }} />
        </div>
      )}
      <div className="care-part">
        <h2>This is only on your device</h2>
        <p>Nobody else can see your thread. If you clear this browser it is gone, so save a copy if you want to keep it.</p>
        <div className="care-actions">
          {knots.length > 0 && <Button tone="quiet" onClick={() => saveText(knots)}>Save it as a text file</Button>}
          <Button tone="ghost" onClick={() => setAsking(true)}>Start over</Button>
        </div>
      </div>
      <Sheet open={asking} onClose={() => setAsking(false)} title="Start over?">
        <div className="care-ask">
          <p>This deletes everything you said, your places and your finished cloths from this device. It cannot be undone.</p>
          <div className="care-actions">
            <Button tone="main" onClick={() => setAsking(false)}>Keep my thread</Button>
            <Button tone="quiet" onClick={() => { cancelReminder(); startOver(); setAsking(false); go(routes.shelf) }}>Delete everything</Button>
          </div>
        </div>
      </Sheet>
    </section>
  )
}
