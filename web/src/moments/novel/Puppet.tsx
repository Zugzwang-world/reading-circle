// One leather shadow puppet, drawn from simple shapes and tied at the joints: neck, waist, shoulders, elbows, hips.
// The dots are holes punched in the leather, where the lamp behind the cloth shows through.
import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import type { Look } from './cast'
import { poses, type PoseName } from './staging'

// Loosely tied, so a limb swings past its mark and settles, as leather on a string does.
const loose = { type: 'spring', stiffness: 62, damping: 6.5, mass: 0.9 } as const
const firm = { type: 'spring', stiffness: 90, damping: 14 } as const
const none = { duration: 0 } as const
// Turn about the joint itself, which is always at 0,0 of the group.
const pivot = { transformBox: 'view-box', originX: '0px', originY: '0px' } as const

function Joint({ x, y, angle, still, children }: { x: number; y: number; angle: number; still: boolean; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.g initial={false} animate={{ rotate: angle }} transition={still ? none : loose} style={pivot}>{children}</motion.g>
    </g>
  )
}
const Holes = ({ d, gap = 8, size = 3 }: { d: string; gap?: number; size?: number }) => (
  <path className="novel-holes" d={d} strokeDasharray={`0 ${gap}`} strokeWidth={size} />
)
const Rivet = () => <circle className="novel-rivet" r="2.6" />

function Arm({ x, y, angles, still, sleeve }: { x: number; y: number; angles: [number, number]; still: boolean; sleeve: string }) {
  return (
    <Joint x={x} y={y} angle={angles[0]} still={still}>
      <path className="novel-skin" d="M-9 0C-12 20-9 44-7 60L7 60C10 42 12 20 10 0Q0-11-9 0Z" />
      <path d="M-11-4C-14 12-12 24-11 32L12 32C13 22 14 10 11-4Q0-14-11-4Z" fill={sleeve} />
      <Holes d="M-8 27H10" gap={6} size={2.6} />
      <Joint x={0} y={57} angle={angles[1]} still={still}>
        <path className="novel-skin" d="M-7 0C-9 18-6 34-5 46C-10 54-7 64-1 67L4 82L9 70L15 77L14 65L21 62L9 48C9 34 9 16 7 0Q0-9-7 0Z" />
        <Holes d="M-4 38H8" gap={4} size={2.4} />
        <Rivet />
      </Joint>
      <Rivet />
    </Joint>
  )
}

function Leg({ x, angle, still }: { x: number; angle: number; still: boolean }) {
  return (
    <Joint x={x} y={4} angle={angle} still={still}>
      <path className="novel-skin" d="M-12 0C-14 50-9 98-9 136L-11 148L27 149Q30 140 15 136L8 128C12 88 15 40 12 0Z" />
      <Holes d="M-6 122H7" gap={4} size={2.6} />
    </Joint>
  )
}

const dressShape = {
  dhoti: 'M-27-14C-38 22-42 58-34 84L-6 90L2 62L12 92L38 82C42 50 34 16 25-14Z',
  coat: 'M-28-14C-40 26-46 62-44 96L42 96C42 60 36 22 26-14Z',
  sari: 'M-26-14C-42 34-54 88-54 132Q0 148 48 132C46 84 36 30 25-14Z',
}
const hem = { dhoti: 'M-31 76L-8 82M14 84L35 75', coat: 'M-40 87H39', sari: 'M-49 124Q0 139 43 124M-47 114Q0 128 41 114' }

function Dress({ look }: { look: Look }) {
  const wide = look.dress === 'sari' ? 1.2 : 1
  return (
    <>
      <path d={dressShape[look.dress]} fill={look.cloth} />
      <Holes d={hem[look.dress]} gap={7} size={3.4} />
      <g transform={`scale(${wide})`}>
        {look.pattern === 0 && <Holes d="M-22 18H20M-26 36H-2M8 36H26M-28 54H-6M14 54H28" gap={12} size={3.6} />}
        {look.pattern === 1 && <Holes d="M-14 0L-22 66M0 0L-4 56M14 0L24 64" gap={9} size={3} />}
        {look.pattern === 2 && <Holes d="M-16 30a8 8 0 1 0 .1 0M16 34a8 8 0 1 0 .1 0M0 6a7 7 0 1 0 .1 0" gap={5} size={2.6} />}
      </g>
    </>
  )
}

