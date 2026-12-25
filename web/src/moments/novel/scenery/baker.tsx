// Baker Street by night with the blind lit, the room upstairs with its fire and books, and a villa with long windows.
import { Bars, box, Cut, Ground, Line, Punch, range, ring, Tree, arch } from './cut'

const Sash = ({ x, y, lit }: { x: number; y: number; lit?: boolean }) => (
  <><Cut tone={lit ? 'glow' : 'dusk'} d={box(x, y, 64, 96)} /><Bars x={x} y={y} w={64} h={96} n={1} /><Cut tone="far" d={box(x - 8, y - 14, 80, 9)} /></>
)
const GasLamp = ({ x }: { x: number }) => (
  <>
    <circle className="novel-cut novel-cut-glow" cx={x} cy={196} r="64" /><circle className="novel-cut novel-cut-glow" cx={x} cy={196} r="34" />
    <Cut tone="near" d={`M${x - 5} 510L${x - 3} 226H${x + 3}L${x + 5} 510ZM${x - 13} 510V494H${x + 13}V510ZM${x - 9} 330H${x + 9}V338H${x - 9}ZM${x - 20} 250H${x + 20}V255H${x - 20}Z`} />
    <Cut tone="near" d={`M${x - 19} 172L${x - 12} 226H${x + 12}L${x + 19} 172ZM${x - 14} 177H${x + 14}L${x + 8} 221H${x - 8}ZM${x - 23} 172Q${x} 146 ${x + 23} 172Z`} />
    <path className="novel-flame" d={`M${x} 184q9 15 0 25q-9-10 0-25Z`} />
  </>
)
export const chimneys = (
  <><Cut tone="far" d={`M-320 520V96${range(8).map((i) => `H${-296 + i * 150}V34h7V16h9V34h8V16h9V34h8V16h9V34h7V96`).join('')}H900V520Z`} /><Punch d="M-320 112H900" gap={12} size={3.4} /></>
)
// Someone tall stands behind the blind, seen only as a shade.
export const bakerStreet = (
  <>
    <Cut tone="brick" d={`M-900 84H1500V520H-900Z${box(38, 176, 64, 96)}${box(158, 122, 284, 132)}${box(498, 176, 64, 96)}`} />
    <Punch d="M-900 96H1500M-900 304H1500M-900 316H1500" gap={11} size={3.6} />
    <Sash x={38} y={176} /><Sash x={498} y={176} />
    <Cut tone="glow" d={box(158, 122, 284, 132)} /><Cut tone="glow" d={box(158, 122, 284, 132)} /><path className="novel-cut novel-cut-near" transform="translate(-118 -36) scale(1.02)" d="M316 284C316 254 306 244 306 226Q308 214 320 211C313 206 312 188 326 186Q338 186 339 196L346 202L340 206Q340 212 334 213Q350 220 350 240L354 262L346 264V284Z" />
    <Bars x={158} y={122} w={284} h={132} n={3} /><Punch d="M164 136H438" gap={7} size={2.6} /><Cut tone="mid" d="M146 254H454V264H146ZM146 110H454V120H146Z" />
    <Cut tone="near" d={`M250 508V340H350V508ZM${264} 356Q300 334 336 356V368H264Z${box(266, 380, 30, 50)}${box(304, 380, 30, 50)}${box(266, 440, 30, 56)}${box(304, 440, 30, 56)}`} /><circle className="novel-cut novel-cut-gold" cx="300" cy="434" r="5" />
    <Cut tone="far" d="M238 334H362V342H238ZM230 498H370V512H230Z" />
    <Line tone="near" d={`M-300 408H226M374 408H900${range(34).map((i) => (i > 14 && i < 19 ? '' : `M${-292 + i * 35} 408V500`)).join('')}`} w={4} />
    <GasLamp x={10} /><GasLamp x={590} /><Ground y={500} tone="dusk" />
  </>
)

