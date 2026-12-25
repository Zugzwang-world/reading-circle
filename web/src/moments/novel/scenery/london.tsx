// The London of the two Holmes stories: the chapel, the League's bare office, the pawnbroker's square, Fleet
// Street, a concert hall, the bank cellar, the mews behind the villa and a quiet street.
// The tall or dark things stand at the edges, so the puppets have the middle of the cloth.
import { arch, Bars, box, Cut, Flower, Ground, HangingLamp, Line, Punch, range, ring, scallop, Tree } from './cut'
import { Sun } from './village'

// A tall window or doorway that comes to a point.
const lancet = (x: number, base: number, w: number, h: number) =>
  `M${x} ${base}V${base - h + w * 0.8}Q${x} ${base - h + w * 0.25} ${x + w / 2} ${base - h}Q${x + w} ${base - h + w * 0.25} ${x + w} ${base - h + w * 0.8}V${base}Z`

// The chapel where the wedding is: three tall windows of coloured glass, the altar and its candles, the pew ends.
const glass = [[64, 330, 80, 240], [250, 318, 100, 280], [456, 330, 80, 240]] as const
export const chapelWall = (
  <>
    <Cut tone="far" d={`M-900-400H1500V520H-900Z${glass.map(([x, b, w, h]) => lancet(x, b, w, h)).join('')}`} />
    <Punch d={range(9).map((i) => `M${-300 + (i % 2) * 24} ${40 + i * 40}H900`).join('')} gap={48} size={4} />
    {glass.map(([x, b, w, h]) => (
      <g key={x}>
        <Cut tone="glow" d={lancet(x, b, w, h)} />
        {range(4).map((i) => {
          const y = b - 26 - i * (h / 5), mid = x + w / 2
          return <Cut key={i} tone={i % 2 ? 'water' : 'cloth'} d={`M${mid} ${y - 22}L${mid + w * 0.26} ${y}L${mid} ${y + 22}L${mid - w * 0.26} ${y}Z`} />
        })}
        <Line d={`${lancet(x, b, w, h)}M${x + w / 2} ${b}V${b - h}${range(4).map((i) => `M${x} ${b - 26 - i * (h / 5)}h${w}`).join('')}`} w={3.4} />
      </g>
    ))}
  </>
)
const Column = ({ x }: { x: number }) => (
  <><Cut tone="mid" d={`${box(x - 13, 130, 26, 376)}${box(x - 22, 116, 44, 16)}${box(x - 22, 490, 44, 16)}`} /><Punch d={`M${x} 144V484`} gap={16} size={4} /></>
)
const Pew = ({ x }: { x: number }) => (
  <>
    <Cut tone="near" d={`M${x} 508V428q0-24 20-24t20 24v80Z`} /><Cut tone="mid" d={`${box(x + 40, 436, 50, 14)}${box(x + 40, 470, 50, 12)}`} />
    <Punch d={ring(x + 20, 430, 9)} gap={7} size={3} />
  </>
)
const Candle = ({ x, y }: { x: number; y: number }) => (
  <>
    <circle className="novel-cut novel-cut-glow" cx={x} cy={y - 62} r="26" />
    <Cut tone="gold" d={`M${x - 13} ${y}h26l-7-9h-3V${y - 46}h-6V${y - 9}h-3Z`} />
    <path className="novel-flame" d={`M${x} ${y - 68}q8 13 0 20q-8-7 0-20Z`} />
  </>
)
export const chapel = (
  <>
    <Column x={20} /><Column x={580} />
    <Cut tone="mid" d={box(176, 478, 248, 30)} /><Punch d="M188 493H412" gap={14} size={3.4} />
    <Cut tone="cloth" d={`M208 380H392V478H208Z`} /><Cut tone="page" d={`M198 370H402V396${range(12).map(() => 'q-8.5 14-17 0').join('')}Z`} />
    <Punch d="M222 440H378M222 456H378" gap={12} size={3.6} />
    <Cut tone="gold" d="M294 370V306H272V292H294V270H306V292H328V306H306V370Z" />
    <Candle x={234} y={370} /><Candle x={366} y={370} />
    <Pew x={-58} /><Pew x={32} /><g transform="translate(600 0) scale(-1 1)"><Pew x={-58} /><Pew x={32} /></g>
    <Ground y={502} />
  </>
)

