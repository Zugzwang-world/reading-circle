// Marks a screen while a phone keyboard covers part of it, and tells the styles how much can still be seen (--seen).
// Read from what is visible and not from the focus, so nothing moves under a finger that is about to press a button.
//
// Some browsers also slide the whole page up behind the keyboard to show the field, and they stay there when the page
// gets shorter. Scrolling can't undo that. So the screen asks how far it was slid (--slid) and begins there: a first
// reader on a real phone never saw the question, because it had gone above the edge of the screen.
import { useEffect, type RefObject } from 'react'

const SETTLED_MS = 450 // the browser's own sliding is over by then

export function useKeyboard(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const seen = window.visualViewport
    if (!seen || !matchMedia('(pointer: coarse)').matches) return
    let full = seen.height, width = seen.width, frame = 0, later = 0
    const begin = () => {
      scrollTo({ top: 0 })
      root.current?.style.setProperty('--slid', `${Math.round(seen.offsetTop)}px`)
    }
    const look = () => {
      if (seen.scale > 1.05) return // the reader zoomed in; that is not a keyboard
      if (seen.width !== width) { width = seen.width; full = seen.height } // the phone was turned
      full = Math.max(full, seen.height)
      const open = full - seen.height > 140
      root.current?.toggleAttribute('data-keyboard', open)
      root.current?.style.setProperty('--seen', `${Math.round(seen.height)}px`)
      cancelAnimationFrame(frame); clearTimeout(later)
      if (!open) return void root.current?.style.removeProperty('--slid')
      begin()
      frame = requestAnimationFrame(begin)
      later = window.setTimeout(begin, SETTLED_MS)
    }
    // A reader who moves the page themself is not pulled back.
    const theirs = () => { cancelAnimationFrame(frame); clearTimeout(later) }
    seen.addEventListener('resize', look)
    addEventListener('touchmove', theirs, { passive: true })
    return () => { theirs(); seen.removeEventListener('resize', look); removeEventListener('touchmove', theirs) }
  }, [root])
}
