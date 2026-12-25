// The thread the reader speaks through: a string held at both ends. A voice hits it fast and dies away slowly, and
// every tap or typed letter plucks it, so speaking and typing play the same thread.
import { useEffect, useImperativeHandle, useRef, type Ref, type RefObject } from 'react'
import { useReducedMotion } from 'motion/react'

export type StringHandle = { pluck: (at: number, px: number) => void }
type Props = {
  level?: () => number // how loud the voice is right now, 0 to 1
  live?: boolean // the microphone is open
  busy?: boolean // Sarvam is writing the words down: a slow, small swing, so the wait is never still
  hang?: number // how far the middle hangs at rest, in pixels
  rider?: RefObject<HTMLElement | null> // what sits on the middle of the string and is carried by it
  ref?: Ref<StringHandle>
}

// The ways a string can swing: how many bellies, how fast, how much of the voice goes into each (dull, bright).
const SWINGS = [[1, 5.1, 0.6, 0.3], [2, 8.9, 0.22, 0.44], [3, 12.7, 0.32, 0.24], [4, 15.8, 0.08, 0.2], [5, 18.6, 0.08, 0.22], [7, 22.3, 0, 0.12]] as const
const STEP = 6 // pixels between two points of the drawn line
const ATTACK = 0.02, DECAY = 0.23 // seconds

export default function VoiceString({ level, live = false, busy = false, hang = 0, rider, ref }: Props) {
  const svg = useRef<SVGSVGElement>(null)
  const still = useReducedMotion()
  const want = useRef({ level, live, busy })
  want.current = { level, live, busy }
  const wake = useRef(() => {})
  // One pair of numbers for each swing: where it is and how fast it moves. They outlive every change of state.
  const rung = useRef(SWINGS.map(() => ({ p: 0, q: 0 }))).current
  const now = useRef({ loud: 0, bright: 0.4, sag: 1, pull: 0, hum: 0 }).current

  useImperativeHandle(ref, () => ({
    pluck(at, px) {
      if (still) return
      SWINGS.forEach(([n], i) => { rung[i].q += (px * Math.sin(Math.PI * n * Math.min(0.94, Math.max(0.06, at)))) / n ** 0.8 })
      wake.current()
    },
  }), [still, rung])

  useEffect(() => {
    const el = svg.current!
    const paths = el.querySelectorAll('path')
    let width = 0, mid = 0, count = 0, frame = 0, last = 0
    let bellies: Float32Array[] = []
    const size = () => {
      width = el.clientWidth; mid = el.clientHeight / 2; count = Math.max(2, Math.ceil(width / STEP))
      bellies = SWINGS.map(([n]) => Float32Array.from({ length: count + 1 }, (_, i) => Math.sin((Math.PI * n * i) / count)))
    }
    const draw = (t: number) => {
      if (!width) return // hidden, so there is no thread to measure
      const reach = Math.min(mid * 0.82, width * 0.16) * now.loud
      const how = SWINGS.map(([, hz, dull, bright], i) =>
        reach * (dull + (bright - dull) * now.bright) * Math.cos(6.283 * hz * t + i * 1.9) + rung[i].p + (i < 2 ? now.hum * 3.4 * Math.sin(t * (3.1 + i * 1.7)) : 0))
      let d = '', centre = 0
      for (let i = 0; i <= count; i++) {
        const away = Math.abs((i / count) * 2 - 1)
        let y = 0
        for (let n = 0; n < how.length; n++) y += how[n] * bellies[n][i]
        if (i === count >> 1) centre = y
        d += `${i ? 'L' : 'M'}${((i / count) * width).toFixed(1)} ${(mid + y + (hang - away ** 1.7 * hang * 3.2) * now.sag).toFixed(1)}`
      }
      paths.forEach((p) => p.setAttribute('d', d))
      // What sits on the string is heavier than the string, so it follows only part of the way.
      if (rider?.current) rider.current.style.transform = `translateY(${(centre * 0.55).toFixed(1)}px) scale(${(1 + now.loud * 0.09).toFixed(3)})`
    }
    const step = (at: number) => {
      const dt = Math.min(0.04, last ? (at - last) / 1000 : 0.016)
      last = at
      const { level, live, busy } = want.current
      const heard = live ? (level?.() ?? 0) : 0
      if (heard > now.loud + 0.14) now.bright = (now.bright + 0.37 + heard * 0.3) % 1 // each syllable rings a little differently
      now.loud += (heard - now.loud) * (1 - Math.exp(-dt / (heard > now.loud ? ATTACK : DECAY)))
      now.hum += ((busy ? 1 : 0) - now.hum) * (1 - Math.exp(-dt / 0.25))
      // Pulled tight when the microphone opens, let down when it closes, past the mark and back both times.
      now.pull += (((live || busy ? 0.1 : 1) - now.sag) * 260 - now.pull * 15) * dt
      now.sag += now.pull * dt
      let ringing = 0
      rung.forEach((r, i) => {
        const turn = 6.283 * SWINGS[i][1] * dt, fade = Math.exp(-dt * (4 + i * 1.1)), c = Math.cos(turn), s = Math.sin(turn), { p, q } = r
        r.p = (p * c + q * s) * fade
        r.q = (q * c - p * s) * fade
        ringing += Math.abs(r.p) + Math.abs(r.q)
      })
      draw(at / 1000)
      // When it is still again, the loop stops until the next touch.
      frame = live || busy || ringing > 0.3 || now.loud > 0.004 || now.hum > 0.01 || Math.abs(now.pull) > 0.02 ? requestAnimationFrame(step) : 0
      if (!frame) last = 0
    }
    wake.current = () => { if (!frame && !still) frame = requestAnimationFrame(step) }
    size()
    const resized = new ResizeObserver(() => { size(); if (!frame) draw(0) })
    resized.observe(el)
    draw(0)
    return () => { cancelAnimationFrame(frame); resized.disconnect() }
  }, [still, hang, rider, rung, now])

  useEffect(() => {
    if (!still) return wake.current()
    // No swinging: the thread only grows thicker as the voice gets louder.
    if (!live) return
    const slow = window.setInterval(() => svg.current?.style.setProperty('--voice', (want.current.level?.() ?? 0).toFixed(2)), 200)
    return () => { clearInterval(slow); svg.current?.style.removeProperty('--voice') }
  }, [live, busy, still])

  return (
    <svg ref={svg} className="VoiceBox-wave" data-thread="" aria-hidden>
      <path className="VoiceBox-thread" />
      <path className="VoiceBox-twist" />
    </svg>
  )
}
