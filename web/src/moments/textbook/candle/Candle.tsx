// One candle, cut open like the leaf: the wax, the cup of melted wax at its top, the wick, and the flame.
// Everything is drawn around the middle of the cup, so a scene only says where the candle stands and how big it is.
import { useId } from 'react'
import { Patch } from '../Patch'
import { useDraught } from './useDraught'

const drawFlame = (wide: number, high: number, lift = 0) => {
  const y = (share: number) => (-high * share - lift).toFixed(1)
  const x = (share: number) => (wide * share).toFixed(1)
  return `M0 ${y(1)}C${x(0.36)} ${y(0.74)} ${x(1)} ${y(0.5)} ${x(1)} ${y(0.22)}C${x(1)} ${y(0)} ${x(0.5)} ${y(-0.07)} 0 ${y(-0.07)}C${x(-0.5)} ${y(-0.07)} ${x(-1)} ${y(0)} ${x(-1)} ${y(0.22)}C${x(-1)} ${y(0.5)} ${x(-0.36)} ${y(0.74)} 0 ${y(1)}Z`
}

// Bright all through, brightest above, and dark around the wick, as Faraday tells the children to look for.
export function Flame({ size = 1 }: { size?: number }) {
  const lean = useDraught<SVGGElement>()
  return (
    <g transform={`scale(${size})`}>
      <g className="candle-flame"><g ref={lean}>
        <Patch d={drawFlame(43, 172)} dye="flame-edge" />
        <path d={drawFlame(34, 150, 3)} className="candle-flame-bright" />
        <path d={drawFlame(23, 104, 34)} className="candle-flame-brightest" />
        {[[30, 138], [25, 124], [19.5, 108]].map(([w, h]) => <path key={w} d={drawFlame(w, h, 6)} className="candle-flame-stitch" />)}
        <Patch d={drawFlame(15, 70, 2)} dye="flame-dark" edge={2} />
      </g></g>
    </g>
  )
}

type Props = { x: number; y: number; size?: number; flame?: number; tall: number } // tall: how far down the wax goes, in the scene's units
export function Candle({ x, y, size = 1, flame = 1, tall }: Props) {
  const shade = useId(), foot = tall / size
  return (
    <g transform={`translate(${x} ${y})`}>
      <g transform={`scale(${size})`}>
        <linearGradient id={shade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="candle-shade-top" /><stop offset="1" className="candle-shade-foot" />
        </linearGradient>
        <Patch d={`M-40 -7C-37 4 -22 17 0 17C22 17 37 4 40 -7V${foot}H-40Z`} dye="wax" stitch="dark" edge={3} />
        {[-26, -13, 13, 26].map((at) => <path key={at} d={`M${at} ${26 - Math.abs(at) / 3}V${foot}`} className="candle-wax-row" />)}
        <path d={`M-42 -9V${foot}H42V-9C37 4 22 18 0 18C-22 18 -37 4 -42 -9Z`} fill={`url(#${shade})`} />
        <path d="M-35 0H35C28 11 16 16.5 0 16.5C-16 16.5 -28 11 -35 0Z" className="candle-pool" />
        <path d="M-30 1.5H30" className="candle-pool-shine" />
        <path d={`M0 ${foot}V-2`} className="candle-wick" /><path d={`M0 ${foot}V-2`} className="candle-wick-stitch" />
      </g>
      <g transform={`translate(0 ${-13 * size})`}>
        <Flame size={size * flame} />
        <path d={`M0 ${12 * size}V0C0 ${-9 * size * flame} ${2 * size} ${-15 * size * flame} ${7 * size * flame} ${-20 * size * flame}`} className="candle-wick" style={{ strokeWidth: 4 * size }} />
      </g>
    </g>
  )
}