const books = (x: number, y: number, n: number) => range(n).map((i) => { const h = 34 + ((i * 29) % 20); return box(x + i * 13, y - h, 10, h) }).join('')
const Shelves = ({ x }: { x: number }) => (
  <>
    <Cut tone="mid" d={`M${x} 70H${x + 152}V500H${x}Z${range(5).map((i) => box(x + 10, 84 + i * 82, 132, 70)).join('')}`} />
    {range(5).map((i) => <g key={i}><Cut tone={(['brick', 'leaf', 'cloth', 'water', 'brick'] as const)[i]} d={books(x + 13, 154 + i * 82, 10)} /><Punch d={`M${x + 17} ${140 + i * 82}H${x + 138}`} gap={13} size={3} /></g>)}
  </>
)
export const studyWall = <><Cut tone="far" d={`M-900-400H1500V520H-900Z${box(438, 84, 118, 190)}`} /><Punch d={range(9).map((i) => `M${-300 + (i % 2) * 24} ${30 + i * 40}H900`).join('')} gap={48} size={4} /></>
export const study = (
  <>
    <Shelves x={-26} /><Bars x={438} y={84} w={118} h={190} n={1} />
    <Cut tone="cloth" d="M424 70Q470 170 430 292H414V70ZM570 70Q524 170 564 292H580V70Z" /><Cut tone="mid" d="M406 60H588V72H406Z" />
    <Cut tone="brick" d={`M186 270H414V506H186Z${arch(226, 506, 148, 176, 5)}`} /><Cut tone="mid" d="M172 250H428V272H172Z" /><Punch d="M182 261H420M198 288H404" gap={10} size={3.4} />
    <circle className="novel-cut novel-cut-glow" cx="300" cy="446" r="70" /><path className="novel-flame" d="M262 500Q246 462 274 430Q276 452 288 440Q284 402 306 382Q306 412 326 428Q332 418 330 406Q356 446 338 500Z" />
    <Line tone="near" d="M244 500H356M256 500V474M344 500V474" w={5} />
    <Cut tone="gold" d="M206 250v-26h20v26ZM372 250q-10-24 6-34h10q14 12 4 34Z" /><path className="novel-rule novel-rule-gold" strokeWidth="6" d={ring(300, 206, 32)} /><Line d="M300 206V184M300 206L314 214" w={3} />
    <Cut tone="cloth" d="M452 402Q450 344 500 342Q556 342 556 402L566 470H444ZM440 418h22v72h-22ZM548 418h22v72h-22Z" /><Punch d="M470 366Q504 350 540 366M470 396H540M464 428H546" gap={11} size={3.4} /><Ground y={498} />
  </>
)

export const villaTrees = <><Tree x={70} y={440} s={1.5} /><Tree x={548} y={440} s={1.36} /></>
export const villa = (
  <>
    <Cut tone="cloth" d={`M96 506V150H504V506Z${box(130, 182, 50, 80)}${box(275, 182, 50, 80)}${box(420, 182, 50, 80)}${box(124, 316, 62, 168)}${box(414, 316, 62, 168)}`} /><Cut tone="mid" d="M76 150L132 92H468L524 150ZM88 286H512V296H88Z" />
    <Punch d="M100 141H500M126 116H474M100 168H500M100 306H500" gap={11} size={3.6} />
    {[130, 275, 420].map((x) => <g key={x}><Cut tone="glow" d={box(x, 182, 50, 80)} /><Bars x={x} y={182} w={50} h={80} n={1} /></g>)}
    {[124, 414].map((x) => <g key={x}><Cut tone="glow" d={box(x, 316, 62, 168)} /><Bars x={x} y={316} w={62} h={168} n={2} /></g>)}
    <Cut tone="near" d={`M262 504V352Q300 322 338 352V504Z${box(276, 372, 20, 110)}${box(304, 372, 20, 110)}`} /><circle className="novel-cut novel-cut-gold" cx="300" cy="440" r="4.5" />
    <Line tone="near" d={`M-300 430H232M368 430H900${range(34).map((i) => (i > 14 && i < 19 ? '' : `M${-292 + i * 35} 504V424`)).join('')}`} w={4} /><Ground y={500} />
  </>
)
