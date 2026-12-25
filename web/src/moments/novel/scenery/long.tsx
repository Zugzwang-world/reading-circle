// For the whole books: a drawing room, the way down under the ground, a garden of rose trees, tea under the
// trees, the far future, and a shore under a red sun.
import { arch, Bars, box, Cut, Flower, Ground, Line, Punch, range, ring, scallop, Tree } from './cut'
import { Sun } from './village'

const Window = ({ x }: { x: number }) => (
  <>
    <Cut tone="glow" d={box(x, 96, 88, 214)} /><Bars x={x} y={96} w={88} h={214} n={2} />
    <Cut tone="brick" d={`M${x - 16} 82Q${x + 26} 190 ${x - 2} 330H${x - 20}V82ZM${x + 104} 82Q${x + 62} 190 ${x + 90} 330H${x + 108}V82Z`} />
    <Cut tone="mid" d={box(x - 24, 70, 136, 14)} />
  </>
)
export const roomWall = (
  <>
    <Cut tone="far" d={`M-900-400H1500V520H-900Z${box(40, 96, 88, 214)}${box(472, 96, 88, 214)}`} />
    <Punch d={range(10).map((i) => `M${-300 + (i % 2) * 26} ${24 + i * 40}H900`).join('')} gap={52} size={4} />
    <Window x={40} /><Window x={472} />
  </>
)
const Candle = ({ x, y }: { x: number; y: number }) => (
  <><Line d={`M${x} ${y}v-26`} w={5} tone="gold" /><path className="novel-flame" d={`M${x} ${y - 46}q9 14 0 19q-9-5 0-19Z`} /></>
)
export const drawingRoom = (
  <>
    <path className="novel-rule novel-rule-gold" strokeWidth="7" d={arch(246, 244, 108, 150, 7)} />
    <Cut tone="cloth" d={`M208 270H392V506H208Z${arch(236, 506, 128, 150, 5)}`} /><Cut tone="mid" d="M192 250H408V272H192Z" /><Punch d="M204 261H398M220 290H382" gap={10} size={3.4} />
    <circle className="novel-cut novel-cut-glow" cx="300" cy="456" r="62" /><path className="novel-flame" d="M268 500Q256 470 280 444Q280 462 294 452Q290 420 308 404Q308 430 324 444Q332 434 330 424Q350 462 332 500Z" />
    <Candle x={212} y={250} /><Candle x={388} y={250} />
    <Cut tone="brick" d="M-20 376Q-18 330 34 328Q92 330 90 384L104 470H-20ZM-12 472h16v30h-16ZM78 472h16v30h-16Z" /><Punch d="M2 358Q36 338 72 358M6 396H74M-8 450H92" gap={10} size={3.4} />
    <Cut tone="mid" d="M508 420H624V434H508ZM558 434H574V496L596 506H536L558 496Z" />
    <Cut tone="gold" d="M540 420Q530 384 566 382Q602 384 592 420ZM594 400q22-8 22 8l-6 2q0-10-16-4ZM538 396q-22-12-16 16l16 6v-8q-12-4-10-12q2-6 10 4ZM556 382h20v-9h-20Z" />
    <Ground y={500} />
  </>
)

const Rock = ({ y, tone }: { y: number; tone: 'far' | 'mid' }) => <Cut tone={tone} d={`M-900 ${y}${range(36).map((i) => `q33 ${i % 2 ? 22 : -18} 66 0`).join('')}v46${range(36).map((i) => `q-33 ${i % 3 ? 20 : -14}-66 0`).join('')}Z`} />
export const deep = (
  <>
    <circle className="novel-cut novel-cut-glow" cx="300" cy="30" r="150" /><circle className="novel-cut novel-cut-glow" cx="300" cy="30" r="78" />
    <Cut tone="far" d={`M-900-400H1500V520H-900Z${ring(300, 30, 116)}`} /><Punch d={ring(300, 30, 132)} gap={16} size={5} />
    <Rock y={170} tone="far" /><Rock y={300} tone="far" /><Rock y={420} tone="mid" />
  </>
)
const Root = ({ x, long }: { x: number; long: number }) => (
  <Line d={`M${x} -40Q${x + 22} ${long * 0.35} ${x - 6} ${long * 0.6}T${x + 8} ${long}M${x + 4} ${long * 0.45}q24 14 26 44M${x - 2} ${long * 0.7}q-22 8-24 34`} w={5} />
)
export const wayDown = (
  <>
    <Root x={30} long={230} /><Root x={146} long={130} /><Root x={470} long={160} /><Root x={574} long={250} />
    <Cut tone="mid" d="M-40 262H112V276H-40ZM-40 368H92V382H-40Z" />
    {[[6, 262], [52, 262], [24, 368]].map(([x, y]) => <g key={x}><Cut tone="water" d={`M${x} ${y}v-34q0-9 9-9v-9h18v9q9 0 9 9v34Z`} /><Punch d={`M${x + 6} ${y - 18}h24`} gap={8} size={3} /></g>)}
    <Line d={`M530 190V506M572 190V506${range(9).map((i) => `M530 ${208 + i * 34}h42`).join('')}`} w={6} />
    <Ground y={500} />
  </>
)

