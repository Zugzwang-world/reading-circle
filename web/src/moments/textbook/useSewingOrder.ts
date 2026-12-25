// When each thread starts, in seconds. The reader's own threads go in one at a time, slowly enough to follow.
// Everything stitched after that comes quickly, one close behind the other.
import { useRef } from 'react'

export function useSewingOrder(shown: string[], lit: string[]) {
  const starts = useRef(new Map<string, number>())
  const begun = useRef(false)
  const known = starts.current
  for (const id of [...known.keys()]) if (!shown.includes(id)) known.delete(id) // a loose thread can be sewn again
  const fresh = shown.filter((id) => !known.has(id))
  if (!fresh.length) return known
  const slow = begun.current || lit.length > 5 ? [] : fresh.filter((id) => lit.includes(id))
  slow.forEach((id, i) => known.set(id, 0.5 + i * 0.8))
  const after = slow.length ? 0.6 + slow.length * 0.8 : begun.current ? 0.1 : 0.5
  fresh.filter((id) => !slow.includes(id)).forEach((id, i) => known.set(id, after + i * 0.12))
  begun.current = true
  return known
}
