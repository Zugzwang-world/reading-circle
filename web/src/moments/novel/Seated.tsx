// The lower half of a puppet that has sat down: a stool, legs bent at the knee, and cloth lying over the lap.
// The stool is cut and stitched like the furniture in the places. Its feet and the puppet's reach the same floor.
import type { Look } from './wardrobe'
import { Holes, Joint, Rivet } from './joints'
import { Cut, Line, Punch } from './scenery/cut'

export const Stool = () => (
  <>
    <Line tone="near" d="M-34 24L-40 90M24 24L30 90M-37 64H27" w={9} />
    <Cut tone="gold" d="M-46 13H36V28H-46Z" />
    <Punch d="M-39 21H30" gap={9} size={3.4} />
  </>
)

// The thigh goes forward along the seat and the shin hangs straight down from the knee.
const THIGH = 72
function BentLeg({ x, spread, bent, still, look }: { x: number; spread: number; bent: boolean; still: boolean; look: Look }) {
  const trousers = look.dress === 'coat' || look.dress === 'cape'
  const skin = { className: trousers ? 'novel-hair' : 'novel-skin', fill: trousers ? undefined : `url(#novel-${look.leather})` }
  const turn = bent ? 82 + spread : 0
  return (
    <Joint x={x} y={4} angle={-turn} still={still}>
      <path {...skin} d="M-12 0C-13 30-12 52-11 72Q0 86 11 72C13 50 14 24 12 0Z" />
      {trousers && <path className="novel-dress" fill={look.sash} d="M-13 0C-14 30-13 52-12 72Q0 86 12 72C13 50 15 24 13 0Z" />}
      <Joint x={0} y={THIGH} angle={turn} still={still}>
        <path {...skin} d="M-11 0C-10 24-9 44-9 64L-11 76L27 77Q30 68 15 64L8 56C10 38 11 18 11 0Q0-12-11 0Z" />
        {trousers ? <path className="novel-dress" fill={look.sash} d="M-12 0C-12 22-12 40-12 56L12 56C13 40 13 18 12 0Q0-13-12 0Z" /> : <Holes d="M-6 50H7" gap={4} size={2.6} />}
        <Rivet />
      </Joint>
    </Joint>
  )
}
export const SeatedLegs = (props: { bent: boolean; still: boolean; look: Look }) => (
  <>
    <BentLeg x={-9} spread={-5} {...props} />
    <BentLeg x={6} spread={3} {...props} />
  </>
)

// The same cloth as when standing, lying along the lap and falling from the knee, or left hanging behind.
const lap: Record<Look['dress'], { shape: string; hem: string }> = {
  dhoti: { shape: 'M-27-14C-40 0-38 20-24 27Q6 40 30 27L66 26Q84 16 72 2Q46-2 25-14Z', hem: 'M-24 20Q6 32 30 20L66 19' },
  kurta: { shape: 'M-29-14C-40 0-42 24-38 36L-4 30L58 28Q74 24 70 4Q46-2 27-14Z', hem: 'M-32 27L-6 22M2 21L62 19' },
  sari: { shape: 'M-26-14C-38 2-42 20-43 38L-6 42Q34 44 46 58L60 86Q80 94 100 86C94 58 94 26 84 4Q74-4 48-3L25-14Z', hem: 'M-36 30L-4 34Q36 36 52 58M66 77Q80 84 94 77' },
  coat: { shape: 'M-30-14C-44 10-54 46-58 78L-22 74C-20 46-10 26 8 20L46 14Q48-2 28-14Z', hem: 'M-53 70L-25 66' },
  cape: { shape: 'M-26-14C-42 18-58 56-64 88L-22 86C-22 56-10 30 12 20L44 12Q42-2 24-14Z', hem: 'M-58 80L-25 78' },
  gown: { shape: 'M-23-14C-40 4-48 22-52 44Q-18 50 10 42Q36 42 44 58L52 87Q80 96 110 86C102 58 100 26 90 4Q76-6 48-4L23-14Z', hem: 'M-44 36Q-16 42 10 33Q40 32 52 56M62 78Q82 85 100 78' },
}
export function SeatedSkirt({ look }: { look: Look }) {
  const { shape, hem } = lap[look.dress]
  return (
    <>
      <path className="novel-dress" d={shape} fill={look.cloth} />
      <Holes d={hem} gap={7} size={3.4} />
    </>
  )
}