export const hedges = (
  <>
    <Sun x={300} y={92} r={36} />
    <Cut tone="leaf" d={`M-900 362${range(36).map(() => 'q33-30 66 0').join('')}V520H-900Z`} /><Punch d="M-300 372H900M-290 398H900" gap={20} size={5} />
    {[96, 204, 396, 504].map((x) => <g key={x}><Line d={`M${x} 362V300`} w={5} /><Cut tone="moss" d={scallop(x, 276, 34, 10)} /><Punch d={ring(x, 276, 22)} gap={9} size={3} /></g>)}
  </>
)
const RoseTree = ({ x, y }: { x: number; y: number }) => (
  <>
    <Line d={`M${x} ${y + 190}V${y + 40}`} w={9} /><Cut tone="leaf" d={scallop(x, y, 74, 13)} /><Punch d={ring(x, y, 58)} gap={10} size={3.4} />
    {[[-30, -18], [24, -36], [34, 24], [-18, 32], [0, -2]].map(([dx, dy]) => <Flower key={dx} x={x + dx} y={y + dy} r={15} tone="brick" />)}
  </>
)
export const roseGarden = (
  <>
    <RoseTree x={34} y={318} /><RoseTree x={572} y={296} />
    <Cut tone="cloth" d="M150 432Q160 378 206 376Q254 378 262 432Q206 450 150 432Z" /><Cut tone="far" d="M194 436h24l8 66h-40Z" /><Punch d="M168 420Q206 394 244 420M188 400H226" gap={11} size={5} />
    <Ground y={500} tone="far" />
  </>
)

export const teaTrees = <><Tree x={60} y={430} s={1.5} /><Tree x={548} y={430} s={1.42} /></>
const Cup = ({ x }: { x: number }) => <><Cut tone="gold" d={`M${x - 11} 400h22q0 18-11 18t-11-18Z`} /><Line d={`M${x + 10} 404q10 0 0 8`} w={2.4} /></>
export const teaTable = (
  <>
    <Cut tone="cloth" d={`M40 418H560V438${range(20).map(() => 'q-13 20-26 0').join('')}Z`} /><Punch d="M52 428H552" gap={11} size={3.6} />
    <Line d="M86 438V504M514 438V504M300 438V504" w={9} />
    {[96, 168, 236, 364, 432, 504].map((x) => <Cup key={x} x={x} />)}
    <Cut tone="gold" d="M276 418Q260 374 300 372Q340 374 324 418ZM328 392q30-18 30 0l-8 4q-2-10-18 4ZM272 388q-26-12-20 18l18 8v-8q-14-4-12-14q4-8 12 4ZM290 372h20v-10h-20Z" />
    <Ground y={500} />
  </>
)

// A great white figure with its wings half spread, and domes and needles far behind it.
export const laterFar = (
  <>
    <Sun x={478} y={96} r={30} />
    <Cut tone="far" d={`M-300 430V352${range(9).map((i) => (i % 2 ? `h30V${214 + (i % 3) * 26}l8-44l8 44V352h26` : `q0-74 48-76q48 2 48 76h24`)).join('')}H900V430Z`} />
    <Cut tone="cloth" d="M104 330H256V430H104Z" /><Punch d="M116 344H244M116 414H244" gap={10} size={3.6} />
    <Cut tone="page" d="M150 330Q140 292 158 272Q96 268 62 214Q120 232 164 232Q158 196 182 180Q208 166 222 190Q234 214 214 232Q256 232 306 208Q278 266 214 272Q234 292 226 330Z" />
    <Punch d="M84 226Q120 250 160 250M222 250Q260 250 288 222M172 196h.1M200 196h.1M180 214h16" gap={10} size={3.6} />
  </>
)
export const later = (
  <>
    <Flower x={22} y={334} r={38} stem={168} tone="cloth" /><Flower x={88} y={416} r={26} stem={84} tone="gold" />
    <Cut tone="mid" d={`M448 506V250q62-70 124 0V506H548V288q-38-42-76 0V506Z`} /><Punch d="M460 270V500M560 270V500M462 252Q510 206 558 252" gap={13} size={4} />
    <Flower x={596} y={392} r={30} stem={108} tone="brick" /><Ground y={500} />
  </>
)

export const redSun = (
  <>
    <circle className="novel-cut novel-cut-glow" cx="300" cy="346" r="210" /><Cut tone="brick" d={scallop(300, 346, 138, 30)} /><Punch d={ring(300, 346, 118)} gap={13} size={5} />
    <Cut tone="water" d="M-900 364H1500V620H-900Z" /><Punch d={range(5).map((i) => `M${-200 + (i % 2) * 40} ${380 + i * 20}H800`).join('')} gap={34} size={3.4} />
  </>
)
export const deadShore = (
  <>
    <Cut tone="near" d="M-900 506H-10Q2 440 54 446Q76 414 108 456Q140 450 150 506H478Q496 468 528 476Q552 428 592 454Q622 452 634 506H1500V620H-900Z" />
    <Punch d="M14 488Q50 462 96 480M510 494Q548 466 600 486" gap={11} size={3.4} />
  </>
)
