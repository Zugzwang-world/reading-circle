// The river bank where the log lies, and the landing a stranger steps out on.
import { Cut, Flower, Line, Palm, Punch, range, ring, scallop } from './cut'

export const Sun = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <>
    <circle className="novel-cut novel-cut-glow" cx={x} cy={y} r={r * 1.9} />
    <Cut tone="gold" d={scallop(x, y, r, 16)} /><Punch d={ring(x, y, r * 0.72)} gap={9} size={3} /><Punch d={ring(x, y, r * 1.5)} gap={20} size={5} />
  </>
)

const Hut = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Cut tone="brick" d="M-44 0V-46H44V0ZM-10 0H12V-32H-10Z" /><Cut tone="mid" d="M-62-40Q-30-92 0-96Q30-92 62-40Q0-56-62-40Z" /><Punch d="M-50-50Q0-66 50-50M-30-68Q0-80 30-68" gap={8} size={3} />
  </g>
)

export const Boat = () => (
  <>
    <Cut tone="cloth" d="M-4-26V-132Q62-104 58-34Z" /><Punch d="M8-104Q46-84 46-46M8-78Q30-66 32-44" gap={9} size={3} />
    <Line d="M-6 0V-140" w={4} /><Cut tone="mid" d="M-78-24Q-58-6-40-6H46Q70-8 88-34Q80 22 40 24H-36Q-68 20-78-24Z" /><Punch d="M-58-2Q0 10 70-6" gap={10} size={3} />
  </>
)

const Water = ({ y }: { y: number }) => (
  <>
    <Cut tone="water" d={`M-900 ${y}H1500V620H-900Z`} />
    {range(4).map((row) => <Punch key={row} d={range(26).map((i) => `M${-420 + i * 56 + (row % 2) * 28} ${y + 14 + row * 17}q14-9 28 0`).join('')} gap={7} size={2.4 + row * 0.3} />)}
  </>
)

export const riverFar = (
  <>
    <Sun x={300} y={128} r={34} />
    <Cut tone="far" d="M-900 344Q-300 296-60 324Q120 340 260 326T560 318T1500 330V360H-900Z" />
    <Palm x={36} y={334} h={176} lean={26} /><Palm x={92} y={336} h={128} lean={-16} /><Palm x={556} y={332} h={196} lean={-30} />
    <Hut x={488} y={334} s={0.72} /><Hut x={146} y={336} s={0.56} />
    <Water y={344} />
    <g transform="translate(300 352) scale(.62)"><Boat /></g>
  </>
)
export const mudFlat = (
  <><Cut tone="mid" d="M-900 446Q-200 428 60 448T420 442T760 430T1500 440V620H-900Z" /><Punch d="M-200 452Q0 440 90 460T430 454T780 444" gap={13} size={3.4} /><Punch d="M-40 480Q160 470 330 484T700 476" gap={22} size={4} /></>
)
export const barge = (
  <>
    {mudFlat}
    <g transform="rotate(-9 150 470)"><Cut tone="brick" d="M-56 400Q-30 412 20 412H296Q330 410 352 384Q346 470 300 486H-6Q-48 474-56 400Z" /><Punch d="M-36 424Q0 432 40 432H290Q320 430 336 416M-26 452Q0 462 40 462H290Q312 460 324 446" gap={13} size={3.6} /><Line d="M60 412V388M140 412V388M220 412V388" w={6} /></g>
  </>
)
const blades = (x: number, way: number) => range(8).map((i) => { const tip = way * (i * 9 - 18), h = 74 + ((i * 37) % 60); return `M${x + way * i * 11} 540Q${x + way * i * 11 + tip * 0.2} ${520 - h * 0.6} ${x + way * i * 11 + tip} ${520 - h}Q${x + way * i * 11 + 8 + tip * 0.2} ${524 - h * 0.5} ${x + way * i * 11 + 8} 540Z` }).join('')
export const reeds = <><Cut tone="near" d={blades(-34, 1)} /><Cut tone="near" d={blades(634, -1)} /></>
export const flowersFront = <>{[-26, 24, 576, 628].map((x, i) => <Flower key={x} x={x} y={466 - (i % 2) * 22} r={20} stem={70} tone={i % 2 ? 'cloth' : 'brick'} />)}</>