function Headdress({ look }: { look: Look }) {
  switch (look.head) {
    case 'tuft': return <path className="novel-hair" d="M-13-12C-42-18-48-54-34-74L-42-84L-26-82L-24-96L-10-88L-2-101L8-88L20-94L22-80C30-74 29-68 28-64C10-74-8-66-12-44Z" />
    case 'topknot': return <><path className="novel-hair" d="M-13-12C-42-18-46-56-32-74C-18-92 14-92 28-68C8-76-8-66-12-44Z" /><ellipse className="novel-hair" cx="-10" cy="-98" rx="13" ry="15" /><path d="M-20-86H2" stroke={look.sash} strokeWidth="6" /></>
    case 'cap': return <><path className="novel-hair" d="M-13-12C-40-18-44-46-36-64L-10-60L-12-40Z" /><path d="M-42-62L-34-100Q2-112 26-92L31-64Q-6-74-42-62Z" fill={look.sash} /><Holes d="M-36-70Q-6-80 27-71" gap={7} size={3} /></>
    case 'turban': return <><path className="novel-hair" d="M-13-12C-38-16-42-44-36-60L-12-56Z" /><path d="M-44-58C-60-92-26-118 4-112C36-108 44-82 31-64C6-76-20-74-44-58Z" fill={look.sash} /><path d="M-40-62L-66-34L-46-38L-44-20L-30-54Z" fill={look.sash} /><Holes d="M-42-72C-20-92 10-94 34-78M-34-92C-14-106 12-106 28-96" gap={8} size={3} /></>
    case 'bun': return <><path className="novel-hair" d="M-13-8C-42-14-46-56-32-74C-18-92 14-92 28-68C8-74-8-62-10-40Z" /><circle className="novel-hair" cx="-46" cy="-44" r="18" /><Holes d="M-46-30a14 14 0 1 1 .1 0" gap={7} size={4} /></>
    case 'braid': return <><path className="novel-hair" d="M-13-8C-42-14-46-56-32-74C-18-92 14-92 28-68C8-74-8-62-10-40Z" /><path className="novel-hair" d="M-34-46C-56-30-46 0-54 24C-58 44-48 60-52 76L-44 76C-34 56-42 40-38 22C-34 0-36-20-22-34Z" /><Holes d="M-47-14L-46 60" gap={13} size={4} /></>
  }
}

function Head({ look }: { look: Look }) {
  return (
    <>
      <path className="novel-skin" d="M-12 6L-13-12C-38-18-42-48-34-66C-26-88 6-94 22-78C28-72 28-66 28-60L45-45Q46-40 38-39L31-38Q39-35 34-31Q39-27 33-23C35-11 20-8 10-10L10 6Z" />
      {look.beard && <path className="novel-hair" d="M-14-34C-10-18 8-18 32-25C38-6 26 14 14 24C10 6-8-2-14-34Z" />}
      <path className="novel-eye" d="M-3-55Q12-70 29-57Q12-45-3-55Z" />
      <circle className="novel-hair" cx="15" cy="-57" r="4.6" />
      <path className="novel-brow" d="M-3-67Q12-79 27-70" />
      <Headdress look={look} />
      <circle className="novel-earring" cx="-15" cy="-26" r="6" />
    </>
  )
}

export function Puppet({ look, pose, facing, x, far, size, still }: {
  look: Look; pose: PoseName; facing: 1 | -1; x: number; far: boolean; size: number; still: boolean
}) {
  const p = poses[pose]
  const move = still ? none : firm
  const scale = size * look.size
  // The floor is at 450 and the feet are 150 below the hips.
  return (
    <motion.g initial={false} animate={{ x, y: 450 - 150 * scale - p.lift, scale }} transition={move} style={pivot}>
      <line className="novel-string" x1="0" y1="-60" x2="0" y2="900" />
      <g className="novel-puppet" data-far={far || undefined}>
        <motion.g initial={false} animate={{ scaleX: facing }} transition={move} style={pivot}>
          <Joint x={0} y={0} angle={p.lean} still={still}>
            <Arm x={10} y={-106} angles={p.back as [number, number]} still={still} sleeve={look.cloth} />
          </Joint>
          <Leg x={-9} angle={p.legs} still={still} />
          <Leg x={9} angle={-p.legs} still={still} />
          <Dress look={look} />
          <Joint x={0} y={0} angle={p.lean} still={still}>
            <Joint x={0} y={-120} angle={p.head} still={still}><Head look={look} /></Joint>
            <path d="M-26 4C-30-32-42-80-34-110Q-8-128 24-114C36-94 28-40 24 4Z" fill={look.dress === 'dhoti' ? look.sash : look.cloth} />
            <path d="M-28-6H25L24 8H-27Z" fill={look.dress === 'dhoti' ? look.cloth : look.sash} />
            <Holes d="M-22-108Q0-78 18-108M-14-108Q0-92 11-108M-23 1H22" gap={6} size={2.8} />
            <Arm x={-6} y={-104} angles={p.front as [number, number]} still={still} sleeve={look.dress === 'dhoti' ? look.sash : look.cloth} />
          </Joint>
        </motion.g>
      </g>
    </motion.g>
  )
}
