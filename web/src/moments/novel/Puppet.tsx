// One leather shadow puppet, drawn from simple shapes and tied at the joints: neck, waist, shoulders, elbows, hips,
// and, when it sits down, knees. The dots are holes punched in the leather, where the lamp shows through.
import { motion } from 'motion/react'
import type { Look } from './wardrobe'
import { poses, type Placed, type Pose } from './staging'
import type { Held } from './gestures'
import { InHand } from './Things'
import { SeatedLegs, SeatedSkirt, Stool } from './Seated'
import { Holes, Joint, Rivet } from './joints'

const firm = { type: 'spring', stiffness: 90, damping: 14 } as const
const swift = { type: 'spring', stiffness: 46, damping: 13 } as const
const none = { duration: 0 } as const
// Turn about the joint itself, which is always at 0,0 of the group.
const pivot = { transformBox: 'view-box', originX: '0px', originY: '0px' } as const

function Arm({ x, y, angles, still, look, holds, lean = 0 }: { x: number; y: number; angles: readonly [number, number]; still: boolean; look: Look; holds?: Held; lean?: number }) {
  const leather = `url(#novel-${look.leather})`
  const bare = look.dress === 'dhoti'
  const long = look.dress === 'coat' || look.dress === 'cape' || look.dress === 'gown'
  const cloth = { className: 'novel-dress', fill: look.cloth }
  return (
    <Joint x={x} y={y} angle={angles[0]} still={still}>
      <path className="novel-skin" fill={leather} d="M-9 0C-12 20-9 44-7 60L7 60C10 42 12 20 10 0Q0-11-9 0Z" />
      {long ? <path {...cloth} d="M-12-3C-14 20-11 46-9 62L9 62C12 44 14 20 12-3Q0-14-12-3Z" /> : !bare && <path {...cloth} d="M-12-4C-15 12-14 26-13 36L13 36C14 24 15 10 12-4Q0-14-12-4Z" />}
      {bare ? <Holes d="M-9 24H9" gap={5} size={2.6} /> : !long && <Holes d="M-10 31H11" gap={6} size={2.6} />}
      <Joint x={0} y={57} angle={angles[1]} still={still}>
        <InHand what={holds} upright={-(lean + angles[0] + angles[1])} still={still} />
        <path className="novel-skin" fill={leather} d="M-7 0C-9 18-6 34-5 46C-10 54-7 64-1 67L4 82L9 70L15 77L14 65L21 62L9 48C9 34 9 16 7 0Q0-9-7 0Z" />
        {long && <path {...cloth} d="M-9 0C-11 16-9 28-8 40L10 40C11 28 11 14 9 0Q0-10-9 0Z" />}
        <Holes d={long ? 'M-5 35H8' : 'M-4 38H8'} gap={4} size={2.4} />
        <Rivet />
      </Joint>
      <Rivet />
    </Joint>
  )
}

function Leg({ x, angle, still, look }: { x: number; angle: number; still: boolean; look: Look }) {
  const trousers = look.dress === 'coat' || look.dress === 'cape'
  return (
    <Joint x={x} y={4} angle={angle} still={still}>
      <path className={trousers ? 'novel-hair' : 'novel-skin'} fill={trousers ? undefined : `url(#novel-${look.leather})`} d="M-12 0C-14 50-9 98-9 136L-11 148L27 149Q30 140 15 136L8 128C12 88 15 40 12 0Z" />
      {trousers ? <path className="novel-dress" fill={look.sash} d="M-13 0C-15 50-12 96-12 128L12 128C15 88 16 40 13 0Z" /> : <Holes d="M-6 122H7" gap={4} size={2.6} />}
    </Joint>
  )
}

