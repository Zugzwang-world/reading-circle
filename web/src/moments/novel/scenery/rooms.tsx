// The inner room of a great house, its outer room, and a plain courtyard that will serve any other story.
import { arch, box, Cut, Flower, Ground, HangingLamp, Line, Punch, range, ring, scallop, Tree } from './cut'

// A stone screen: light comes through it in a pattern.
const Lattice = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => {
  const across = Math.round(w / 24), down = Math.round(h / 24)
  return (
    <>
      <Cut tone="mid" d={`${box(x, y, w, h)}${range(across * down).map((i) => { const cx = x + (w * ((i % across) + 0.5)) / across, cy = y + (h * (Math.floor(i / across) + 0.5)) / down; return `M${cx - 9} ${cy}l9-9l9 9l-9 9Z` }).join('')}`} />
      <Punch d={range(down - 1).map((i) => `M${x + w / across} ${y + (h * (i + 1)) / down}h${w - (2 * w) / across}`).join('')} gap={w / across} size={4} />
    </>
  )
}
export const latticeFar = <><Lattice x={34} y={150} w={136} h={250} /><Lattice x={430} y={150} w={136} h={250} /></>
export const zenana = (
  <>
    <Cut tone="brick" d={`M-900-400H1500V520H-900Z${arch(24, 500, 156, 392)}${arch(212, 500, 176, 430)}${arch(420, 500, 156, 392)}`} />
    <Punch d={arch(14, 500, 176, 404)} gap={11} size={4} /><Punch d={arch(202, 500, 196, 442)} gap={11} size={4} /><Punch d={arch(410, 500, 176, 404)} gap={11} size={4} />
    <Cut tone="cloth" d="M212 100Q236 260 214 420Q206 460 212 500H240Q256 420 240 300Q236 180 264 84Q226 76 212 100ZM388 100Q364 260 386 420Q394 460 388 500H360Q344 420 360 300Q364 180 336 84Q374 76 388 100Z" /><Punch d="M228 110Q250 260 230 480M372 110Q350 260 370 480" gap={11} size={3.6} />
    <Cut tone="gold" d={`${scallop(300, 316, 47, 14)}${ring(300, 316, 36)}`} /><circle className="novel-cut novel-cut-glow" cx="300" cy="316" r="36" /><Cut tone="gold" d="M296 362H304V446H296ZM270 446H330V456H270Z" /><Punch d={ring(300, 316, 42)} gap={9} size={3} />
    <HangingLamp x={300} y={150} /><Ground y={500} />
  </>
)

export const highWindows = (
  <><Cut tone="far" d={`M-900-400H1500V520H-900Z${arch(56, 330, 92, 236, 5)}${arch(452, 330, 92, 236, 5)}`} /><Tree x={102} y={330} s={0.8} /><Tree x={498} y={330} s={0.8} /><Punch d="M-900 366H1500M-900 380H1500" gap={12} size={3.6} /></>
)
export const outerRoom = (
  <>
    {[-14, 196, 404, 614].map((x) => <g key={x}><Cut tone="mid" d={`M${x - 15} 500V92H${x + 15}V500ZM${x - 26} 92L${x - 18} 62H${x + 18}L${x + 26} 92ZM${x - 26} 500V482H${x + 26}V500Z`} /><Punch d={`M${x} 106V474M${x - 16} 78H${x + 18}`} gap={14} size={4} /></g>)}
    <Cut tone="brick" d={`M-900-400H1500V66H-900Z`} /><Punch d="M-900 54H1500" gap={12} size={5} />
    <Line d="M300-300V96M300 128Q240 150 238 122M300 128Q360 150 362 122M300 128Q272 160 266 134M300 128Q328 160 334 134" w={4} /><circle className="novel-cut novel-cut-glow" cx="300" cy="116" r="92" />
    {[238, 266, 300, 334, 362].map((x) => <path key={x} className="novel-flame" d={`M${x} ${x === 300 ? 66 : 92}q8 14 0 24q-8-10 0-24Z`} />)}<Punch d="M250 156Q300 196 350 156M266 158Q300 180 334 158" gap={9} size={4.4} />
    <Cut tone="cloth" d="M232 400Q234 350 300 348Q366 350 368 400V446H232ZM220 416h22v72h-22ZM358 416h22v72h-22ZM232 446H368V470H232Z" /><Punch d="M250 384Q300 356 350 384M248 412H352M244 458H356" gap={11} size={3.6} /><Ground y={500} />
  </>
)

export const courtFar = <><Tree x={300} y={430} s={1.3} /></>
export const courtyard = (
  <>
    <Cut tone="brick" d={`M-900-400H1500V520H-900Z${arch(-84, 500, 150, 372)}${arch(108, 500, 384, 440, 9)}${arch(534, 500, 150, 372)}`} />
    <Punch d={arch(96, 500, 408, 454, 9)} gap={12} size={4.4} /><Punch d="M86 500V120M514 500V120" gap={12} size={3.6} />
    <Cut tone="cloth" d="M258 440H342L334 502H266Z" /><Punch d="M268 456H334" gap={9} size={3.4} /><Flower x={300} y={404} r={17} stem={36} /><Flower x={280} y={416} r={12} stem={24} tone="brick" /><Flower x={321} y={414} r={12} stem={26} tone="brick" />
    <HangingLamp x={300} y={132} /><Ground y={500} />
  </>
)
