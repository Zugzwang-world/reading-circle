// Section 3: inside the flame. Specks of carbon glow in the bright part; the vapour is still dark around the wick;
// and a glass tube held in the brightest part brings the specks out cold, "as black as ink".
import { Candle } from './Candle'
import { DarkRoom, Light } from './Light'
import { GlassTube } from './GlassTube'
import './candle.css'

const specks = [[178, 306], [226, 300], [164, 268], [238, 262], [200, 250], [176, 226], [222, 222], [158, 330], [244, 326], [188, 140], [212, 146], [200, 112], [184, 200], [218, 192]]

export default function Brightness() {
  return (
    <g className="candle candle--carbon">
      <DarkRoom />
      <Light x={200} y={250} />
      <Candle x={200} y={458} size={1.9} flame={1.12} tall={60} />
      {specks.map(([x, y], i) => <g key={`${x} ${y}`} className="candle-speck" style={{ animationDelay: `${0.5 + i * 0.09}s` }}><circle cx={x} cy={y} r="4.4" /><circle cx={x} cy={y} r="1.7" className="candle-speck-heart" /></g>)}
      <GlassTube d="M232 208L286 156Q294 148 306 148H352" />
      <path d="M356 148C372 146 384 134 376 122C368 112 356 122 364 130M358 150C376 156 392 148 392 132M356 152C366 166 384 168 394 160" className="candle-soot" />
    </g>
  )
}
