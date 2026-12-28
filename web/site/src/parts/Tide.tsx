// Between pages a cloth is pulled across, sewn as it goes, and pulled away on the other side.
import { useEffect, useRef } from 'react'
import { reduced } from '../play/time'
import './tide.css'
export function Tide<T>({ to, onCovered }: { to: T; onCovered: (to: T) => void }) {
  const el = useRef<HTMLDivElement>(null), at = useRef(to)
  useEffect(() => {
    if (at.current === to) return
    at.current = to; let gone = false
    const cover = () => { if (gone) return; onCovered(to); if (!location.hash.includes('stop-')) scrollTo({ top: 0, behavior: 'instant' }) }
    if (reduced() || document.documentElement.dataset.film !== undefined) { cover(); return }
    const e = el.current!, a = e.animate([{ translate: '-112% 0' }, { translate: '0 0' }], { duration: 380, easing: 'cubic-bezier(.5, 0, .2, 1)', fill: 'forwards' })
    a.finished.then(() => { cover(); return new Promise((r) => setTimeout(r, 90)) }).then(() => { if (!gone) e.animate([{ translate: '0 0' }, { translate: '112% 0' }], { duration: 480, easing: 'cubic-bezier(.6, 0, .2, 1)', fill: 'forwards' }) }).catch(() => {})
    return () => { gone = true }
  }, [to, onCovered])
  return <div className="tide" ref={el} aria-hidden="true" />
}
