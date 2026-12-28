// A very small router on the address's hash, so the app works from any folder and the back button behaves.
import { useSyncExternalStore } from 'react'

export type Route = { path: string[]; params: URLSearchParams }
const parse = (): Route => {
  const [path, query] = (location.hash.replace(/^#\/?/, '') || '').split('?')
  return { path: path.split('/').filter(Boolean), params: new URLSearchParams(query) }
}
let current = parse()
addEventListener('hashchange', () => { current = parse() })
export const useRoute = (): Route =>
  useSyncExternalStore((l) => (addEventListener('hashchange', l), () => removeEventListener('hashchange', l)), () => current)

// The address as it is this moment, for code that runs before the next render.
export const routeNow = parse
export const go = (to: string) => { location.hash = to.startsWith('/') ? to : `/${to}` }
// Name the page we are already on more exactly, without adding a step for the back button.
export const rename = (to: string) => { history.replaceState(history.state, '', `#${to}`); dispatchEvent(new Event('hashchange')) }
export const routes = {
  shelf: '/', book: (id: string) => `/book/${id}`, read: (id: string, section: string) => `/read/${id}/${section}`,
  handsFree: (id: string, section: string) => `/handsfree/${id}/${section}`,
  thread: '/thread', words: '/words', own: (id = 'new') => `/own/${id}`, note: (packed: string) => `/note/${packed}`, circle: (book: string, packed: string) => `/circle/${book}/${packed}`,
  host: '/host', // the sample circle's talk with the host, for someone who has not finished a book yet
}