// What hangs from the waist, and the line of holes along its hem.
const skirts: Record<Look['dress'], { shape: string; hem: string }> = {
  dhoti: { shape: 'M-27-14C-38 22-42 58-34 84L-6 90L2 62L12 92L38 82C42 50 34 16 25-14Z', hem: 'M-31 76L-8 82M14 84L35 75' },
  kurta: { shape: 'M-29-14C-38 16-46 52-47 92L-6 94L-1 46L6 94L42 90C41 52 36 18 27-14Z', hem: 'M-42 84L-10 86M10 86L38 82' },
  sari: { shape: 'M-26-14C-42 34-54 88-54 134Q0 150 48 134C46 84 36 30 25-14Z', hem: 'M-49 126Q0 141 43 126M-47 116Q0 130 41 116' },
  coat: { shape: 'M-30-14C-44 20-56 54-58 88L10 80C16 50 34 40 36 8L28-14Z', hem: 'M-53 80L6 73' },
  cape: { shape: 'M-26-14C-40 26-54 70-58 108L40 104C38 66 32 22 24-14Z', hem: 'M-53 99L36 96' },
  gown: { shape: 'M-22-14C-54-22-78 6-80 44C-82 88-94 122-104 146Q-20 158 50 147C46 92 34 30 23-14Z', hem: 'M-96 137Q-20 148 45 138M-90 124Q-20 135 43 126' },
}

function Skirt({ look }: { look: Look }) {
  const { shape, hem } = skirts[look.dress]
  const plain = look.dress === 'coat' || look.dress === 'cape'
  return (
    <>
      <path className="novel-dress" d={shape} fill={look.cloth} />
      <Holes d={hem} gap={7} size={3.4} />
      {plain && <Holes d="M8 0L4 66" gap={15} size={4.4} />}
      {!plain && look.pattern === 0 && <Holes d="M-22 18H20M-26 36H-4M10 36H26M-28 54H-8M14 54H28" gap={12} size={3.6} />}
      {!plain && look.pattern === 1 && <Holes d="M-14 0L-24 64M14 0L26 62" gap={9} size={3} />}
      {!plain && look.pattern === 2 && <Holes d="M-17 30a8 8 0 1 0 .1 0M17 34a8 8 0 1 0 .1 0M0 6a7 7 0 1 0 .1 0" gap={5} size={2.6} />}
      {look.dress === 'gown' && <Holes d="M-26-6C-54 0-66 26-68 60C-70 90-78 108-84 118" gap={8} size={3} />}
    </>
  )
}

function Torso({ look }: { look: Look }) {
  const shape = look.stout
    ? 'M-29 4C-36-30-46-82-36-110Q-8-128 26-114C46-88 50-34 30 4Z'
    : look.dress === 'gown' ? 'M-20 4C-24-24-40-82-32-110Q-8-126 22-114C40-92 24-34 20 4Z' : 'M-26 4C-30-32-42-80-34-110Q-8-128 24-114C36-94 28-40 24 4Z'
  const bare = look.dress === 'dhoti'
  return (
    <>
      {look.dress === 'sari' && <path className="novel-dress" d="M-32-108C-60-64-58 6-70 74L-42 80C-34 24-30-40-20-94Z" fill={look.sash} />}
      <path className={bare ? 'novel-skin' : 'novel-dress'} d={shape} fill={bare ? `url(#novel-${look.leather})` : look.cloth} />
      {look.dress === 'sari' && <><path className="novel-dress" d="M-32-110Q4-74 26-8L6 2Q-18-58-38-88Z" fill={look.sash} /><Holes d="M-28-98Q2-66 19-9" gap={8} size={3} /></>}
      {bare && <><path className="novel-dress" d="M-34-110L-16-122C-4-90-14-50-22-26L-40-30C-32-60-30-90-34-110Z" fill={look.sash} /><Holes d="M-37-35L-24-32" gap={5} size={2.8} /></>}
      {(look.dress === 'coat' || look.dress === 'cape') && <><path className="novel-dress" d="M8-120L26-112L20-62Z" fill="var(--cotton)" /><Holes d="M20-54L24-14" gap={13} size={4.4} /></>}
      {look.dress !== 'coat' && look.dress !== 'cape' && <path className="novel-dress" d="M-28-6H26L25 8H-27Z" fill={look.dress === 'dhoti' ? look.cloth : look.sash} />}
      {look.dress !== 'coat' && look.dress !== 'cape' && <Holes d={bare ? 'M-4-106Q10-88 20-106M-23 1H22' : 'M-14-110Q4-88 19-108M-23 1H22'} gap={6} size={2.8} />}
      {look.dress === 'cape' && <><path className="novel-dress" d="M-18-122Q6-132 22-118L46-58Q-4-38-54-52Z" fill={look.sash} /><Holes d="M-46-57Q-2-46 39-62" gap={8} size={3.2} /></>}
    </>
  )
}

