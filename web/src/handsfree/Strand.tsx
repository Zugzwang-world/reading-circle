// Whose turn it is, seen from across the room. While the app speaks, the thread hangs down the margin of the words.
// When it is the reader's turn it swings across the whole screen with the bead large in the middle.
// The waves are the real loudness of whoever is speaking, running out from the bead along the thread.
import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { Bead, Knot } from '../thread'
import type { Turn } from './run'

const STEP = 6 // pixels between two points of the drawn thread
const SPEED = 520 // pixels a second that a voice travels along it
const BEAD_SIZE = 260 // drawn large and scaled down, so it stays sharp
const BEAD_RADIUS = (BEAD_SIZE * 13.5) / 50 // from the bead's own drawing

// ax, ay, bx, by: the two ends of the thread. u: where the bead sits between them. slack: how far it hangs.
type Pose = { ax: number; ay: number; bx: number; by: number; u: number; radius: number; slack: number; wave: number }
const keys = ['ax', 'ay', 'bx', 'by', 'u', 'radius', 'slack', 'wave'] as const

function poseFor(turn: Turn, w: number, h: number): Pose {
  const across = turn === 'yours' || turn === 'thinking' || turn === 'waiting'
  if (across) {
    const big = Math.min(w * 0.21, h * 0.13, 120)
    const y = h * 0.47
    return { ax: -30, ay: y, bx: w + 30, by: y, u: 0.5, radius: turn === 'thinking' ? big * 0.62 : big, slack: turn === 'waiting' ? 26 : 0, wave: h * 0.12 }
  }
  const x = w < 760 ? 44 : Math.max(70, w * 0.13)
  const paused = turn === 'paused'
  return { ax: x, ay: -30, bx: x, by: h + 30, u: paused ? 0.5 : 0.42, radius: w < 760 ? 15 : 20, slack: paused ? 15 : 0, wave: 15 }
}

export default function Strand({ turn, level, knots }: { turn: Turn; level: () => number; knots: number }) {
  const box = useRef<HTMLDivElement>(null)
  const bead = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const latest = useRef({ turn, level })
  latest.current = { turn, level }

  useEffect(() => {
    const el = box.current!
    const paths = el.querySelectorAll<SVGPathElement>('.HandsFree-thread, .HandsFree-twist')
    let w = el.clientWidth, h = el.clientHeight
    const now = poseFor(latest.current.turn, w, h)
    const speed: Pose = { ax: 0, ay: 0, bx: 0, by: 0, u: 0, radius: 0, slack: 0, wave: 0 }
    const heard: number[] = [] // loudness, newest first, one for each frame
    let msPerFrame = 16

    const draw = (time: number) => {
      const long = Math.hypot(now.bx - now.ax, now.by - now.ay)
      const tx = (now.bx - now.ax) / long, ty = (now.by - now.ay) / long
      const middle = now.u * long
      const at = (s: number) => {
        const away = Math.abs(s - middle)
        const held = Math.sin(Math.PI * Math.min(1, Math.max(0, s / long))) ** 0.5
        const loud = still ? 0 : heard[Math.floor(((away / SPEED) * 1000) / msPerFrame)] ?? 0
        const near = Math.min(1, away / (now.radius * 1.6 + 1)) // still where it enters the bead
        const off = loud * held * near * now.wave * Math.sin(away * (now.radius > 40 ? 0.052 : 0.11) - time * 0.012)
        // Slack: a level thread sags, a hanging one drifts to the side.
        const hang = now.slack * Math.sin((s / long) * Math.PI)
        const drift = now.slack * Math.sin((s / long) * Math.PI * 5) * held
        return { x: now.ax + tx * s - ty * off - ty * drift, y: now.ay + ty * s + tx * off + tx * hang }
      }
      // It runs on past both ends, so no loose end shows while it swings.
      const beyond = 900
      let d = `M${(now.ax - tx * beyond).toFixed(1)} ${(now.ay - ty * beyond).toFixed(1)}`
      for (let s = 0; s <= long; s += STEP) { const p = at(s); d += `L${p.x.toFixed(1)} ${p.y.toFixed(1)}` }
      d += `L${(now.bx + tx * beyond).toFixed(1)} ${(now.by + ty * beyond).toFixed(1)}`
      paths.forEach((p) => p.setAttribute('d', d))
      const b = at(middle)
      const swell = 1 + (heard[0] ?? 0) * (now.radius > 40 ? 0.22 : 0.3)
      bead.current!.style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px) scale(${((now.radius / BEAD_RADIUS) * swell).toFixed(4)})`
      el.querySelectorAll<SVGGElement>('.HandsFree-knot').forEach((g, i) => {
        const p = at(Math.min(long - 10, middle + now.radius + 34 + i * 26))
        g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${((Math.atan2(ty, tx) * 180) / Math.PI).toFixed(1)})`)
      })
    }

    let frame = 0, slow = 0, last = performance.now()
    const tick = (time: number) => {
      const dt = Math.min(0.034, (time - last) / 1000)
      msPerFrame += (Math.min(50, time - last) - msPerFrame) * 0.1
      last = time
      const goal = poseFor(latest.current.turn, w, h)
      for (const key of keys) {
        speed[key] += ((goal[key] - now[key]) * 95 - speed[key] * 15.5) * dt
        now[key] += speed[key] * dt
      }
      const loud = latest.current.level()
      heard.unshift((heard[0] ?? 0) + (loud - (heard[0] ?? 0)) * 0.5)
      heard.length = Math.min(heard.length, 260)
      draw(time)
      frame = requestAnimationFrame(tick)
    }
    // Without motion the thread is simply where it belongs, and grows thicker as the voice gets louder.
    const settle = () => { Object.assign(now, poseFor(latest.current.turn, w, h)); draw(0); el.style.setProperty('--loud', latest.current.level().toFixed(2)) }
    if (still) { settle(); slow = window.setInterval(settle, 160) } else frame = requestAnimationFrame(tick)
    const resized = new ResizeObserver(() => { w = el.clientWidth; h = el.clientHeight; if (still) settle() })
    resized.observe(el)
    return () => { cancelAnimationFrame(frame); clearInterval(slow); resized.disconnect() }
  }, [still])

  const state = turn === 'yours' ? 'listening' : turn === 'thinking' ? 'thinking' : 'idle'
  return (
    <div className="HandsFree-strand" data-turn={turn} ref={box} aria-hidden="true">
      <svg>
        <path className="HandsFree-thread" />
        <path className="HandsFree-twist" />
        {Array.from({ length: knots }, (_, i) => <g key={i} className="HandsFree-knot"><Knot x={0} y={0} r={7} /></g>)}
      </svg>
      <div className="HandsFree-bead" ref={bead}><Bead state={state} size={BEAD_SIZE} /></div>
    </div>
  )
}
