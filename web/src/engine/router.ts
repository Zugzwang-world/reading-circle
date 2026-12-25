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

export const go = (to: string) => { location.hash = to.startsWith('/') ? to : `/${to}` }
export const routes = {
  shelf: '/', book: (id: string) => `/book/${id}`, read: (id: string, section: string) => `/read/${id}/${section}`,
  thread: '/thread', own: (id = 'new') => `/own/${id}`,
}
