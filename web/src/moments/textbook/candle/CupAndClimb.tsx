// Section 1: the candle up close. Air rises past the wax and keeps its rim cool, the middle melts, and the wick drinks it up.
import { Candle } from './Candle'
import { DarkRoom, Light } from './Light'
import './candle.css'

const air = [
  'M22 486C36 420 84 372 104 306C116 262 118 210 146 142C156 116 164 92 168 58',
  'M58 498C72 440 108 398 120 330C126 286 134 232 158 176',
  'M388 486C374 420 326 372 306 306C294 262 292 210 264 142C254 116 246 92 242 58',
  'M352 498C338 440 302 398 290 330C284 286 276 232 252 176',
]

export default function CupAndClimb() {
  return (
    <g className="candle candle--wax">
      <DarkRoom />
      <Light x={205} y={150} />
      {air.map((d, i) => <path key={d} d={d} className="candle-air" style={{ animationDelay: `${0.4 + i * 0.15}s` }} />)}
      <Candle x={205} y={272} size={1.75} flame={0.66} tall={236} />
      {[306, 344, 382, 420, 458].map((y, i) => <circle key={y} cx={205} cy={y} r="3.6" className="candle-climber" style={{ animationDelay: `${1.6 - i * 0.22}s` }} />)}
    </g>
  )
}