// The League's office: nothing in it but a deal table and two wooden chairs.
export const officeWall = (
  <>
    <Cut tone="far" d={`M-900-400H1500V520H-900Z${box(424, 112, 120, 176)}`} />
    <Punch d="M-300 62H900M-300 370H900M-300 382H900" gap={13} size={3.6} />
    <Cut tone="glow" d={box(424, 112, 120, 176)} /><Bars x={424} y={112} w={120} h={176} n={1} /><Cut tone="mid" d={`${box(412, 288, 144, 12)}${box(412, 100, 144, 12)}`} />
  </>
)
const Chair = ({ x, turn }: { x: number; turn: 1 | -1 }) => (
  <g transform={`translate(${x} 506) scale(${turn} 1)`}>
    <Line tone="near" d="M-34 0L-30-188M-30-86H38M-30-174H-4M-30-148H-4M-30-122H-4M34-86L40 0M-4-176V-86M-30-34H36" w={9} />
    <Cut tone="gold" d={box(-36, -96, 80, 12)} />
  </g>
)
export const office = (
  <>
    <Cut tone="mid" d={`M42 506V142H156V506Z${box(56, 158, 86, 96)}`} /><Cut tone="far" d={box(56, 158, 86, 96)} />
    <Punch d={`M68 172h62v68h-62ZM68 282h62v84h-62ZM68 396h62v88h-62Z`} gap={11} size={3.6} /><circle className="novel-cut novel-cut-gold" cx="138" cy="344" r="7" />
    <Cut tone="gold" d={`${box(180, 394, 240, 18)}${box(194, 412, 16, 94)}${box(390, 412, 16, 94)}${box(210, 412, 180, 26)}`} />
    <Punch d="M192 403H410" gap={15} size={3.6} /><circle className="novel-cut novel-cut-near" cx="300" cy="425" r="4" />
    <Cut tone="brick" d="M214 394V370Q242 360 260 372Q278 360 306 370V394Q278 386 260 396Q242 386 214 394Z" /><Punch d="M222 376H250M270 376H298" gap={6} size={2.4} />
    <Cut tone="page" d="M320 394l6-18h46l-6 18Z" /><Line tone="near" d="M326 384h36" w={2} />
    <Cut tone="near" d="M382 394v-18q0-6 6-6h8q6 0 6 6v18Z" /><Cut tone="page" d="M390 372Q396 326 428 306Q430 342 394 372Z" /><Line tone="near" d="M392 372Q404 338 424 314" w={1.6} />
    <Chair x={44} turn={1} /><Chair x={556} turn={-1} />
    <Ground y={502} />
  </>
)

