// Section 1: a leaf cut open. Sun above, soil below, one vein running up from the roots, one stoma open to the air.
import { Patch, drop, oval, pill } from './Patch'

const columns = [100, 139, 178, 217, 256, 295, 334, 373]
const spongy = ['M118 206c14-12 38-10 44 4s-6 34-26 34-32-26-18-38Z', 'M184 200c20-8 48-6 58 8s0 40-28 42-52-40-30-50Z', 'M266 204c16-10 40-6 46 8s-6 30-24 32-38-28-22-40Z', 'M336 200c18-8 42-2 44 14s-12 32-30 30-34-36-14-44Z', 'M146 258c14-8 38-4 42 6s-8 18-24 18-30-16-18-24Z', 'M218 262c14-8 36-4 38 6s-10 16-22 16-28-16-16-22Z', 'M356 258c12-6 32-2 34 8s-8 16-20 16-24-18-14-24Z']

export default function LeafSlice() {
  return (
    <g>
      <g className="textbook-scene-sun">
        {Array.from({ length: 9 }, (_, i) => <path key={i} d="M40 -4V-20" transform={`rotate(${i * 40 + 6} 40 34)`} className="textbook-scene-ray" />)}
        <Patch d={oval(40, 34, 25, 25)} dye="sun" stitch="dark" />
      </g>
      {[150, 232, 314].map((x) => <path key={x} d={`M${x} ${22 + (x % 3) * 6}l-14 48`} className="textbook-scene-lightfall" />)}

      {/* the leaf: clear skin, tall cells, loose cells, skin again */}
      <path d="M92 92C180 80 300 84 410 92V302C340 308 330 306 326 304L290 304C240 308 150 304 92 300C78 240 78 150 92 92Z" className="textbook-scene-airspace" />
      <Patch d="M90 90C180 78 300 82 412 90V102C300 95 190 93 90 103Z" dye="skin" />
      {columns.map((x, i) => (
        <g key={x}>
          <Patch d={pill(x, 110, 31, 80, 13)} dye="cell" />
          {[126, 146, 166].map((y, j) => <path key={y} d={oval(x + (j + i) % 2 * 13 + 9, y, 5, 8)} className="textbook-scene-chloroplast" />)}
        </g>
      ))}
      {spongy.map((d, i) => <Patch key={i} d={d} dye="cell" />)}
      {[[134, 226], [150, 216], [204, 214], [222, 236], [282, 216], [296, 228], [350, 214], [364, 230], [164, 270], [234, 272], [372, 268]].map(([x, y]) => <path key={`${x}${y}`} d={oval(x, y, 7, 5)} className="textbook-scene-chloroplast" />)}
      <Patch d="M92 292C150 296 220 298 268 294V304C220 309 150 308 92 303Z" dye="skin" />
      <Patch d="M350 294C370 296 390 296 412 293V304C390 307 370 307 350 304Z" dye="skin" />
      <g className="textbook-scene-guard textbook-scene-guard--left"><Patch d="M274 286C296 280 302 292 300 300C296 312 280 312 270 304Z" dye="guard" /></g>
      <g className="textbook-scene-guard textbook-scene-guard--right"><Patch d="M344 286C322 280 316 292 318 300C322 312 338 312 348 304Z" dye="guard" /></g>

      {/* soil, then the roots, stem and vein on top of it */}
      <path d="M-6 408C70 396 150 414 236 404S360 398 408 408V506H-6Z" className="textbook-scene-soil" />
      {[428, 452, 480].map((y, i) => <path key={y} d={`M${-4 + i * 9} ${y}C90 ${y - 9} 190 ${y + 10} 404 ${y - 4}`} className="textbook-scene-soil-stitch" />)}
      <path d="M68 400C64 430 40 446 14 470M68 404C72 440 96 452 124 476M68 404C66 446 66 470 60 498M40 446C30 446 18 444 6 450M96 456C108 456 118 452 130 454" className="textbook-scene-root" />
      <path d="M68 414C70 360 66 320 68 268C70 232 86 222 128 196" className="textbook-scene-stem" />
      <path d="M68 268C76 250 100 250 196 252C250 254 300 252 392 246M112 250C126 238 132 230 138 214M196 252C206 238 208 230 210 216" className="textbook-scene-vein" />
      <path d="M68 410C70 360 66 320 68 268C70 250 100 250 196 252" className="textbook-scene-stem-stitch" />
      {[[178, 448, 1], [206, 482, 0.8], [316, 446, 1.1], [346, 476, 0.9], [152, 488, 0.7], [286, 486, 0.7]].map(([x, y, s]) => <path key={`${x}`} d={drop(x, y, s)} className="textbook-scene-water" />)}
      {[[236, 372], [366, 352], [204, 340], [378, 388]].map(([x, y]) => <path key={x} d={`M${x} ${y}c8-7 16 5 24-2s8-9 2-10`} className="textbook-scene-breeze" />)}
    </g>
  )
}
