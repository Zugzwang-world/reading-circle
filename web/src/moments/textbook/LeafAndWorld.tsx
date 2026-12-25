// Section 3: where it all goes. Sugar stays in the plant, down to a potato in the soil; oxygen goes out to whoever breathes.
import { Patch, oval } from './Patch'

export default function LeafAndWorld() {
  return (
    <g>
      <path d="M-6 392C80 380 170 398 250 390S370 384 408 390V506H-6Z" className="textbook-scene-soil" />
      {[420, 452, 484].map((y, i) => <path key={y} d={`M${-4 + i * 9} ${y}C90 ${y - 9} 190 ${y + 10} 404 ${y - 4}`} className="textbook-scene-soil-stitch" />)}

      <path d="M104 100C112 180 100 300 108 396C112 420 120 430 126 440" className="textbook-scene-stem" />
      <path d="M104 100C112 180 100 300 108 396C112 420 120 430 126 440" className="textbook-scene-stem-stitch" />
      <path d="M108 396C96 424 66 430 34 446M108 396C100 440 66 462 40 486M112 412C150 424 178 416 206 430" className="textbook-scene-root" />
      <Patch d="M80 446C88 424 122 420 150 426C182 432 196 454 180 472C162 492 112 492 92 480C78 472 74 460 80 446Z" dye="tuber" />
      <path d="M104 440l5 3M166 442l5-3M150 482l5 2" className="textbook-scene-eye" />

      <Patch d="M-10 22C70 -24 250 -14 322 146C230 178 80 176 -10 128Z" dye="leaf" edge={10} />
      <path d="M-10 78C90 62 210 84 312 142M60 70C90 44 120 30 160 20M128 78C160 54 190 44 224 42M196 94C222 76 246 72 268 78M66 72C92 104 112 128 138 158M136 80C164 110 188 132 214 156M204 98C228 120 244 136 262 150" className="textbook-scene-leafvein" />
      <Patch d="M108 236C150 206 186 214 206 244C176 262 140 264 108 246Z" dye="leaf" />
      <Patch d="M104 330C76 300 40 302 18 322C44 346 76 350 104 340Z" dye="leaf" />
      <path d="M108 242C140 232 170 234 200 244M104 336C78 324 50 318 24 322" className="textbook-scene-leafvein" />
      <g className="textbook-scene-guard textbook-scene-guard--left"><Patch d="M262 128C276 122 284 132 282 142C278 154 264 154 256 146Z" dye="guard" /></g>
      <g className="textbook-scene-guard textbook-scene-guard--right"><Patch d="M322 128C306 122 298 132 300 142C304 154 320 156 328 146Z" dye="guard" /></g>

      {/* someone who breathes, and a cow who does too */}
      <g className="textbook-scene-person" transform="translate(-20 0)">
        <Patch d={oval(254, 312, 11, 12)} dye="skin-tone" stitch="none" edge={0} />
        <path d="M242 312C240 292 268 292 267 312C266 304 260 302 254 303C248 303 243 306 242 312Z" className="textbook-scene-hair" />
        <Patch d="M246 328C252 324 258 324 264 328L276 390H234Z" dye="kurta" />
      </g>
      <g className="textbook-scene-cow">
        <Patch d="M296 344C310 338 340 338 352 344C360 348 360 372 352 374H302C294 372 290 350 296 344Z" dye="cow" stitch="dark" />
        <path d="M302 372V390M314 374V390M340 374V390M351 372V390M356 348C364 352 364 366 362 376" className="textbook-scene-leg" />
        <Patch d="M278 334C284 328 296 330 300 338C302 350 296 360 288 362C280 360 276 344 278 334Z" dye="cow" stitch="none" />
        <path d="M280 332C276 326 277 322 281 320M297 332C301 326 301 322 298 319" className="textbook-scene-horn" />
      </g>
      {[[330, 204], [352, 268], [196, 300], [300, 270], [376, 176]].map(([x, y]) => <path key={x} d={`M${x} ${y}c8-7 16 5 24-2s8-9 2-10`} className="textbook-scene-breeze" />)}
      {[[352, 40], [378, 96], [336, 84]].map(([x, y]) => <g key={x} className="textbook-scene-pair"><circle cx={x} cy={y} r="4.5" /><circle cx={x + 8} cy={y + 2} r="4.5" /></g>)}
    </g>
  )
}
