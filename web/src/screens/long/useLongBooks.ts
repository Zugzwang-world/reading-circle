// The words of a whole book are fetched before any screen that reads them is drawn: the book in the address,
// and any whole book the reader has left something in, since the shelf, My thread and the notices quote its lines.
import { useEffect, useState } from 'react'
import { hasText, isLong, loadText } from '../../books/long/load'
import { useReader, type ReaderState } from '../../engine/store'
import { bookOfPacked, useTogether } from '../../engine/together'

const touchedBy = (s: ReaderState) =>
  [...new Set([...Object.keys(s.progress), ...s.thoughts.map((t) => t.bookId), ...s.bookmarks.map((b) => b.bookId), ...s.words.map((w) => w.bookId), s.lastPlace?.bookId ?? ''])].filter(isLong).join(' ')

export function useLongBooks([name, id = '']: string[]): 'ready' | 'waiting' | 'failed' {
  const inAddress = name === 'book' || name === 'read' || name === 'handsfree' || name === 'circle' ? id : name === 'note' ? bookOfPacked(id) : undefined
  const touched = useReader(touchedBy)
  const noted = useTogether((kept) => [...kept.arrived, ...kept.sent].map((n) => n.bookId).filter(isLong).join(' '))
  const wanted = [...new Set([inAddress ?? '', ...touched.split(' '), ...noted.split(' ')])].filter((book) => book && !hasText(book))
  const [failed, setFailed] = useState<string[]>([])
  const [, arrived] = useState(0)
  const list = wanted.join(' ')
  useEffect(() => {
    for (const book of list.split(' ').filter(Boolean)) loadText(book).then(() => arrived((n) => n + 1), () => setFailed((f) => [...f, book]))
  }, [list])
  // Only the book asked for can stop the screen. Another that did not come leaves its quoted lines out.
  if (inAddress && !hasText(inAddress) && failed.includes(inAddress)) return 'failed'
  return wanted.some((book) => !failed.includes(book)) ? 'waiting' : 'ready'
}
