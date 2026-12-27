// Whether the device has a connection at all. "Yes" may still be a bad one; "no" is always true.
import { useSyncExternalStore } from 'react'

const subscribe = (changed: () => void) => {
  addEventListener('online', changed)
  addEventListener('offline', changed)
  return () => { removeEventListener('online', changed); removeEventListener('offline', changed) }
}
export const useConnected = () => useSyncExternalStore(subscribe, () => navigator.onLine)