function Headwear({ look }: { look: Look }) {
  const cap = 'M-13-10C-42-16-46-56-32-74C-18-92 14-92 28-68C8-75-8-64-11-42Z' // hair close to the head
  const dyed = look.hair ? { fill: look.hair } : undefined
  const hair = <path className="novel-hair" style={dyed} d={cap} />
  const cloth = { className: 'novel-dress', fill: look.sash }
  switch (look.head) {
    case 'tuft': return <path className="novel-hair" style={dyed} d="M-13-12C-42-18-48-54-34-74L-42-84L-26-82L-24-96L-10-88L-2-101L8-88L20-94L22-80C30-74 29-68 28-64C10-74-8-66-12-44Z" />
    case 'topknot': return <>{hair}<ellipse className="novel-hair" style={dyed} cx="-10" cy="-98" rx="13" ry="15" /><path d="M-20-86H2" stroke={look.sash} strokeWidth="6" /></>
    case 'cap': return <>{hair}<path {...cloth} d="M-42-62L-34-100Q2-112 26-92L31-64Q-6-74-42-62Z" /><Holes d="M-36-70Q-6-80 27-71" gap={7} size={3} /></>
    case 'turban': return <>{hair}<path {...cloth} d="M-44-58C-60-92-26-118 4-112C36-108 44-82 31-64C6-76-20-74-44-58Z" /><path {...cloth} d="M-40-62L-66-34L-46-38L-44-20L-30-54Z" /><Holes d="M-42-72C-20-92 10-94 34-78M-34-92C-14-106 12-106 28-96" gap={8} size={3} /></>
    case 'bun': return <>{hair}<circle className="novel-hair" style={dyed} cx="-46" cy="-44" r="18" /><Holes d="M-46-30a14 14 0 1 1 .1 0" gap={7} size={4} /></>
    case 'braid': return <>{hair}<path className="novel-hair" style={dyed} d="M-34-46C-56-30-48 0-58 28C-62 52-54 74-60 96L-50 96C-38 70-44 48-40 24C-34 0-36-20-22-34Z" /><Holes d="M-48-14C-50 20-56 50-55 84" gap={13} size={4} /></>
    case 'veil': return <><path {...cloth} d="M33-70C20-108-36-110-50-68C-64-26-58 24-76 78L-34 72C-24 34-20 6-12-6C-24-30-20-62 33-70Z" /><Holes d="M25-74C6-70-18-58-20-34C-20-16-26 24-38 62" gap={8} size={3.2} /></>
    case 'deerstalker': return <>{hair}<path {...cloth} d="M25-72L58-60Q54-50 27-58Z" /><path {...cloth} d="M-36-68L-68-54Q-62-44-34-54Z" /><path {...cloth} d="M-42-58C-46-104 28-114 33-62Q-4-74-42-58Z" /><path {...cloth} d="M-18-64Q-14-106 0-108Q14-104 14-68Z" /><ellipse {...cloth} cx="-9" cy="-111" rx="10" ry="5" /><ellipse {...cloth} cx="10" cy="-111" rx="10" ry="5" /></>
    case 'bowler': return <>{hair}<path {...cloth} d="M-36-66C-40-116 28-120 29-70Z" /><path {...cloth} d="M-54-66Q-44-58-34-66Q-4-78 28-70Q40-68 48-76Q52-60 32-58Q-4-66-36-54Q-54-52-54-66Z" /><Holes d="M-34-74Q-4-86 27-78" gap={7} size={3} /></>
    case 'ears-long': return <><path {...cloth} d="M-20-84C-48-104-58-160-40-168C-22-170-6-124-4-92Z" /><path {...cloth} d="M0-92C-4-126 6-172 22-170C40-164 30-112 18-86Z" /><Holes d="M-18-102Q-36-128-38-154M10-104Q14-136 21-156" gap={8} size={3.2} /></>
    case 'ears-pointed': return <><path {...cloth} d="M-38-68L-36-116L-6-90Z" /><path {...cloth} d="M2-92L26-118L30-72Z" /><Holes d="M-31-84L-30-100M20-90L23-102" gap={7} size={3} /></>
    case 'ears-round': return <><circle {...cloth} cx="-28" cy="-88" r="19" /><circle {...cloth} cx="12" cy="-96" r="15" /><Holes d="M-28-78a10 10 0 1 1 .1 0M12-89a7 7 0 1 1 .1 0" gap={6} size={2.6} /></>
    case 'feather': return <>{hair}<circle className="novel-hair" style={dyed} cx="-36" cy="-78" r="19" /><path {...cloth} d="M-30-90Q0-112 32-78Q4-84-22-74Z" /><path {...cloth} d="M4-94C-6-134-54-142-78-112C-52-116-34-104-14-88Z" /><Holes d="M-2-98C-18-122-42-126-62-118" gap={7} size={2.8} /></>
  }
}

