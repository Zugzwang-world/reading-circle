// Decides when a note from someone else may open: only when the reader's eye, or the voice, has been over its line.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { goingTo, goTo, useTogether, type Arrived } from '../../engine/together'
import type { NumberedLine } from '../../engine/lines'
import type { Places } from '../../stages/read/usePlaces'
import { play } from '../../ui/sound'

type Props = {
  bookId: string
  sectionId: string
  lines: NumberedLine[]
  places: Places | null
  here: string // the line the eye or the voice is on
  atEnd: boolean
  voice: boolean
  busy: boolean // the reader has something else in hand
  tug: (lineId: string) => void // pulls the thread at a line
  onOpening: () => void // just before a note opens
}

export function useTheirNotes({ bookId, sectionId, lines, places, here, atEnd, voice, busy, tug, onOpening }: Props) {
  const arrived = useTogether((k) => k.arrived)
  const notes = useMemo(() => arrived.filter((n) => n.bookId === bookId && n.sectionId === sectionId), [arrived, bookId, sectionId])
  const allSent = useTogether((k) => k.sent)
  const sent = useMemo(() => allSent.filter((n) => n.bookId === bookId && n.sectionId === sectionId), [allSent, bookId, sectionId])
  const [open, setOpen] = useState<string | null>(null) // the note open on the page
  const [met, setMet] = useState<string[]>([]) // notes whose line has been reached, so their knot may show
  const [missed, setMissed] = useState<string | null>(null) // passed by quickly: the reader is told, not moved

  const nth = useMemo(() => new Map(lines.map((l, i) => [l.id, i])), [lines])
  const reached = atEnd && !voice ? lines.length - 1 : (nth.get(here) ?? 0)
  const next = notes.filter((n) => !n.openedAt && nth.get(n.lineId)! <= reached).sort((a, b) => nth.get(a.lineId)! - nth.get(b.lineId)! || a.day - b.day)[0]
  const onIt = !!next && nth.get(next.lineId) === reached && !atEnd

  const about = useRef(onOpening)
  about.current = onOpening
  const show = useCallback((note: Arrived) => {
    setMissed(null)
    setMet((m) => [...m, note.id])
    about.current()
    setOpen(note.id)
  }, [])

  // Someone already past the line asked to be taken to their note, so it opens as they get there.
  const settled = !!places?.settled
  useEffect(() => {
    const asked = notes.find((n) => n.id === goingTo())
    if (!asked || !settled) return
    const wait = setTimeout(() => { goTo(null); tug(asked.lineId); play('tug'); show(asked) }, 900)
    return () => clearTimeout(wait)
  }, [settled])

  useEffect(() => {
    if (goingTo() || !next || !places?.settled || open || busy) return
    const line = places.lines[next.lineId]
    const y = line.first + places.pageTop - scrollY
    const inView = y > 40 && y < innerHeight * 0.78
    // The knot appears and pulls at the thread as soon as the line is reached.
    const pull = setTimeout(() => {
      if (met.includes(next.id)) return
      setMet((m) => [...m, next.id])
      tug(next.lineId)
      play('tug')
    }, 380)
    // Then it waits for the line itself to be read. While the voice is on the line, it waits for the voice to finish it.
    const words = lines[nth.get(next.lineId)!].text.length
    const wait = onIt ? (voice ? 0 : Math.min(4200, 1300 + words * 22)) : 650
    const ready = wait ? setTimeout(() => (inView ? show(next) : setMissed(next.id)), wait) : 0
    return () => { clearTimeout(pull); clearTimeout(ready) }
  }, [next?.id, onIt, here, places?.settled, open, busy, voice])

  return {
    waiting: notes.filter((n) => !n.openedAt),
    knots: notes.filter((n) => n.openedAt || met.includes(n.id)),
    open: notes.find((n) => n.id === open),
    missed: notes.find((n) => n.id === missed && !n.openedAt),
    sent, show, close: useCallback(() => setOpen(null), []),
  }
}