// Saxe-Coburg Square by day: the dingy houses, and the corner shop with its three gilt balls and its brown board.
const Terrace = ({ top }: { top: number }) => (
  <>
    <Cut tone="far" d={`M-320 440V${top}${range(12).map((i) => `h14v-30h10v-10h8v10h10v30h58v${i % 2 ? 16 : -16}`).join('')}V440Z`} />
    <Punch d={range(24).map((i) => `M${-296 + i * 52} ${top + 34}v28M${-296 + i * 52} ${top + 92}v28`).join('')} gap={7} size={9} />
  </>
)
export const squareHouses = <><Sun x={84} y={86} r={28} /><Terrace top={232} /></>
const ThreeBalls = () => (
  <>
    <Line tone="near" d="M248 130V34H350M248 66L276 34M276 34V62M326 34V62M301 34V86" w={5} />
    {[[276, 74], [326, 74], [301, 100]].map(([x, y]) => (
      <g key={x}><circle className="novel-cut novel-cut-gold" cx={x} cy={y} r="18" /><circle className="novel-cut novel-cut-gold" cx={x} cy={y} r="18" /><Punch d={`M${x - 10} ${y - 3}q3-9 12-9`} gap={5} size={3} /></g>
    ))}
  </>
)
const Sash = ({ x }: { x: number }) => (
  <><Cut tone="glow" d={box(x, 214, 70, 76)} /><Bars x={x} y={214} w={70} h={76} n={1} /><Cut tone="mid" d={box(x - 7, 290, 84, 9)} /></>
)
export const pawnshop = (
  <>
    <ThreeBalls />
    <Cut tone="brick" d={`M134 506V134H466V506Z${box(172, 214, 70, 76)}${box(358, 214, 70, 76)}${box(156, 340, 190, 126)}${box(366, 340, 76, 166)}`} />
    <Cut tone="mid" d="M122 134L142 116H458L478 134Z" /><Punch d="M146 198H454" gap={11} size={3.6} />
    <Sash x={172} /><Sash x={358} />
    <path className="novel-cut novel-cut-near" d={box(150, 142, 300, 44)} />
    <text x="300" y="173" textAnchor="middle" style={{ fill: 'var(--cotton)', fontSize: 26, fontWeight: 700, letterSpacing: 3 }}>JABEZ WILSON</text>
    <Cut tone="glow" d={box(156, 340, 190, 126)} /><Line d={`${box(156, 340, 190, 126)}M156 412H346`} w={5} />
    <Cut tone="gold" d={ring(186, 376, 20)} /><Line tone="near" d="M186 376V364M186 376h9" w={2.6} />
    <Cut tone="brick" d="M248 408q-18-6-12-20q4-8-2-14q-4-18 14-18t14 18q-6 6-2 14q6 14-12 20Z" /><Line tone="near" d="M248 354v-6M248 366v34" w={3} />
    <Cut tone="gold" d="M298 404q-16-26 6-30h16q22 4 6 30ZM326 382q18-10 18 4l-6 2q0-8-10 0Z" />
    <Line tone="near" d="M168 452h40M226 448h26M276 452h54" w={5} />
    <Cut tone="near" d={`M366 506V340H442V506Z${box(378, 354, 52, 56)}`} /><Cut tone="glow" d={box(378, 354, 52, 56)} /><circle className="novel-cut novel-cut-gold" cx="380" cy="428" r="5" />
    <Cut tone="mid" d={box(148, 466, 208, 40)} /><Punch d="M160 484H346" gap={14} size={3.6} />
    {[30, 90, 510, 574].map((x) => <g key={x}><Cut tone="moss" d={scallop(x, 458, 36, 9)} /><Punch d={ring(x, 458, 22)} gap={9} size={3} /></g>)}
    <Line tone="near" d={`M-300 448H116M484 448H900${range(36).map((i) => (i > 13 && i < 22 ? '' : `M${-300 + i * 30} 506V434`)).join('')}`} w={4} />
    <Ground y={502} />
  </>
)

