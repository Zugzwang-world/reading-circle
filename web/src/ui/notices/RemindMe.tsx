// "Remind me at ...": shown only where the reader has chosen to stop. Their own calendar does it best, because it works
// when the page is closed. The other way is kept for a computer where the tab stays open.
import { useEffect, useId, useState } from 'react'
import { sectionFinished } from '../../engine/left-off'
import { routes } from '../../engine/router'
import { useReader } from '../../engine/store'
import type { Book, Section } from '../../engine/types'
import { dayInWords, say, wordsLang } from '../../engine/words'
import { Button } from '../parts'
import { saveCalendarFile } from './calendar'
import { cancelReminder, nextTime, setReminder, useReminder } from './reminderClock'
import './RemindMe.css'

const DAY = 86_400_000, FIVE = 5 * 60_000
// Asked for the time in Hindi, one browser writes only अ, which can be read as either half of the day.
// So there the part of the day is said as people say it: शाम 7:30 बजे.
const clockOf = (at: number) => {
  const time = new Date(at), hour = time.getHours()
  if (wordsLang() === 'en-IN') return time.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }).toLowerCase()
  const clock = `${hour % 12 || 12}:${String(time.getMinutes()).padStart(2, '0')}`
  if (hour < 4 || hour >= 20) return say('{clock} at night', { clock })
  return hour < 12 ? say('{clock} in the morning', { clock }) : hour < 16 ? say('{clock} in the afternoon', { clock }) : say('{clock} in the evening', { clock })
}
const isToday = (at: number) => new Date(at).getDate() === new Date().getDate()
// Someone who reads at this hour is likely to have time for it at this hour tomorrow.
const thisHour = () => { const d = new Date(Math.floor(Date.now() / FIVE) * FIVE); return [d.getHours(), d.getMinutes()].map((n) => String(n).padStart(2, '0')).join(':') }

export default function RemindMe({ book, section, body }: { book: Book; section: Section; body: string }) {
  const set = useReminder()
  const progress = useReader((s) => s.progress[book.id])
  const [clock, setClock] = useState(thisHour)
  const [daily, setDaily] = useState(false)
  const [saved, setSaved] = useState(0) // the moment the last file was made for
  const [, look] = useState(0)
  // Drawn again every few seconds, so "today" and "tomorrow" stay true while the reader makes up their mind.
  useEffect(() => { const timer = setInterval(() => look((n) => n + 1), 5000); return () => clearInterval(timer) }, [])
  const id = useId()
  const left = book.sections.filter((s) => !sectionFinished(progress?.[s.id])).length
  const to = routes.read(book.id, section.id), title = say(book.title)

  if (set) {
    const today = isToday(set.at)
    const promise = set.silent
      ? today ? 'Notifications are off here, so the thread in the corner will tug instead at {time} today, if this tab is still open.' : 'Notifications are off here, so the thread in the corner will tug instead at {time} tomorrow, if this tab is still open.'
      : today ? 'You will get a reminder at {time} today, if this tab is still open.' : 'You will get a reminder at {time} tomorrow, if this tab is still open.'
    return (
      <div className="reminder" role="status">
        <p>{say(promise, { time: clockOf(set.at) })}</p>
        <Button tone="ghost" onClick={cancelReminder}>{say('Take it back')}</Button>
      </div>
    )
  }

  const at = clock ? nextTime(clock) : 0
  function toCalendar() {
    const at = nextTime(clock) // worked out as the button is pressed: the time on the screen may have just gone by
    // Day by day the link opens the book, which knows the place. A single entry opens its section.
    const link = `${location.origin}${location.pathname}#${daily ? routes.book(book.id) : to}`
    saveCalendarFile(daily
      ? { id: `${book.id}-daily`, title: say('Read on: {title}', { title }), words: say('One section today. The book opens where you stopped.'), link, at, minutes: section.minutes, days: left }
      : { id: `${book.id}-${section.id}`, title: say('Read on: {title}', { title }), words: body, link, at, minutes: section.minutes })
    setSaved(at)
  }
  const choice = (on: boolean, words: string, small: string, pick: () => void) => (
    <label><input type="radio" name={id} checked={on} onChange={() => { pick(); setSaved(0) }} /><span><b>{words}</b> {small}</span></label>
  )
  return (
    <form className="reminder" onSubmit={(e) => { e.preventDefault(); toCalendar() }}>
      <label htmlFor={`${id}-at`}>{say('Remind me at')}</label>
      <input id={`${id}-at`} type="time" value={clock} required onChange={(e) => { setClock(e.target.value); setSaved(0) }} />
      {!!at && <span className="reminder-day">{say(isToday(at) ? 'today' : 'tomorrow')}</span>}
      {left > 1 && !!at && (
        <fieldset className="reminder-how">
          <legend>{say('How often?')}</legend>
          {choice(!daily, say('Once'), say('For the next section.'), () => setDaily(false))}
          {choice(daily, say('A section a day'), say('You reach the last page on {day}.', { day: dayInWords(at + (left - 1) * DAY, { day: 'numeric', month: 'long', ...(left > 300 && { year: 'numeric' }) }) }), () => setDaily(true))}
        </fieldset>
      )}
      <div className="reminder-ways">
        <Button tone="quiet" type="submit">{say('Put it in my calendar')}</Button>
        <Button tone="ghost" type="button" onClick={(e) => { if (e.currentTarget.form?.reportValidity()) void setReminder(clock, { title, body, to }) }}>{say('Only in this tab')}</Button>
      </div>
      <p className="reminder-truth" role="status">{saved && saved === at
        ? say(isToday(at) ? 'The file is saved. Open it to put it in your calendar, for {time} today.' : 'The file is saved. Open it to put it in your calendar, for {time} tomorrow.', { time: clockOf(at) })
        : say('You get a small calendar file, made on this device and sent to nobody. It reminds you even when Reading Circle is closed.')}</p>
    </form>
  )
}
