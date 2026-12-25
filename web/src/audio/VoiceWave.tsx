// The thread the companion sits on. At rest it hangs under the bead's weight; while the reader speaks,
// their loudness leaves the bead and runs along the thread to both edges, so it is a real picture of the voice.
import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'

const SPEED = 420 // pixels a second that the voice travels along the thread
const STEP = 5 // pixels between two points of the drawn line
const HANG = 12 // how far the resting bead pulls its middle down; VoiceBox.css moves the sign on the bead by the same

export default function VoiceWave({ level, live }: { level: () => number; live: boolean }) {
  const svg = useRef<SVGSVGElement>(null)
  const still = useReducedMotion()
  const levelRef = useRef(level)
  levelRef.current = level

  useEffect(() => {
    const el = svg.current!
    const paths = el.querySelectorAll('path')
    let width = el.clientWidth
    const height = el.clientHeight
    const history: number[] = [] // loudness, newest first, one entry per frame
    let sag = 1 // 1 = hanging, 0 = pulled tight
    let frame = 0
    let last = performance.now()
    let msPerFrame = 16

    const draw = (time: number) => {
      if (!width) return // hidden, so there is no thread to measure
      const half = width / 2
      let d = ''
      for (let x = 0; x <= width + STEP; x += STEP) {
        const away = Math.abs(x - half)
        const hang = (HANG - Math.pow(away / half, 1.7) * 38) * sag
        const heard = history[Math.floor(((away / SPEED) * 1000) / msPerFrame)] ?? 0
        const ends = Math.cos(Math.min(1, away / half) * Math.PI * 0.5) ** 0.6 // both ends are held still
        const wave = heard * ends * height * 0.36 * Math.sin(away * 0.075 - time * 0.011)
        d += `${d ? 'L' : 'M'}${x} ${(height / 2 + hang + wave).toFixed(1)}`
      }
      paths.forEach((p) => p.setAttribute('d', d))
    }

    const tick = (time: number) => {
      msPerFrame += (Math.min(50, time - last) - msPerFrame) * 0.1
      last = time
      sag += ((live ? 0.12 : 1) - sag) * 0.12
      history.unshift(live ? levelRef.current() : 0)
      history.length = Math.min(history.length, 240)
      draw(time)
      // At rest nothing moves, so the loop stops until the reader speaks again.
      if (live || Math.abs(1 - sag) > 0.004 || history.some((h) => h > 0.01)) frame = requestAnimationFrame(tick)
    }

    let slow = 0
    if (still) {
      // No travelling wave: the thread only grows thicker as the voice gets louder.
      sag = live ? 0 : 1
      draw(0)
      if (live) slow = window.setInterval(() => { el.style.setProperty('--voice', levelRef.current().toFixed(2)) }, 200)
    } else {
      if (live) history.push(...Array.from({ length: 10 }, (_, i) => 0.5 - i * 0.05)) // the tap plucks the thread
      frame = requestAnimationFrame(tick)
    }
    const resized = new ResizeObserver(() => { width = el.clientWidth; draw(last) })
    resized.observe(el)
    return () => { cancelAnimationFrame(frame); clearInterval(slow); el.style.removeProperty('--voice'); resized.disconnect() }
  }, [live, still])

  return (
    <svg ref={svg} className="VoiceBox-wave" data-thread="" aria-hidden>
      <path className="VoiceBox-thread" />
      <path className="VoiceBox-twist" />
    </svg>
  )
}