// Fleet Street, with St Paul's beyond it, the stair up to the office, and red heads as far as anyone can see.
export const fleetSky = (
  <>
    <Sun x={520} y={74} r={26} />
    <Cut tone="far" d="M228 330V206H244V188H236Q240 100 290 92V66H286V58H297V40H303V58H314V66H310V92Q360 100 364 188H356V206H372V330Z" />
    <Punch d="M248 198H352M260 172Q266 118 300 102Q334 118 340 172M300 104V176" gap={11} size={3.6} />
    <Punch d={range(8).map((i) => `M${244 + i * 16} 224V290`).join('')} gap={10} size={5} />
    <Cut tone="far" d={`M-320 440V250${range(16).map((i) => `h62v${[34, -22, 18, -30][i % 4]}h14v${[-34, 22, -18, 30][i % 4]}`).join('')}V440Z`} />
  </>
)
const Block = ({ x, top, w }: { x: number; top: number; w: number }) => {
  const panes = range(Math.floor(w / 46)).flatMap((i) => range(3).map((j) => box(x + 14 + i * 46, top + 30 + j * 68, 26, 42))).join('')
  return (
    <>
      <Cut tone="brick" d={`M${x} 506V${top}H${x + w}V506Z${panes}`} /><Cut tone="glow" d={panes} />
      <Cut tone="mid" d={box(x - 6, top - 12, w + 12, 14)} /><Punch d={`M${x + 4} ${top + 14}h${w - 8}`} gap={11} size={3.6} />
    </>
  )
}
const RedHead = ({ x, y }: { x: number; y: number }) => (
  <>
    <Cut tone="mid" d={`M${x - 22} 506V${y + 38}q2-24 22-24t22 24V506Z`} /><Cut tone="gold" d={ring(x, y, 13)} />
    <path className="novel-cut" style={{ fill: 'color-mix(in srgb, var(--madder) 78%, var(--turmeric))' }} d={`M${x - 15} ${y + 1}q-4-20 15-21q19 1 15 21q-6-12-15-9q-10-4-15 9Z`} />
  </>
)
export const fleetStreet = (
  <>
    <Block x={-290} top={130} w={230} /><Block x={-42} top={158} w={184} /><Block x={462} top={146} w={184} /><Block x={664} top={120} w={230} />
    <Cut tone="near" d={arch(486, 388, 76, 130, 5)} /><Line tone="gold" d="M492 388L556 286M492 366h16M506 344h16M520 322h16M534 300h16" w={4} />
    {range(22).map((i) => <RedHead key={i} x={-190 + i * 47} y={398 + ((i * 31) % 26)} />)}
    {range(21).map((i) => <RedHead key={i} x={-164 + i * 47} y={440 + ((i * 17) % 20)} />)}
    <Ground y={502} />
  </>
)

// St James's Hall: the organ pipes, two chandeliers, and a violinist on the platform.
export const hallWall = (
  <>
    <Cut tone="far" d={`M-900-400H1500V520H-900Z${arch(20, 340, 104, 232, 7)}${arch(476, 340, 104, 232, 7)}`} />
    <Punch d={`${arch(10, 340, 124, 246, 7)}${arch(466, 340, 124, 246, 7)}`} gap={13} size={4} />
    {range(13).map((i) => {
      const x = 196 + i * 16.4, top = 104 + Math.abs(6 - i) * 15
      return <g key={i}><Cut tone="gold" d={`M${x} 330V${top}q6-11 12 0V330Z`} /><circle className="novel-cut novel-cut-near" cx={x + 6} cy="292" r="3.4" /></g>
    })}
    <Cut tone="mid" d={box(184, 330, 232, 16)} />
    <HangingLamp x={122} y={128} /><HangingLamp x={478} y={128} />
  </>
)
export const concertHall = (
  <>
    <Cut tone="brick" d={box(92, 364, 416, 20)} /><Cut tone="mid" d="M104 384H496V506H104Z" />
    <Punch d={`M108 374H492${range(8).map((i) => `M${134 + i * 48} 406V484`).join('')}`} gap={11} size={3.8} />
    <g transform="translate(0 -40)">
      <Cut tone="near" d="M284 404L290 356L282 318Q284 296 302 294Q320 298 318 320L312 356L322 404H310L301 364L296 404Z" />
      <Cut tone="near" d={ring(300, 277, 15)} />
      <g transform="rotate(-18 324 300)"><Cut tone="gold" d="M304 297q10-12 21-5q6 4 13 0q14-3 14 9t-14 9q-7-4-13 0q-11 7-21-5q-4-4 0-8Z" /><Line tone="near" d="M340 301h30" w={4} /></g>
      <Line tone="near" d="M290 322L322 318L356 298M312 318L338 338L350 301M322 270L358 330" w={5} />
      <Line d="M390 404V344M374 404h32" w={4} /><Cut tone="page" d="M370 344l8-28h34l-8 28Z" />
    </g>
    {range(9).filter((i) => i !== 4).map((i) => <Flower key={i} x={120 + i * 45} y={384} r={9} tone={i % 2 ? 'cloth' : 'gold'} />)}
    {[-190, -126, -62, 2, 68, 532, 598, 662, 726, 790].map((x) => <Cut key={x} tone="near" d={`M${x - 30} 508q2-32 30-34q28 2 30 34Z${ring(x, 462, 14)}`} />)}
    <Ground y={506} />
  </>
)

