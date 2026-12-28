// The readers who get down at the last station, each with something to read, and the pigeons. Flat cloth pieces with a
// stitched hem, as Meera is drawn earlier. Feet stand at (0, 0), a grown person is 100 units tall and faces right.
const C = { skin: '#c08259', skin2: '#8a5a3c', skin3: '#a9744f', shade: '#7d3f31', hair: '#1c1420', grey: '#d8d4cb', ink: '#191b2e', cotton: '#f5f3ec', cream: '#f3ecd8', madder: '#b8323a', madderDeep: '#83222a', teal: '#1f7f86', deep: '#155a60', lac: '#d2447a', lacDeep: '#a82f5c', turmeric: '#f2b01e', gold: '#e3a52c', leaf: '#3f7a4e', leafDeep: '#2a5637', indigo: '#3a4b9c', walnut: '#7a5230', steel: '#cdd3df', steelDeep: '#8b93a8' }
const stitch = (c: string = C.cotton) => ({ fill: 'none', stroke: c, strokeWidth: 0.9, strokeDasharray: '2.4 2', strokeLinecap: 'round' as const })

/** How a person is walking: `step` swings the legs (-1 to 1) and is 0 when they stand. */
export interface Gait { step: number; lift: number }

/** Two legs from the hips. */
const Legs = ({ step, color, hip = -42, w = 7.5, spread = 5, shoe = C.ink }: { step: number; color: string; hip?: number; w?: number; spread?: number; shoe?: string }) => (
  <g strokeLinecap="round">
    {[-1, 1].map((a) => {
      const reach = -hip - 3, ang = a * step * 0.42, x = a * spread * (1 - Math.abs(step)), fx = x + Math.sin(ang) * reach, fy = hip + Math.cos(ang) * reach - Math.max(0, a * step) * 2.5
      return <g key={a}><path d={`M${a * 3.5} ${hip}L${fx} ${fy}`} stroke={color} strokeWidth={w} fill="none" /><path d={`M${fx - 1} ${fy + 1.6}h6`} stroke={shoe} strokeWidth="4" /></g>
    })}
  </g>
)
const Arm = ({ d, sleeve, skin = C.skin, at, w = 6 }: { d: string; sleeve: string; skin?: string; at: [number, number]; w?: number }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={sleeve} strokeWidth={w} /><circle cx={at[0]} cy={at[1]} r="3.1" fill={skin} /></g>
)
/** A face turned to the right. */
const Face = ({ x, y, skin, smile = true }: { x: number; y: number; skin: string; smile?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="10.5" fill={skin} />
    <path d="M10 -1.5q3 3.5 0 4.6" fill={skin} stroke={C.shade} strokeWidth=".7" />
    <circle cx="4.6" cy="-1.8" r="1.25" fill={C.ink} /><path d="M2.4 -5.2q2.6 -1.6 5 0" stroke={C.hair} strokeWidth="1" fill="none" strokeLinecap="round" />
    {smile && <path d="M3.2 4.6q2.8 2 5.2 -.2" stroke={C.shade} strokeWidth="1.2" fill="none" strokeLinecap="round" />}
    <circle cx="2.4" cy="2.6" r="2.2" fill="#d9584e" opacity=".28" />
  </g>
)

/** Meera: the teal kurta, the pink dupatta, jasmine in her bun, and her own book. */
export function Meera({ step, lift }: Gait) {
  const fly = Math.abs(step) * 4
  return (
    <g transform={`translate(0 ${-lift})`}>
      <path d={`M-4 -74C-14 -66 -18 -52 -${24 + fly} -${34 + fly}L-${16 + fly} -30C-11 -44 -8 -58 2 -70Z`} fill={C.lacDeep} />
      <circle cx="-9" cy="-92" r="7" fill={C.hair} />
      {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={-9 + Math.cos(2 + i * 0.55) * 7} cy={-92 - Math.sin(2 + i * 0.55) * 7} r="1.7" fill="#fbf8ee" />)}
      <Legs step={step} color={C.deep} />
      <Arm d={`M-5 -68L${-9 - step * 7} -54L${-8 - step * 12} -43`} sleeve={C.deep} at={[-8 - step * 12, -42]} />
      <path d="M-11 -74Q0 -79 11 -74L16 -31Q0 -27 -16 -31Z" fill={C.teal} />
      <path d="M-14.5 -35Q0 -31.5 14.5 -35" {...stitch()} />
      <path d="M-9 -74C-3 -66 4 -58 6 -46L14 -48C12 -62 7 -70 1 -77Z" fill={C.lac} /><path d="M-6 -73C0 -66 7 -58 9 -47" {...stitch(C.cream)} />
      <path d="M-2 -79v6h6v-6Z" fill={C.skin} />
      <Face x={2} y={-87} skin={C.skin} />
      <path d="M-8.5 -88C-10 -101 9 -103 12.5 -91C6 -95 3 -94 1 -90C-1 -86 -2 -81 -5 -79C-8 -81 -8.5 -84 -8.5 -88Z" fill={C.hair} />
      <circle cx="8.6" cy="-93" r="1.1" fill={C.madder} /><circle cx="-1" cy="-82" r="1.7" fill={C.gold} />
      {/* her book, held to her */}
      <g transform="rotate(6 14 -58)"><rect x="6" y="-68" width="15" height="20" rx="1.5" fill={C.madder} stroke={C.madderDeep} strokeWidth="1" /><path d="M19.6 -66.5V-49.5" stroke={C.cream} strokeWidth="2" /><path d="M9 -65h7v6h-7Z" {...stitch()} /><path d="M12 -48q0 5 3 8" stroke={C.turmeric} strokeWidth="1.6" fill="none" strokeLinecap="round" /></g>
      <Arm d="M0 -68L1 -52L13 -54" sleeve={C.teal} at={[15, -55]} />
    </g>
  )
}

