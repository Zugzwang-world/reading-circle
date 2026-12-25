// Marks a screen while a phone keyboard covers part of it, and tells the styles how much can still be seen (--seen).
// Read from what is visible and not from the focus, so nothing moves under a finger that is about to press a button.
import { useEffect, type RefObject } from 'react'

export function useKeyboard(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const seen = window.visualViewport
    if (!seen || !matchMedia('(pointer: coarse)').matches) return
    let full = seen.height, width = seen.width
    const look = () => {
      if (seen.scale > 1.05) return // the reader zoomed in; that is not a keyboard
      if (seen.width !== width) { width = seen.width; full = seen.height } // the phone was turned
      full = Math.max(full, seen.height)
      const open = full - seen.height > 140
      root.current?.toggleAttribute('data-keyboard', open)
      root.current?.style.setProperty('--seen', `${Math.round(seen.height)}px`)
      if (open) scrollTo({ top: 0 })
    }
    seen.addEventListener('resize', look)
    return () => seen.removeEventListener('resize', look)
  }, [root])
}
