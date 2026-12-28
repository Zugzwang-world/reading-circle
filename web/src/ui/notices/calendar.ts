// A reminder as a calendar file (RFC 5545), made on this device. A web page can only remind while it is open;
// the reader's own calendar can do it when the page is closed, and we never learn that there is one.

export type Entry = {
  id: string // the same book at the same time is the same entry, so opening the file twice doesn't remind twice
  title: string
  words: string
  link: string
  at: number
  minutes: number
  days?: number // once a day, this many times
}

const two = (n: number) => String(n).padStart(2, '0')
// No time zone on purpose: nine in the evening stays nine in the evening wherever the reader travels.
const onTheirClock = (at: number) => { const d = new Date(at); return `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}T${two(d.getHours())}${two(d.getMinutes())}00` }
const plain = (words: string) => words.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/[,;]/g, '\\$&')

/** The format allows 75 bytes in a line. A longer one goes on in the next, after a space. */
function fold(line: string): string {
  let out = '', room = 75
  for (const sign of line) {
    const bytes = new TextEncoder().encode(sign).length
    if (bytes > room) { out += '\r\n '; room = 74 }
    out += sign; room -= bytes
  }
  return out
}

export function calendarFile({ id, title, words, link, at, minutes, days }: Entry, made = Date.now()): string {
  const start = onTheirClock(at)
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Reading Circle//EN', 'BEGIN:VEVENT',
    `UID:${id}-${start}@reading-circle`, `DTSTAMP:${new Date(made).toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART:${start}`, `DTEND:${onTheirClock(at + Math.max(minutes, 5) * 60_000)}`, // some calendars refuse an entry that takes no time
    ...(days && days > 1 ? [`RRULE:FREQ=DAILY;COUNT=${days}`] : []),
    `SUMMARY:${plain(title)}`, `DESCRIPTION:${plain(`${words}\n${link}`)}`, `URL:${link}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0S', `DESCRIPTION:${plain(title)}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].map(fold).join('\r\n')
}

export function saveCalendarFile(entry: Entry) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([calendarFile(entry)], { type: 'text/calendar;charset=utf-8' }))
  link.download = `${entry.id}.ics`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
}
