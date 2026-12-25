// "Remind me at ...": shown only where the reader has chosen to stop.
import { useId, useState } from 'react'
import { Button } from '../parts'
import { cancelReminder, setReminder, useReminder } from './reminderClock'
import type { About } from './reminderClock'
import './RemindMe.css'

const clockOf = (at: number) => new Date(at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })

export default function RemindMe({ about }: { about: About }) {
  const set = useReminder()
  const [clock, setClock] = useState('21:00')
  const id = useId()
  if (set) {
    const day = new Date(set.at).getDate() === new Date().getDate() ? 'today' : 'tomorrow'
    return (
      <div className="reminder" role="status">
        <p>{set.silent ? 'Your browser said no to notifications, so the thread in the corner will tug instead' : 'You will get a reminder'} at {clockOf(set.at)} {day}, if this tab is still open.</p>
        <Button tone="ghost" onClick={cancelReminder}>Take it back</Button>
      </div>
    )
  }
  return (
    <form className="reminder" onSubmit={(e) => { e.preventDefault(); void setReminder(clock, about) }}>
      <label htmlFor={id}>Remind me at</label>
      <input id={id} type="time" value={clock} required onChange={(e) => setClock(e.target.value)} />
      <Button tone="quiet" type="submit">Set it</Button>
      <p className="reminder-truth">This only works while Reading Circle is open in a tab. If you close it there is no reminder, and your place is still kept.</p>
    </form>
  )
}
