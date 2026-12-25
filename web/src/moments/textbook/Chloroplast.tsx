// Section 2: inside one chloroplast. Stacks of thylakoids catch the light above; the Calvin cycle turns in the stroma below.
import { Patch, drop, oval, pill } from './Patch'

const stacks = [{ x: 74, y: 96, w: 140, n: 6 }, { x: 26, y: 192, w: 122, n: 3 }]
const speckles = Array.from({ length: 34 }, (_, i) => ({ x: 34 + ((i * 67) % 236), y: 186 + ((i * 43) % 240) }))

export default function Chloroplast() {
  return (
    <g>
      <g className="textbook-scene-sun">
        {Array.from({ length: 9 }, (_, i) => <path key={i} d="M36 -8V-22" transform={`rotate(${i * 40 + 6} 36 26)`} className="textbook-scene-ray" />)}
        <Patch d={oval(36, 26, 21, 21)} dye="sun" stitch="dark" />
      </g>
      {[186, 216, 70].map((x) => <path key={x} d={`M${x} ${20 + (x % 4) * 5}l-9 40`} className="textbook-scene-lightfall" />)}

      <Patch d="M154 70C250 66 300 150 302 262C304 380 250 456 158 458C62 458 6 380 6 264C6 150 64 74 154 70Z" dye="chloroplast" edge={10} />
      <path d="M154 86C240 82 286 158 287 262C288 370 240 441 158 443C74 443 21 370 21 264C21 158 76 88 154 86Z" className="textbook-scene-stroma" />
      {speckles.map((s) => <circle key={`${s.x}-${s.y}`} cx={s.x} cy={s.y} r="1.6" className="textbook-scene-speckle" />)}

      <path d="M208 150C240 158 240 196 212 204C190 210 170 208 142 212" className="textbook-scene-lamella" />
      {stacks.map((s) => Array.from({ length: s.n }, (_, i) => (
        <Patch key={`${s.y}${i}`} d={pill(s.x + (i % 2) * 4, s.y + i * 15, s.w, 9)} dye="disc" edge={4} />
      )))}

      <g className="textbook-scene-wheel">
        <circle cx="170" cy="395" r="50" className="textbook-scene-wheel-cloth" />
        <circle cx="170" cy="395" r="50" className="textbook-scene-wheel-stitch" />
        {[0, 120, 240].map((a) => <path key={a} d="M164 338l13 7-13 7" transform={`rotate(${a + 20} 170 395)`} className="textbook-scene-wheel-head" />)}
      </g>

      {[[322, 236, 1.1], [382, 224, 0.8], [336, 186, 0.7]].map(([x, y, s]) => <path key={x} d={drop(x, y, s)} className="textbook-scene-water" />)}
      {[[314, 30], [384, 22], [368, 92]].map(([x, y]) => <g key={x} className="textbook-scene-pair"><circle cx={x} cy={y} r="4.5" /><circle cx={x + 8} cy={y + 2} r="4.5" /></g>)}
      {[[330, 370], [312, 292]].map(([x, y]) => <path key={x} d={`M${x} ${y}c8-7 16 5 24-2s8-9 2-10`} className="textbook-scene-breeze" />)}
      {[[352, 440], [262, 478], [366, 486]].map(([x, y]) => <path key={x} d={`M${x} ${y - 8}l7 4v8l-7 4-7-4v-8Z`} className="textbook-scene-crystal" />)}
    </g>
  )
}
