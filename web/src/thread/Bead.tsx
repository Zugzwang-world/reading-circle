// The companion: a turmeric bead on a short length of thread. It listens, thinks and speaks through the thread.
import { useEffect, useId, useRef } from 'react'
import { useReducedMotion } from 'motion/react'

type State = 'idle' | 'listening' | 'thinking' | 'speaking'
type Props = {
  state: State
  level?: number // how loud the reader is, 0 to 1
  size?: number // the height of the whole piece in pixels; it is 2.6 times as wide, and the bead is just over half as tall
}

const W = 130, H = 50, MID = H / 2, R = 13.5
// What each state asks of the thread. The numbers ease from one state to the next, so nothing snaps.
const wants: Record<State, { sag: number; wave: number; pulse: number; wrap: number }> = {
  idle: { sag: 8, wave: 0, pulse: 0, wrap: 0 },
  listening: { sag: 0, wave: 1, pulse: 0, wrap: 0 },
  thinking: { sag: 0, wave: 0, pulse: 0, wrap: 1 },
  speaking: { sag: 1, wave: 0, pulse: 1, wrap: 0 },
}

function threadLine(side: -1 | 1, now: typeof wants.idle, loud: number, t: number, bob: number) {
  let d = ''
  const reach = W / 2 - R + 2
  for (let i = 0; i <= 44; i++) {
    const u = i / 44 // 0 at the bead, 1 at the end of the thread
    const held = Math.sin(Math.PI * Math.min(1, u * 1.02))
    const wave = now.wave * held * (1.2 + loud * 17) * (Math.sin(u * 9 - t * 9) * 0.65 + Math.sin(u * 17 - t * 14) * 0.35)
    let pulse = 0
    for (const start of [0, 0.5]) {
      const at = ((t * 0.75 + start) % 1) * 1.15
      pulse += Math.exp(-(((u - at) / 0.085) ** 2)) * (1 - at * 0.55)
    }
    const y = MID + now.sag * (0.45 - u * (2 - u)) + bob * (1 - u) + wave - pulse * now.pulse * 11 * held
    d += `${i ? 'L' : 'M'}${(W / 2 + side * (R - 2 + u * reach)).toFixed(2)} ${y.toFixed(2)}`
  }
  return d
}

// The thread going round the bead: three turns that slide across its front.
function wraps(t: number, amount: number) {
  let d = ''
  for (let i = 0; i < 3; i++) {
    const turn = (i / 3 + t * 0.45) % 1
    const x = -R + turn * R * 2
    const half = Math.sqrt(Math.max(0, R * R - x * x)) * amount
    const lean = (half / R) * 4 // flatter towards the edges, so the turn stays on the bead
    if (half > 3) d += `M${(W / 2 + x * 0.94 - lean).toFixed(2)} ${(MID - half).toFixed(2)}Q${(W / 2 + x * 0.94 + lean * 1.4).toFixed(2)} ${MID} ${(W / 2 + x * 0.94 + lean * 0.4).toFixed(2)} ${(MID + half).toFixed(2)}`
  }
  return d
}

// What a bead is made of, for whoever draws one. Its middle is at 0, 0 and its radius is BEAD.
export const BEAD = R
export const BeadPaint = ({ id }: { id: string }) => (
  <defs>
    <radialGradient id={id} cx="36%" cy="30%" r="78%">
      <stop offset="0" stopColor="var(--turmeric-light)" /><stop offset=".45" stopColor="var(--turmeric)" /><stop offset="1" stopColor="var(--turmeric-deep)" />
    </radialGradient>
  </defs>
)
export const BeadBody = ({ paint }: { paint: string }) => (
  <>
    <circle r={R} fill={`url(#${paint})`} />
    {/* a spot of light, and the drilled ends the thread runs through */}
    <ellipse className="bead-shine" cx={-R * 0.34} cy={-R * 0.5} rx={R * 0.26} ry={R * 0.13} transform={`rotate(-32 ${-R * 0.34} ${-R * 0.5})`} />
    {[-1, 1].map((side) => (
      <g key={side}>
        <path className="bead-rim" d={`M${side * R * 0.84} ${-R * 0.52}Q${side * R * 0.68} 0 ${side * R * 0.84} ${R * 0.52}`} />
        <ellipse className="bead-hole" cx={side * (R - 1)} rx="1.3" ry="2.8" />
      </g>
    ))}
  </>
)

export function Bead({ state, level = 0, size = 44 }: Props) {
  const still = useReducedMotion()
  const paint = `bead${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const left = useRef<SVGPathElement>(null), right = useRef<SVGPathElement>(null)
  const round = useRef<SVGPathElement>(null), bead = useRef<SVGGElement>(null)
  const loudness = useRef(level)
  loudness.current = level
  const now = useRef({ ...wants.idle })
  const loud = useRef(0)
  const spring = useRef({ y: 0, v: 0 })

  useEffect(() => {
    let frame = 0, last = performance.now()
    const goal = wants[state]
    const draw = (t: number) => {
      const { y } = spring.current
      left.current?.setAttribute('d', threadLine(-1, now.current, loud.current, t, y))
      right.current?.setAttribute('d', threadLine(1, now.current, loud.current, t, y))
      round.current?.setAttribute('d', now.current.wrap > 0.02 ? wraps(t, now.current.wrap) : '')
      const grow = 1 + loud.current * 0.12 * now.current.wave + Math.sin(t * 9.4) * 0.025 * now.current.pulse
      bead.current?.setAttribute('transform', `translate(${W / 2} ${(MID + now.current.sag * 0.45 + y).toFixed(2)}) rotate(${(now.current.wrap * Math.sin(t * 2.4) * 9).toFixed(2)}) scale(${grow.toFixed(3)})`)
    }
    if (still) {
      // A complete still picture of each state.
      now.current = { ...goal }
      loud.current = state === 'listening' ? Math.max(0.3, loudness.current) : 0
      draw(0.3)
      return
    }
    const step = (at: number) => {
      const dt = Math.min(0.04, (at - last) / 1000)
      last = at
      let busy = state !== 'idle'
      for (const key of ['sag', 'wave', 'pulse', 'wrap'] as const) {
        const gap = goal[key] - now.current[key]
        now.current[key] += gap * Math.min(1, dt * 7)
        if (Math.abs(gap) > 0.01) busy = true
      }
      const target = state === 'listening' ? Math.min(1, Math.max(0, loudness.current)) : 0
      loud.current += (target - loud.current) * Math.min(1, dt * 16)
      const s = spring.current
      s.v += (-s.y * 190 - s.v * 11 - loud.current * Math.sin(at / 70) * 520) * dt
      s.y += s.v * dt
      if (Math.abs(s.y) > 0.02 || Math.abs(s.v) > 0.2) busy = true
      draw(at / 1000)
      if (busy) frame = requestAnimationFrame(step)
    }
    spring.current.v += state === 'idle' ? 0 : 60 // a small tug as it wakes
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [state, still, still ? level : 0])

  return (
    <svg className={`bead bead-${state}`} width={size * 2.6} height={size} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <BeadPaint id={paint} />
      <g data-thread="bead" fill="none" strokeLinecap="round">
        <path ref={left} className="bead-thread" /><path ref={right} className="bead-thread" />
      </g>
      <g ref={bead} transform={`translate(${W / 2} ${MID})`}>
        <g className="bead-body">
          <BeadBody paint={paint} />
        </g>
      </g>
      <path ref={round} className="bead-wrap" />
    </svg>
  )
}