// The cellar of the City bank: stone arches, crates of gold, and one lantern.
const vaultArch = (x: number, w: number, top: number) => `M${x} 506V${top + w * 0.42}Q${x} ${top} ${x + w / 2} ${top}Q${x + w} ${top} ${x + w} ${top + w * 0.42}V506`
export const vaultWall = (
  <>
    <Cut tone="far" d="M-900-400H1500V520H-900Z" />
    <Punch d={range(12).map((i) => `M${-320 + (i % 2) * 22} ${30 + i * 38}H920`).join('')} gap={44} size={5} />
    {[[-250, 340, 120], [90, 420, 76], [510, 340, 120]].map(([x, w, top]) => (
      <g key={x}><Line tone="near" d={vaultArch(x, w, top)} w={16} /><Punch d={vaultArch(x, w, top)} gap={30} size={5} /><Line d={vaultArch(x + 26, w - 52, top + 28)} w={5} /></g>
    ))}
  </>
)
const Crate = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <>
    <Cut tone="brick" d={box(x, y, w, h)} />
    <Line tone="near" d={`${box(x, y, w, h)}M${x + 8} ${y + 8}H${x + w - 8}V${y + h - 8}H${x + 8}ZM${x + 8} ${y + h - 8}L${x + w - 8} ${y + 8}`} w={4} />
    <Punch d={`M${x + 4} ${y + 4}H${x + w - 4}`} gap={12} size={3} />
  </>
)
export const vault = (
  <>
    <Crate x={-96} y={414} w={92} h={92} /><Crate x={0} y={430} w={96} h={76} /><Crate x={-52} y={340} w={86} h={74} /><Crate x={20} y={372} w={62} h={58} />
    <Crate x={506} y={420} w={94} h={86} /><Crate x={604} y={414} w={92} h={92} /><Crate x={528} y={342} w={82} h={78} /><Crate x={556} y={286} w={60} h={56} />
    <Crate x={228} y={436} w={74} h={70} /><Crate x={302} y={450} w={68} h={56} />
    <circle className="novel-cut novel-cut-glow" cx="264" cy="402" r="86" /><circle className="novel-cut novel-cut-glow" cx="264" cy="402" r="46" />
    <Line tone="near" d="M252 380q12-22 24 0" w={3.4} /><Cut tone="near" d="M246 380H282L286 436H242ZM253 387L250 429H278L275 387Z" />
    <path className="novel-flame" d="M264 392q12 17 0 30q-12-13 0-30Z" />
    <Ground y={502} tone="dusk" /><Line tone="near" d={`M-300 504H900${range(18).map((i) => `M${-270 + i * 66} 504l-12 18`).join('')}`} w={3} />
  </>
)

