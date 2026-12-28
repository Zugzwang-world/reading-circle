// The address after the #: a page's name and, on some pages, a step or a book. Everything else is a stop of the ride.
import { useEffect, useState } from 'react'
export const PAGES = ['read', 'sarvam', 'fool', 'judges'] as const
export type PageName = (typeof PAGES)[number]
export const parse = (hash = location.hash): { page: PageName | null; rest: string } => { const [a, ...b] = hash.replace(/^#\/?/, '').split('/'); return { page: (PAGES as readonly string[]).includes(a) ? (a as PageName) : null, rest: b.join('/') } }
export function useRoute() {
  const [r, set] = useState(() => parse())
  useEffect(() => { const f = () => set(parse()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return r
}
/** Changes the step in the address without a new entry in the browser's history. */
export const stepTo = (page: PageName, rest: string) => history.replaceState(null, '', `#${page}${rest ? `/${rest}` : ''}`)
