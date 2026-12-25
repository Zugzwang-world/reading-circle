// The garden city: streets of moss and flowers, Sister Sara's bungalow, and the kitchen that cooks on sunlight.
import { Bars, box, Cut, Flower, Line, Punch, range, ring, scallop, Tree, arch } from './cut'
import { Sun } from './village'

const Pavilion = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Cut tone="cloth" d={`M-70 0V-96H70V0Z${arch(-22, 0, 44, 74, 5)}${arch(-60, 0, 28, 54, 5)}${arch(32, 0, 28, 54, 5)}`} /><Cut tone="gold" d="M-46-108Q-66-168 0-206Q66-168 46-108Z" />
    <Cut tone="mid" d="M-80-108H80V-94H-80ZM-3-232H3V-204H-3Z" /><Punch d="M-72-101H74M-38-122H40M-40-142H42M-28-164H30" gap={9} size={3.4} />
  </g>
)
const Moss = ({ y }: { y: number }) => (
  <>
    <Cut tone="moss" d={`M-900 ${y}${range(48).map(() => 'q25-14 50 0').join('')}V620H-900Z`} />
    <Punch d={`M-300 ${y + 14}H900M-290 ${y + 30}H900`} gap={18} size={4} />
    {range(13).map((i) => <g key={i}><Cut tone={i % 3 ? 'cloth' : 'gold'} d={scallop(-150 + i * 74, y + 24 + (i % 2) * 15, 9, 6)} /><Punch d={`M${-150 + i * 74} ${y + 24 + (i % 2) * 15}h.1`} size={5} /></g>)}
  </>
)
export const gardenFar = <><Sun x={302} y={104} r={42} /><Pavilion x={112} y={424} s={1.1} /><Pavilion x={492} y={424} s={1.24} /><Pavilion x={302} y={420} s={0.78} /></>
export const gardenCity = (
  <>
    <Tree x={-6} y={462} s={1.42} /><Tree x={608} y={462} s={1.5} /><Moss y={448} />
    {[204, 258, 344, 398].map((x, i) => <Flower key={x} x={x} y={374 + (i % 2) * 22} r={19} stem={72 - (i % 2) * 14} tone={i % 2 ? 'brick' : 'cloth'} />)}
  </>
)

export const gardenHeart = (
  <>
    <Sun x={92} y={92} r={34} /><Tree x={-10} y={440} s={1.5} /><Tree x={612} y={440} s={1.5} />
  </>
)
export const bungalow = (
  <>
    <Cut tone="cloth" d={`M96 430V232H504V430Z${box(126, 268, 62, 84)}${box(412, 268, 62, 84)}${arch(256, 430, 88, 150, 7)}`} /><Bars x={126} y={268} w={62} h={84} n={2} /><Bars x={412} y={268} w={62} h={84} n={2} />
    <Cut tone="water" d={`M52 236L122 128H478L548 236Z`} /><Line d={range(17).map((i) => `M${128 + i * 21.5} 130L${62 + i * 29.8} 234`).join('')} w={3} /><Punch d="M58 226H544" gap={10} size={3.6} />
    <Line d="M78 236V430M196 236V430M404 236V430M522 236V430" w={7} />
    <Moss y={424} />
    <Cut tone="leaf" d={`M300 524C190 486 176 446 214 428Q262 412 300 452Q338 412 386 428C424 446 410 486 300 524ZM300 508C392 474 400 450 376 440Q340 430 300 474Q260 430 224 440C200 450 208 474 300 508Z`} /><Punch d="M300 514C202 480 188 450 218 436Q262 420 300 462Q338 420 382 436C412 450 398 480 300 514Z" gap={11} size={4.4} />
  </>
)

// A balloon held on a line above the clouds, with pipes to bring the water down.
export const balloon = (
  <>
    <Sun x={366} y={86} r={40} /><g transform="translate(108 126)"><Cut tone="cloth" d="M0-76C62-76 66-6 14 40H-14C-66-6-62-76 0-76Z" /><Punch d="M0-66C44-60 46-8 8 34M0-66C-44-60-46-8-8 34M0-66V34" gap={9} size={3.2} /><Line d="M-14 40L-8 58H8L14 40M-4 58Q-20 160 12 320M4 58Q-6 170 26 320" w={2.4} /></g>
  </>
)
const Creeper = ({ x, y, h }: { x: number; y: number; h: number }) => (
  <>
    <Line d={`M${x} ${y}q18-${h / 6} 0-${h / 3}t0-${h / 3}t0-${h / 3}`} w={4} />
    {range(7).map((i) => <Cut key={i} tone="leaf" d={`M${x + (i % 2 ? 4 : 2)} ${y - 16 - (i * h) / 7}q${i % 2 ? 20 : -20}-22 ${i % 2 ? 34 : -34}-4q${i % 2 ? -12 : 12} 18 ${i % 2 ? -34 : 34} 4Z`} />)}
    {[1, 3, 5].map((i) => <g key={i}><circle className="novel-cut novel-cut-brick" cx={x + (i % 4 === 1 ? 15 : -15)} cy={y - 6 - (i * h) / 7} r="10" /><Punch d={`M${x + (i % 4 === 1 ? 12 : -18)} ${y - 9 - (i * h) / 7}h.1`} size={4} /></g>)}
  </>
)
export const sunKitchen = (
  <>
    <Cut tone="far" d={`M150 500V176H650V500Z${box(196, 226, 76, 96)}${box(520, 226, 76, 96)}`} /><Cut tone="mid" d="M130 164H900V180H130Z" /><Punch d="M142 172H700M162 196H640" gap={11} size={3.8} />
    <Bars x={196} y={226} w={76} h={96} n={2} /><Bars x={520} y={226} w={76} h={96} n={2} />
    {[208, 234, 260, 532, 558, 584].map((x) => <Flower key={x} x={x} y={318} r={13} tone="cloth" />)}<Cut tone="mid" d="M188 328H280V340H188ZM512 328H604V340H512Z" />
    <g transform="translate(-104 0)">
    <Cut tone="glow" d="M446 128L494 128L424 398H388Z" /><Cut tone="gold" d={`M428 132Q470 160 512 132L506 120H434Z`} /><Cut tone="gold" d="M462 146H478V240Q478 262 456 262H420Q412 262 412 272V384H396V266Q396 246 416 246H452Q462 246 462 236Z" /><Punch d="M470 156V238Q470 254 452 254H418Q404 254 404 272V378" gap={11} size={4} />
    <Cut tone="mid" d="M340 420H468V506H340Z" /><Punch d="M350 432H460M356 494H456" gap={10} size={3.4} /><path className="novel-punch" strokeWidth="4" strokeDasharray="0 9" d={ring(404, 462, 20)} />
    <Cut tone="gold" d="M366 384H442Q444 416 426 420H382Q364 416 366 384ZM360 376H448V384H360Z" />
    </g><Moss y={476} />
    <Creeper x={142} y={490} h={300} /><Creeper x={34} y={490} h={170} /><Creeper x={-20} y={490} h={220} />
  </>
)
