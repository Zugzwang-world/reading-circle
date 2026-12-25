// "Remind me at ...": shown only where the reader has chosen to stop.
import { useId, useState } from 'react'
import { Button } from '../parts'
import { cancelReminder, setReminder, useReminder } from './reminderClock'
import type { About } from './reminderClock'
import './RemindMe.css'
import { say, wordsLang } from '../../engine/words'

const clockOf = (at: number) => new Date(at).toLocaleTimeString(wordsLang(), { hour: 'numeric', minute: '2-digit' })

export default function RemindMe({ about }: { about: About }) {
  const set = useReminder()
  const [clock, setClock] = useState('21:00')
  const id = useId()
  if (set) {
    const today = new Date(set.at).getDate() === new Date().getDate()
    const promise = set.silent
      ? today ? 'Your browser said no to notifications, so the thread in the corner will tug instead at {time} today, if this tab is still open.' : 'Your browser said no to notifications, so the thread in the corner will tug instead at {time} tomorrow, if this tab is still open.'
      : today ? 'You will get a reminder at {time} today, if this tab is still open.' : 'You will get a reminder at {time} tomorrow, if this tab is still open.'
    return (
      <div className="reminder" role="status">
        <p>{say(promise, { time: clockOf(set.at) })}</p>
        <Button tone="ghost" onClick={cancelReminder}>{say('Take it back')}</Button>
      </div>
    )
  }
  return (
    <form className="reminder" onSubmit={(e) => { e.preventDefault(); void setReminder(clock, about) }}>
      <label htmlFor={id}>{say('Remind me at')}</label>
      <input id={id} type="time" value={clock} required onChange={(e) => setClock(e.target.value)} />
      <Button tone="quiet" type="submit">{say('Set it')}</Button>
      <p className="reminder-truth">{say('This only works while Reading Circle is open in a tab. If you close it there is no reminder, and your place is still kept.')}</p>
    </form>
  )
}