// The same face each time but for the nose, which is most of what a profile says.
const noses: Record<Look['nose'], string> = { straight: 'L45-45Q46-40 38-39L31-38', hooked: 'Q48-62 53-40Q47-35 39-39L31-38', small: 'Q35-54 38-46Q38-39 31-38' }

function Head({ look }: { look: Look }) {
  return (
    <g transform={look.child ? 'scale(1.16)' : undefined}>
      <path className="novel-skin" fill={`url(#novel-${look.leather})`} d={`M-12 8L-13-12C-38-18-42-48-34-66C-26-88 6-94 22-78C28-72 28-66 28-60${noses[look.nose]}Q39-35 34-31Q39-27 33-23C35-11 20-8 10-10L10 8Z`} />
      {look.face === 'beard' && <path className="novel-hair" style={look.hair ? { fill: look.hair } : undefined} d="M-14-34C-10-18 8-18 32-25C38-6 26 14 14 24C10 6-8-2-14-34Z" />}
      {look.face === 'moustache' && <path className="novel-hair" style={look.hair ? { fill: look.hair } : undefined} d="M8-28Q20-42 42-35Q36-28 27-29Q18-20 8-28Z" />}
      <path className="novel-eye" d="M-3-55Q12-70 29-57Q12-45-3-55Z" />
      <circle className="novel-hair" cx="15" cy="-57" r="4.6" />
      <path className="novel-brow" d="M-3-67Q12-79 27-70" />
      <Headwear look={look} />
      {look.face === 'pipe' && <path className="novel-hair" d="M31-32L50-22L49-32L64-32L62-14Q54-8 48-15L30-27Z" />}
      {look.head !== 'veil' && !look.head.startsWith('ears') && (look.earring || (look.dress !== 'coat' && look.dress !== 'cape')) && <circle className="novel-earring" cx="-15" cy="-26" r="6" />}
    </g>
  )
}