/** A child holding up a drawing of the train. */
export function Child({ step, lift }: Gait) {
  return (
    <g transform={`translate(0 ${-lift})`}>
      <Legs step={step} color={C.skin3} hip={-34} w={7} shoe={C.madder} />
      <path d="M-10 -62Q0 -66 10 -62L19 -28Q0 -22 -19 -28Z" fill={C.gold} />
      <path d="M-17.5 -31.5Q0 -26 17.5 -31.5" fill="none" stroke={C.madder} strokeWidth="4" /><path d="M-15 -37Q0 -32 15 -37" {...stitch()} />
      <Face x={1} y={-76} skin={C.skin3} />
      <path d="M-9.5 -76C-12 -90 10 -92 11.5 -80C5 -83 0 -83 -3 -78C-5 -74 -5 -70 -8 -69Z" fill={C.hair} />
      {[[-13, -73], [-9, -88]].map(([x, y]) => <g key={y}><path d={`M${x} ${y}q-6 5 -5 12`} stroke={C.hair} strokeWidth="5.5" fill="none" strokeLinecap="round" /><circle cx={x} cy={y} r="3" fill={C.lac} /></g>)}
      {/* the drawing, held up in front */}
      <g transform="rotate(-7 26 -66)">
        <rect x="10" y="-83" width="38" height="29" rx="1.5" fill="#fffdf4" stroke="#b9ad8c" strokeWidth="1" />
        <circle cx="40" cy="-76" r="4" fill={C.turmeric} />
        <path d="M14 -62h9v-8h-9ZM25 -62h8v-6h-8ZM35 -62h8v-6h-8Z" fill="none" stroke={C.madder} strokeWidth="1.6" strokeLinejoin="round" /><path d="M25 -68h8M35 -68h8" stroke={C.indigo} strokeWidth="2" />
        {[16, 21, 27, 31, 37, 41].map((x) => <circle key={x} cx={x} cy="-60.5" r="1.7" fill={C.ink} />)}
        <path d="M12 -57q6 -2 12 0t12 0t10 0" stroke={C.turmeric} strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M17 -71v-4q3 -3 4 0" stroke={C.leaf} strokeWidth="1.3" fill="none" />
      </g>
      <Arm d="M-4 -57L2 -50L13 -56" sleeve={C.gold} skin={C.skin3} at={[13, -56]} w={5.5} />
    </g>
  )
}

