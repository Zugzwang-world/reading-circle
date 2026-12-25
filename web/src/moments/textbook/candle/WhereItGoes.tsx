// Section 4: what comes off a candle. One burns under a jar and clouds it; a cold spoon is held over the other and dims.
import { Patch, oval } from '../Patch'
import { Candle } from './Candle'
import { DarkRoom, Light } from './Light'
import './candle.css'

const JAR = 'M46 438V262C46 226 78 208 120 208C162 208 194 226 194 262V438Z'
const mist = [[62, 270], [58, 300], [64, 332], [57, 362], [66, 392], [60, 418], [178, 268], [183, 300], [176, 330], [184, 362], [175, 390], [181, 418], [76, 244], [100, 228], [126, 222], [150, 230], [168, 246], [76, 288], [164, 290], [74, 350], [168, 346]]

export default function WhereItGoes() {
  return (
    <g className="candle">
      <DarkRoom />
      <Light x={288} y={350} size={0.92} />
      <Light x={120} y={350} size={0.55} />
      <g className="candle-lamp">
        {Array.from({ length: 8 }, (_, i) => <path key={i} d="M0 -21V-31" transform={`translate(44 146) rotate(${i * 45})`} className="candle-lamp-ray" />)}
        <Patch d={oval(44, 146, 13, 13)} dye="flame-edge" />
      </g>
      <Patch d="M-10 440C90 434 300 446 410 438V510H-10Z" dye="table" />
      <path d="M-6 474C100 466 280 482 406 472" className="candle-table-stitch" />
      <Candle x={120} y={410} size={0.6} tall={28} />
      <Candle x={288} y={398} size={0.74} flame={0.86} tall={42} />
      <path d={JAR} className="candle-jar" /><path d={JAR} className="candle-jar-stitch" />
      <path d="M120 208V196M112 194a8 8 0 1 1 16 0a8 8 0 1 1 -16 0Z" className="candle-jar-stitch" />
      <g className="candle-mist">{mist.map(([x, y]) => <path key={`${x} ${y}`} d={`M${x - 5} ${y}q5 -5 10 0`} />)}</g>
      {['M262 312C250 290 262 276 250 252', 'M314 312C326 290 314 280 326 262'].map((d) => <path key={d} d={d} className="candle-air" />)}
      <path d="M318 256C346 246 372 246 404 236" className="candle-spoon-handle" />
      <Patch d={oval(288, 262, 34, 12)} dye="spoon" stitch="dark" edge={4} />
      <g className="candle-mist">{[[270, 262], [284, 257], [286, 267], [300, 262]].map(([x, y]) => <path key={x} d={`M${x - 5} ${y}q5 -5 10 0`} />)}</g>
    </g>
  )
}
