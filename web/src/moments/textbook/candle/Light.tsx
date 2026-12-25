// The light a flame throws on the dark cloth: a warm pool, and rings of running stitch that catch it further and further out.
// How far it reaches is --light, which candle.css sets from how much of the picture is lit.
import { useId, type CSSProperties } from 'react'

const rings = [58, 94, 132, 172, 214, 258, 304, 352]

export function DarkRoom() {
  return <rect x="-4" y="-4" width="408" height="508" className="candle-room" />
}

export function Light({ x, y, size = 1, on = true }: { x: number; y: number; size?: number; on?: boolean }) {
  const pool = useId()
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} className="candle-light" data-off={on ? undefined : ''}>
      <radialGradient id={pool}><stop offset="0" className="candle-pool-near" /><stop offset=".45" className="candle-pool-mid" /><stop offset="1" className="candle-pool-far" /></radialGradient>
      <circle r="330" fill={`url(#${pool})`} className="candle-light-pool" />
      {rings.map((r, i) => <circle key={r} r={r} className="candle-light-ring" style={{ '--ring': i } as CSSProperties} transform={`rotate(${i * 17})`} />)}
    </g>
  )
}