/** An old man with a stick, and a book wrapped in newspaper. */
export function Elder({ step, lift }: Gait) {
  return (
    <g transform={`translate(0 ${-lift})`}>
      <Legs step={step * 0.7} color={C.skin2} hip={-40} w={6} shoe={C.walnut} />
      <path d="M-13 -48L14 -48L13 -15Q6 -12 1 -18Q-5 -11 -12 -15Z" fill={C.cream} /><path d="M1 -44V-18" stroke="#c9bfa0" strokeWidth="1.2" /><path d="M-12 -18Q-5 -14 1 -21Q6 -15 13 -18" fill="none" stroke={C.madder} strokeWidth="2.4" />
      <path d="M-11 -72Q0 -77 13 -71L15 -40Q0 -36 -14 -40Z" fill={C.cotton} />
      <path d="M-10 -72Q-4 -75 1 -73L2 -47L-12 -47Z M13 -71Q9 -74 6 -73L7 -47L14 -47Z" fill={C.walnut} /><path d="M-9 -50h9M8 -50h5" {...stitch()} />
      <Face x={5} y={-84} skin={C.skin2} smile={false} />
      <path d="M-5.5 -86C-6 -79 -2 -77 -1 -76C-8 -76 -10 -90 -3 -93C-1 -90 -5 -90 -5.5 -86Z" fill={C.grey} /><path d="M3 -94q5 -2 8 1" stroke={C.grey} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M7 -80.5q4 -2.6 8 .6q-4 3 -8 -.6Z" fill={C.grey} />
      <g fill="none" stroke={C.ink} strokeWidth="1"><circle cx="10" cy="-86" r="3.6" /><path d="M6.4 -86L-1 -87" /></g>
      {/* the parcel of newspaper under his arm, tied with red string */}
      <g transform="rotate(-9 -3 -55)"><rect x="-13" y="-65" width="23" height="17" rx="1.5" fill="#e6e1cf" stroke="#a9a28a" strokeWidth=".9" />{[-61.5, -58.5, -55.5, -52].map((y) => <path key={y} d={`M-11 ${y}h8M0 ${y}h8`} stroke="#77756a" strokeWidth=".9" strokeDasharray="3 1 2 1" />)}<path d="M-13 -56.5h23M-1 -65v17" stroke={C.madder} strokeWidth="1.1" /></g>
      <Arm d="M-5 -68L-12 -56L-3 -51" sleeve={C.cotton} skin={C.skin2} at={[-1, -51]} />
      <path d={`M24 -46L${28 - step * 7} 0`} stroke={C.walnut} strokeWidth="3" strokeLinecap="round" /><path d="M24 -46q-1 -6 -6 -4" stroke={C.walnut} strokeWidth="3" fill="none" strokeLinecap="round" />
      <Arm d="M7 -67L14 -52L24 -47" sleeve={C.cotton} skin={C.skin2} at={[24, -47]} />
    </g>
  )
}

/** A woman off to work, with her tiffin and a book. */
export function Aunty({ step, lift }: Gait) {
  const fly = Math.abs(step) * 4
  return (
    <g transform={`translate(0 ${-lift})`}>
      <path d={`M-6 -72C-16 -60 -18 -44 -${22 + fly} -${22 + fly}L-${12 + fly} -20C-10 -36 -9 -52 2 -66Z`} fill={C.leafDeep} />
      <circle cx="-9" cy="-84" r="7.5" fill={C.hair} />
      {[-1, 1].map((a) => <path key={a} d={`M${a * 3 + a * step * 13 - 1} -1.5h7`} stroke={C.madder} strokeWidth="4" strokeLinecap="round" />)}
      <path d={`M-11 -52L11 -52L${15 + Math.abs(step) * 5} -3Q0 1 ${-15 - Math.abs(step) * 5} -3Z`} fill={C.leaf} />
      <path d={`M${-14.6 - Math.abs(step) * 5} -7Q0 -3 ${14.6 + Math.abs(step) * 5} -7`} fill="none" stroke={C.gold} strokeWidth="3.4" />
      <path d="M3 -46L5 -8M-1 -46L-1 -8M7 -46L11 -9" stroke={C.leafDeep} strokeWidth="1" />
      <path d="M-10 -72Q0 -77 10 -72L11 -51L-11 -51Z" fill={C.madder} />
      <path d="M-10 -72C0 -64 6 -56 12 -52L11 -46C0 -50 -8 -60 -12 -68Z" fill={C.leaf} /><path d="M-10 -70C0 -62 6 -54 11.5 -50" fill="none" stroke={C.gold} strokeWidth="1.8" />
      <path d="M-2 -77v6h6v-6Z" fill={C.skin3} />
      <Face x={2} y={-85} skin={C.skin3} />
      <path d="M-8.5 -86C-10 -99 9 -101 12.5 -89C6 -93 3 -92 1 -88C-1 -84 -2 -79 -5 -77C-8 -79 -8.5 -82 -8.5 -86Z" fill={C.hair} />
      <circle cx="8.6" cy="-91" r="1.2" fill={C.madder} /><circle cx="-1" cy="-80" r="1.7" fill={C.gold} />
      <g transform="rotate(8 11 -60)"><rect x="7" y="-69" width="12" height="17" rx="1.2" fill={C.indigo} /><path d="M17.6 -67.5v14" stroke={C.cream} strokeWidth="1.8" /><path d="M9 -66h6v5h-6Z" {...stitch()} /></g>
      <Arm d="M3 -69L2 -55L12 -57" sleeve={C.madder} skin={C.skin3} at={[13, -57]} w={5.5} />
      {/* the tiffin carrier, three tins high */}
      <Arm d={`M-7 -68L${-13 - step * 3} -55L${-15 - step * 6} -43`} sleeve={C.madder} skin={C.skin3} at={[-15 - step * 6, -42]} w={5.5} />
      <g transform={`translate(${-15 - step * 6} -41) rotate(${step * 6})`}>
        <path d="M-7 8V3Q0 -5 7 3V8" fill="none" stroke={C.steelDeep} strokeWidth="1.6" />
        {[6, 13.4, 20.8].map((y) => <g key={y}><rect x="-8.5" y={y} width="17" height="7" rx="2" fill={C.steel} stroke={C.steelDeep} strokeWidth=".9" /><path d={`M-6 ${y + 1.6}v4`} stroke="#fff" strokeWidth="1.6" strokeLinecap="round" /></g>)}
      </g>
    </g>
  )
}

