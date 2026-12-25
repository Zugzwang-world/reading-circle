// Calcutta: the uncle's house from the street and from inside, the school, and the bed by the lamp.
import { Bars, box, Cut, Ground, HangingLamp, Line, Punch, range, ring, Roofs, scallop, arch } from './cut'

const Shutters = ({ x, y, w = 56, h = 84 }: { x: number; y: number; w?: number; h?: number }) => (
  <>
    <Cut tone="leaf" d={box(x - w / 2 - 25, y, 23, h) + box(x + w / 2 + 2, y, 23, h)} />
    <Punch d={range(6).map((i) => `M${x - w / 2 - 20} ${y + 10 + i * 13}h14M${x + w / 2 + 7} ${y + 10 + i * 13}h14`).join('')} gap={6} size={2.6} />
    <Line d={`M${x} ${y}v${h}M${x - w / 2} ${y + h / 2}h${w}`} w={2.6} />
  </>
)
const Pots = ({ x, y }: { x: number; y: number }) => (
  <>
    <Line d={`M${x - 10} ${y}h150`} w={6} />
    {range(3).map((i) => <g key={i}><Cut tone="gold" d={`M${x + 8 + i * 46} ${y - 3}q-14-26 4-36v-7h16v7q18 10 4 36Z`} /><Punch d={`M${x + 7 + i * 46} ${y - 19}h24`} gap={6} size={2.6} /></g>)}
  </>
)
const Kite = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(16) scale(${s})`}><Cut tone="cloth" d="M0-34L26 0L0 34L-26 0Z" /><Punch d="M0-22L16 0L0 22L-16 0Z" gap={7} size={2.6} /><Line d="M0 34Q-14 70 10 96T-4 160" w={2} /></g>
)

export const roofsFar = <Roofs y={430} />
export const houseFront = (
  <>
    <Cut tone="brick" d={`M-34 520V70H634V520Z${box(62, 124, 56, 84)}${box(272, 124, 56, 84)}${box(482, 124, 56, 84)}${arch(242, 498, 116, 206)}${box(62, 312, 56, 84)}${box(482, 312, 56, 84)}`} />
    <Cut tone="mid" d="M-48 54H648V72H-48Z" /><Punch d="M-36 63H640M-24 84H626M-24 288H626" gap={11} size={4} />
    {[90, 300, 510].map((x) => <Shutters key={x} x={x} y={124} />)}{[90, 510].map((x) => <Shutters key={x} x={x} y={312} />)}
    <Cut tone="mid" d="M170 262H430V274H170Z" /><Line d={range(14).map((i) => `M${178 + i * 19} 262q6-16 0-32`).join('') + 'M172 228H428'} w={4} />
    <Punch d={arch(234, 498, 132, 222)} gap={10} size={3.4} /><Line d="M300 498V346" w={3} />
    <Cut tone="mid" d="M218 498H382V508H218ZM204 508H396V520H204Z" /><Ground y={506} />
  </>
)
export const policeVan = (
  <>
    {houseFront}
    <Cut tone="near" d={`M398 366H566V464H398Z${box(420, 384, 34, 30)}${box(474, 384, 34, 30)}`} /><Punch d="M406 430H560" gap={9} size={3} />
    <Line tone="near" d="M428 384v30M440 384v30M482 384v30M496 384v30M566 440H640" w={3} />
    {[438, 528].map((x) => <g key={x}><path className="novel-rule novel-rule-near" strokeWidth="7" d={ring(x, 478, 30)} /><Line tone="near" d={range(4).map((i) => `M${x - 28 * Math.cos(i * 0.785)} ${478 - 28 * Math.sin(i * 0.785)}L${x + 28 * Math.cos(i * 0.785)} ${478 + 28 * Math.sin(i * 0.785)}`).join('')} w={3} /></g>)}
  </>
)

export const innerRoom = (
  <>
    <Cut tone="far" d={`M-900-400H1500V520H-900Z${box(236, 96, 128, 170)}${arch(470, 498, 124, 330)}`} />
    <Bars x={236} y={96} w={128} h={170} n={5} /><Punch d="M-900 312H462M602 312H1500M-900 326H462M602 326H1500" gap={12} size={3.4} />
    <Cut tone="cloth" d="M470 210Q500 330 476 498H506Q528 340 520 176Q488 176 470 210Z" /><Punch d="M482 232Q506 330 486 488M506 210Q520 340 500 488" gap={10} size={3} />
    <Pots x={24} y={208} /><HangingLamp x={420} y={128} /><Ground y={496} />
  </>
)

export const schoolSky = <><Roofs y={330} /><Kite x={316} y={120} /></>
export const schoolRoom = (
  <>
    <Cut tone="mid" d={`M-900-400H1500V520H-900Z${box(214, 62, 172, 214)}`} /><Bars x={214} y={62} w={172} h={214} n={4} />
    <Punch d="M-900 322H1500" gap={12} size={3.4} />
    <Cut tone="near" d={box(16, 116, 158, 116)} /><path className="novel-rule novel-rule-gold" strokeWidth="6" d={box(16, 116, 158, 116)} />
    <Punch d="M34 144H124M34 166H150M34 188H104M34 210H136" gap={9} size={3.4} />
    <Cut tone="brick" d={box(432, 118, 132, 96)} /><Punch d="M446 134Q470 122 492 142T548 138M450 160Q480 150 500 172T550 166M456 188Q490 182 540 194" gap={8} size={3} />
    <Cut tone="brick" d="M-60 424H172V438H-60ZM-44 438H-32V510H-44ZM146 438H158V510H146ZM428 424H660V438H428ZM442 438H454V510H442ZM632 438H644V510H632Z" /><Ground y={498} />
  </>
)

const net = range(15).map((i) => `M${56 + i * 34} ${140 + ((i % 2) * 6)}V396`).join('')
export const sickRoom = (
  <>
    <Cut tone="far" d={`M-900-400H1500V520H-900Z${box(388, 58, 130, 140)}`} /><Cut tone="dusk" d={box(388, 58, 130, 140)} /><Punch d="M402 78h.1M434 72h.1M448 112h.1M410 132h.1M470 168h.1M428 176h.1M500 150h.1" gap={9} size={6} /><Cut tone="gold" d="M484 80a20 20 0 1 0 18 28a23 23 0 0 1-18-28Z" /><Bars x={388} y={58} w={130} h={140} n={3} />
    <Cut tone="mid" d="M36 116H46V506H36ZM554 116H564V506H554ZM30 108H570V122H30Z" /><Punch d={net} gap={12} size={2} />
    <Cut tone="cloth" d={range(9).map((i) => `M${36 + i * 58.6} 122q29 34 58.6 0Z`).join('')} />
    <Cut tone="brick" d="M36 438H564V474H36Z" /><Cut tone="glow" d="M46 416H554V440H46Z" /><Punch d="M52 456H556" gap={12} size={4} />
    <Cut tone="glow" d={scallop(94, 414, 27, 9)} /><Ground y={502} />
  </>
)
// What covers a sleeper: drawn over the puppet who lies in the bed.
export const quilt = (
  <><Cut tone="cloth" d="M318 366Q380 344 470 366Q548 368 552 440H300Q296 390 318 366Z" /><Punch d="M322 382Q390 360 470 380Q528 382 540 424M314 408Q390 386 470 404Q510 406 520 432M312 430Q400 414 480 430" gap={10} size={3.2} /></>
)
export const bedLamp = <><HangingLamp x={300} y={96} /></>
