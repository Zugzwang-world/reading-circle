// The host's own small things: the shuttle that passes between two lines, and the spool that shows how much of the two
// minutes is left.
import { useEffect, useState } from 'react'
import { say } from '../../../engine/words'
import { TALK_SECONDS } from '../../../engine/host'

// The same little wooden boat as on the loom, with a gold thread on its bobbin.
export function Shuttle({ width = 76 }: { width?: number }) {
  return (
    <svg className="Host-shuttle" width={width} height={width * 0.36} viewBox="-38 -14 76 28" aria-hidden="true">
      <path className="Host-shuttle-hull" d="M-37 0Q0-19 37 0Q0 19-37 0Z" />
      <path className="Host-shuttle-light" d="M-29-3Q0-15 29-3" />
      <ellipse className="Host-shuttle-well" rx="16" ry="4.6" />
      <ellipse className="Host-shuttle-yarn" rx="12.5" ry="3.3" />
      <path className="Host-shuttle-wound" d="M-9-3l2 6M-5-3l2 6M-1-3l2 6M3-3l2 6M7-3l2 6" />
    </svg>
  )
}

/** A spool and the thread that comes off it, which gets shorter as the talk goes on. since: when the talk began, or 0. */
export function Spool({ since }: { since: number }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (!since) return
    setNow(Date.now())
    const tick = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(tick)
  }, [since])
  const left = since ? Math.max(0, TALK_SECONDS - (now - since) / 1000) : TALK_SECONDS
  const words = left > 75 ? say('About two minutes are left.') : left > 35 ? say('About one minute is left.') : say('Less than half a minute is left.')
  return (
    <div className="Host-spool" role="timer" aria-label={words}>
      <svg width="30" height="30" viewBox="-15 -15 30 30" aria-hidden="true">
        <path className="Host-spool-wood" d="M-9-13h18v4h-18zM-9 9h18v4h-18z" />
        <g className="Host-spool-wound" style={{ transform: `scaleX(${0.3 + 0.7 * (left / TALK_SECONDS)})` }}>
          <rect x="-10" y="-9" width="20" height="18" rx="3" />
          <path d="M-10-5h20M-10-1h20M-10 3h20M-10 7h20" />
        </g>
      </svg>
      <span className="Host-spool-run" aria-hidden="true"><i style={{ transform: `scaleX(${left / TALK_SECONDS})` }} /></span>
    </div>
  )
}
