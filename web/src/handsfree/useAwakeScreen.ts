// Keeps the screen on while the phone lies on the table. The browser lets go whenever the page is hidden, so it is asked again.
import { useEffect } from 'react'

export function useAwakeScreen(on: boolean) {
  useEffect(() => {
    if (!on || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | undefined
    let gone = false
    const ask = () => {
      if (document.visibilityState !== 'visible') return
      navigator.wakeLock.request('screen').then((l) => { if (gone) void l.release(); else lock = l }, () => {})
    }
    ask()
    document.addEventListener('visibilitychange', ask)
    return () => { gone = true; document.removeEventListener('visibilitychange', ask); void lock?.release() }
  }, [on])
}