/** A young man who cannot stop reading as he walks. */
export function Young({ step, lift }: Gait) {
  return (
    <g transform={`translate(0 ${-lift})`}>
      <rect x="-22" y="-75" width="15" height="28" rx="6" fill="#d2584f" /><rect x="-21" y="-60" width="11" height="9" rx="3" fill={C.madderDeep} /><path d="M-19 -70h9" {...stitch()} />
      <Legs step={step} color="#2b2d42" hip={-45} w={8.5} spread={5.5} shoe={C.cotton} />
      <path d="M-11 -76Q0 -80 11 -76L12 -43Q0 -40 -12 -43Z" fill={C.indigo} /><path d="M2 -77L2 -43" {...stitch()} /><path d="M-9 -76L-5 -58" stroke="#d2584f" strokeWidth="3" fill="none" />
      <path d="M0 -81v7h6v-7Z" fill={C.skin} />
      <g transform="rotate(13 2 -80)">
        <Face x={3} y={-89} skin={C.skin} />
        <path d="M-7.5 -89C-10 -103 10 -106 14 -94C9 -95 4 -96 1 -93C-1 -90 -2 -86 -5 -84C-7 -85 -7 -87 -7.5 -89Z" fill={C.hair} />
      </g>
      <Arm d="M-6 -72L-4 -57L11 -56" sleeve={C.indigo} at={[13, -56]} />
      <g transform="translate(20 -64) rotate(-12)"><path d="M-11 -3Q-5 -9 0 -4Q5 -9 11 -3L11 10Q5 5 0 9Q-5 5 -11 10Z" fill={C.cream} stroke={C.turmeric} strokeWidth="2.2" strokeLinejoin="round" />{[-1, 2, 5].map((y) => <path key={y} d={`M-8 ${y}q3 -1.6 6 0M2 ${y}q3 -1.6 6 0`} stroke="#8b8270" strokeWidth=".9" fill="none" />)}</g>
      <Arm d="M5 -71L8 -55L23 -55" sleeve={C.indigo} at={[24, -56]} />
    </g>
  )
}