// The stables in the lane beside Briony Lodge: the garden wall beyond, two horses looking out, hay and a wheel.
export const mewsWall = (
  <>
    <Tree x={214} y={340} s={0.9} /><Tree x={396} y={340} s={1.05} />
    <Cut tone="far" d={box(-900, 290, 2400, 230)} /><Cut tone="mid" d={box(-900, 278, 2400, 14)} />
    <Punch d={range(5).map((i) => `M${-300 + (i % 2) * 28} ${318 + i * 34}H900`).join('')} gap={56} size={5} />
  </>
)
const Stable = () => (
  <>
    <Cut tone="brick" d={`M-280 506V128H232V506Z${box(108, 152, 96, 354)}`} />
    <Cut tone="near" d="M-300 134L-264 90H214L254 134Z" /><Punch d="M-290 122H242M-270 104H224M-280 160H100M-280 456H100" gap={14} size={4} />
    <Cut tone="glow" d={box(108, 152, 96, 122)} /><Line tone="near" d={box(108, 152, 96, 354)} w={6} />
    <Cut tone="near" d="M120 274Q114 230 136 206L134 174L150 192L160 172L164 196Q188 212 202 244Q206 260 192 262Q182 264 170 250L158 242Q162 258 170 274Z" />
    <circle className="novel-cut novel-cut-page" cx="160" cy="214" r="4.2" />
    <Cut tone="mid" d={box(104, 274, 104, 232)} /><Line tone="near" d="M110 282L202 498M110 498L202 282M104 274H208M104 390H208" w={5} />
  </>
)
export const mews = (
  <>
    <Stable /><g transform="translate(600 0) scale(-1 1)"><Stable /></g>
    <Line d="M262 438a58 58 0 1 0 .1 0M262 496V380M204 438H320M221 397L303 479M221 479L303 397" w={7} /><circle className="novel-cut novel-cut-near" cx="262" cy="438" r="10" />
    <Cut tone="gold" d="M300 506Q306 446 346 440Q354 424 372 438Q414 440 420 506Z" /><Line tone="near" d="M318 494l18-30M344 498l6-40M372 494l-4-38M394 498l-16-28M352 440l12-16" w={2} />
    <Ground y={502} /><Punch d={range(2).map((i) => `M${-300 + i * 11} ${512 + i * 6}H900`).join('')} gap={22} size={5} />
  </>
)

// A quiet London street after dark, on the way home.
export const laneSky = (
  <>
    <circle className="novel-cut novel-cut-glow" cx="474" cy="90" r="54" /><path className="novel-cut novel-cut-page" d="M486 62a30 30 0 1 0 16 46a26 26 0 0 1-16-46Z" />
    <Cut tone="far" d={`M-320 520V210${range(10).map((i) => `h16v-34h11v-12h9v12h11v34h73v${i % 2 ? 22 : -22}`).join('')}V520Z`} />
  </>
)
const House = ({ x, top, lit }: { x: number; top: number; lit: number }) => {
  const panes = [0, 1].flatMap((i) => [0, 1].map((j) => [x + 22 + i * 68, top + 28 + j * 84]))
  return (
    <>
      <Cut tone="brick" d={`M${x} 506V${top}H${x + 150}V506Z${panes.map(([a, b]) => box(a, b, 40, 58)).join('')}`} />
      {panes.map(([a, b], i) => <g key={i}><Cut tone={i === lit ? 'glow' : 'dusk'} d={box(a, b, 40, 58)} /><Bars x={a} y={b} w={40} h={58} n={1} /></g>)}
      <Cut tone="mid" d={box(x - 4, top - 10, 158, 12)} /><Cut tone="near" d={lancet(x + 52, 506, 46, 112)} />
    </>
  )
}
export const lane = (
  <>
    <House x={-236} top={226} lit={3} /><House x={-72} top={250} lit={1} /><House x={94} top={276} lit={-1} />
    <House x={350} top={262} lit={2} /><House x={514} top={232} lit={-1} /><House x={680} top={250} lit={0} />
    <circle className="novel-cut novel-cut-glow" cx="297" cy="262" r="62" /><circle className="novel-cut novel-cut-glow" cx="297" cy="262" r="32" />
    <Cut tone="near" d="M293 506L295 292H299L301 506ZM284 506V492H310V506ZM279 240L286 292H308L315 240ZM285 245H309L303 286H291ZM275 240Q297 214 319 240ZM280 316H314V322H280Z" />
    <path className="novel-flame" d="M297 252q9 15 0 25q-9-10 0-25Z" />
    <Line tone="near" d={`M-300 446H270M324 446H900${range(36).map((i) => (i > 18 && i < 22 ? '' : `M${-300 + i * 30} 506V434`)).join('')}`} w={4} />
    <Ground y={502} tone="dusk" />
  </>
)
