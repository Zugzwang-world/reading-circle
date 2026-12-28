// The reminder as a calendar file: what a calendar needs to read it, whatever the language of the book.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { calendarFile } from '../src/ui/notices/calendar'

const at = new Date(2026, 11, 28, 21, 0).getTime()
const entry = { id: 'idgah-s2', title: 'आगे पढ़िए: ईदगाह', words: 'मेले की ओर, फिर घर; दो मिनट', link: 'https://example.org/#/read/idgah/s2', at, minutes: 2 }
const unfold = (file: string) => file.replace(/\r\n /g, '').split('\r\n')

test('every line fits in 75 bytes and ends as the format asks, in Hindi too', () => {
  const file = calendarFile({ ...entry, words: entry.words.repeat(9) })
  for (const line of file.split('\r\n')) assert.ok(new TextEncoder().encode(line).length <= 75, line)
  assert.ok(file.endsWith('END:VCALENDAR\r\n') && !/[^\r]\n/.test(file))
  assert.ok(unfold(file).some((l) => l.startsWith(`DESCRIPTION:${'मेले की ओर\\, फिर घर\\; दो मिनट'.repeat(9)}\\nhttps://`)))
})

test('it is at that hour on the reader’s own clock, takes some time, and comes once', () => {
  const lines = unfold(calendarFile(entry))
  assert.ok(lines.includes('DTSTART:20261228T210000') && lines.includes('DTEND:20261228T210500'))
  assert.ok(!lines.some((l) => l.startsWith('RRULE')) && lines.includes(`URL:${entry.link}`))
})

test('a section a day comes as many times as there are sections left, and the same choice twice is one entry', () => {
  assert.ok(unfold(calendarFile({ ...entry, days: 12 })).includes('RRULE:FREQ=DAILY;COUNT=12'))
  const uid = (made: number) => unfold(calendarFile(entry, made)).find((l) => l.startsWith('UID:'))
  assert.equal(uid(1), uid(2))
})