/** The tea seller, pouring from high up. `pour` 0 to 1, `t` moves the steam. */
export function Chai({ pour, t }: { pour: number; t: number }) {
  return (
    <g>
      <Legs step={0} color={C.skin2} hip={-36} w={6} spread={7} shoe={C.walnut} />
      <path d="M-13 -48L13 -48L14 -13L-14 -13Z" fill={C.teal} />
      {[-8, 0, 8].map((x) => <path key={x} d={`M${x} -48L${x * 1.08} -13`} stroke={C.cotton} strokeWidth="1.6" opacity=".8" />)}{[-38, -25].map((y) => <path key={y} d={`M-13.5 ${y}H13.5`} stroke={C.turmeric} strokeWidth="1.8" />)}
      <path d="M-12 -74Q0 -79 12 -74L13 -46Q0 -43 -13 -46Z" fill={C.cream} />
      <path d="M-9 -75C-7 -64 -10 -54 -12 -47L-4 -47C-3 -56 -1 -66 -2 -77Z" fill={C.madder} /><path d="M-7 -72C-6 -62 -8 -55 -9 -49" {...stitch()} />
      <Face x={2} y={-87} skin={C.skin2} />
      <path d="M-8.5 -89C-10 -101 10 -103 12.5 -92C7 -95 2 -94 -1 -92C-3 -89 -3 -85 -6 -83C-8 -85 -8 -87 -8.5 -89Z" fill={C.hair} />
      <path d="M5 -82.4q4 -2.4 8 .4" stroke={C.hair} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      {/* the kettle held high */}
      <Arm d="M-4 -70L6 -64L18 -74" sleeve={C.cream} skin={C.skin2} at={[18, -74]} />
      <g transform={`translate(24 -71) rotate(${pour * 24})`}>
        <path d="M-9 -6Q-11 9 -6 10H6Q11 9 9 -6Q0 -11 -9 -6Z" fill={C.steel} stroke={C.steelDeep} strokeWidth="1" />
        <path d="M8 -1L18 -7L17 -3L9 6Z" fill={C.steel} stroke={C.steelDeep} strokeWidth="1" strokeLinejoin="round" />
        <path d="M-7 -8Q0 -17 7 -8" fill="none" stroke={C.ink} strokeWidth="2" /><circle cy="-10" r="2" fill={C.ink} /><path d="M-6 -3Q-7 4 -4 7" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </g>
      {pour > 0.6 && <path d="M41 -70Q46 -62 44 -45" fill="none" stroke="#b5652a" strokeWidth="1.8" strokeLinecap="round" strokeDasharray={`${(pour - 0.6) * 75} 60`} />}
      <Arm d="M6 -68L18 -52L37 -40" sleeve={C.cream} skin={C.skin2} at={[38, -40]} />
      <path d="M39 -46h10l-1.6 12h-6.8Z" fill="rgb(255 255 255 / .55)" stroke={C.steelDeep} strokeWidth=".9" /><path d="M40 -42h8l-1 7.4h-6Z" fill="#c07a3a" />
      {[0, 1].map((i) => <path key={i} d={`M${42 + i * 5} -49q${3 + Math.sin(t * 2 + i) * 2} -5 0 -9t${Math.sin(t * 2 + i * 2) * 2} -9`} fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity=".85" />)}
    </g>
  )
}

/** A pigeon on the platform. `peck` 0 head up, 1 head to the ground. */
export const Pigeon = ({ peck, flip }: { peck: number; flip?: boolean }) => (
  <g transform={flip ? 'scale(-1 1)' : undefined}>
    <path d="M-2 -6L-4 0M5 -6L5 0M-4 0h3.6M5 0h3.6" stroke="#c2413a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <path d="M-22 -9L-8 -18C-2 -23 12 -21 14 -14C15 -7 6 -3 -2 -5C-8 -6 -14 -7 -22 -9Z" fill="#8d96ab" />
    <path d="M-20 -10L-4 -17C4 -18 9 -13 8 -10C0 -8 -10 -9 -20 -10Z" fill="#6c7590" /><path d="M-12 -11l12 -3M-10 -9l12 -2" stroke="#2e3350" strokeWidth="1.6" fill="none" />
    <g transform={`rotate(${peck * 68} 10 -14)`}>
      <path d="M6 -14C8 -20 10 -26 16 -27C22 -27 23 -20 19 -18C16 -16 16 -12 13 -10Z" fill="#7b84a0" />
      <path d="M10 -17q5 3 8 -1" stroke="#4f8f7a" strokeWidth="2.6" fill="none" /><path d="M22 -23l6 2.4l-6 1.2Z" fill="#e3a52c" /><circle cx="17.4" cy="-23" r="1.4" fill={C.ink} />
    </g>
  </g>
)
/** A pigeon on the wing. `flap` -1 wings down, 1 wings up. */
export const Flying = ({ flap }: { flap: number }) => (
  <g>
    <path d="M-20 2L-6 -3C2 -8 14 -7 16 -2C16 3 6 6 -4 4Z" fill="#6c7590" /><circle cx="16" cy="-4" r="5" fill="#5d6682" /><path d="M20 -5l6 1.6l-6 1.6Z" fill="#e3a52c" /><circle cx="17.6" cy="-5" r="1" fill="#fff" />
    <path d={`M-6 -2C-6 ${-12 - flap * 14} -14 ${-16 - flap * 20} -26 ${-14 - flap * 22}C-16 ${-8 - flap * 10} -8 -1 6 0Z`} fill="#8d96ab" />
    <path d={`M0 -2C2 ${-10 - flap * 12} -2 ${-14 - flap * 18} -12 ${-18 - flap * 20}C-2 ${-10 - flap * 9} 6 -6 10 -2Z`} fill="#a9b1c4" />
  </g>
)