// Four leathers, each lit from behind: pale and warm in the middle of a piece, darker toward its edge.
export function Leathers() {
  const tones: Record<Look['leather'], [string, string]> = {
    honey: ['color-mix(in srgb, var(--turmeric-deep) 58%, var(--cotton-deep))', 'color-mix(in srgb, var(--turmeric-deep) 74%, var(--walnut))'],
    amber: ['color-mix(in srgb, var(--turmeric-deep) 78%, var(--madder))', 'color-mix(in srgb, var(--turmeric-deep) 34%, var(--walnut))'],
    rust: ['color-mix(in srgb, var(--madder) 46%, var(--turmeric-deep))', 'color-mix(in srgb, var(--madder) 48%, var(--walnut))'],
    umber: ['color-mix(in srgb, var(--walnut) 88%, var(--cotton))', 'color-mix(in srgb, var(--walnut) 74%, var(--indigo-950))'],
  }
  return (
    <defs>
      {Object.entries(tones).map(([name, [middle, edge]]) => (
        <radialGradient key={name} id={`novel-${name}`} cx="46%" cy="42%" r="66%">
          <stop offset="0" style={{ stopColor: middle }} /><stop offset="1" style={{ stopColor: edge }} />
        </radialGradient>
      ))}
    </defs>
  )
}

const seats = { log: { sit: 58, drop: 0.36 }, bed: { sit: 84, drop: 0 } } as const
const BED = { x: 322, y: 398 } // where the hips lie on the mattress

export function Puppet({ look, pose, facing, x, far, size, still, holds, seat }: Omit<Placed, 'actor' | 'away'> & { look: Look; size: number; still: boolean }) {
  const p: Pose = poses[pose]
  const move = still ? none : pose === 'run' || pose === 'leave' ? swift : firm
  const scale = size * look.size
  // In bed they lie down until their string is pulled or it is their turn, and then they sit up.
  const lies = seat === 'bed' && (pose === 'rest' || pose === 'bow' || pose === 'hang' || pose === 'listen')
  // A log or a bed is already there to sit on. Anywhere else a stool comes with the pose.
  const stool = !seat && pose === 'sit'
  const sit = lies || !seat ? 0 : seats[seat].sit
  const drop = seat ? seats[seat].drop : p.drop ?? 0
  const seated = { className: 'novel-seated', 'data-off': !stool || undefined }
  const standing = { className: 'novel-seated', 'data-off': stool || undefined }
  // The floor is at 510 and the feet are 150 below the hips. The tallest puppet still clears the curtain.
  const place = seat === 'bed' ? { x: BED.x, y: BED.y, scale: scale * 0.94 } : { x, y: 510 - 150 * scale * (1 - drop) - p.lift, scale }
  const lean = lies ? 0 : p.lean
  return (
    <motion.g initial={false} animate={place} transition={move} style={pivot}>
      <g className="novel-puppet" data-far={(far && !lies) || undefined}>
        {!lies && <line className="novel-string" x1="0" y1="50" x2="0" y2="900" />}
        <motion.g initial={false} animate={{ rotate: lies ? -90 : 0 }} transition={still ? none : firm} style={pivot}>
          <motion.g initial={false} animate={{ scaleX: lies ? 1 : facing }} transition={still ? none : firm} style={pivot}>
            <g {...seated}><Stool /></g>
            <Joint x={0} y={0} angle={lean} still={still}>
              <Arm x={10} y={-106} angles={p.back} still={still} look={look} />
            </Joint>
            <g {...standing}>
              <Leg x={-9} angle={p.legs - sit} still={still} look={look} />
              <Leg x={9} angle={-p.legs - sit} still={still} look={look} />
              <Skirt look={look} />
            </g>
            <g {...seated}>
              <SeatedLegs bent={stool} still={still} look={look} />
              <SeatedSkirt look={look} />
            </g>
            <Joint x={0} y={0} angle={lean} still={still}>
              <Joint x={0} y={-120} angle={lies ? 0 : p.head} still={still}><Head look={look} /></Joint>
              <Torso look={look} />
              <Arm x={-6} y={-104} angles={p.front} still={still} look={look} holds={holds} lean={lean} />
            </Joint>
          </motion.g>
        </motion.g>
      </g>
    </motion.g>
  )
}
