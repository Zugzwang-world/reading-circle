// The thread they spoke on, and beside it, once they say yes, a second strand in their own dye: the copy. The two are
// held together at both ends, and between them they move with whatever sound there is.
import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'

const STEP = 6, APART = 8 // pixels: between two points of a strand, and from the middle to each strand
type Props = { two: boolean; waiting?: boolean; level?: () => number }

export function TwoStrands({ two, waiting = false, level }: Props) {
  const svg = useRef<SVGSVGElement>(null)
  const still = useReducedMotion()
  const want = useRef({ two, waiting, level })
  want.current = { two, waiting, level }
  const wake = useRef(() => {})
  const now = useRef({ apart: two ? 1 : 0, loud: 0, hum: 0 }).current

  useEffect(() => {
    const el = svg.current!
    const [copy, copyPly, mine, minePly] = el.querySelectorAll('path')
    let frame = 0, last = 0
    const draw = (t: number) => {
      const width = el.clientWidth, mid = el.clientHeight / 2
      if (!width) return
      const count = Math.ceil(width / STEP)
      const line = (side: number) => {
        let d = ''
        for (let i = 0; i <= count; i++) {
          const x = (i / count) * width, held = Math.max(0, Math.sin((Math.PI * i) / count)) ** 0.6 // at the far end the sine can come out a hair below zero
          const swell = 0.6 + 0.4 * Math.sin(x * 0.017 + t * 2.3 + side)
          const wave = (now.loud * 11 + now.hum * 2.6) * swell * Math.sin(x * 0.046 - t * (now.loud > 0.02 ? 19 : 4) + side * 0.8)
          d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${(mid + held * (side * APART * now.apart + wave)).toFixed(1)}`
        }
        return d
      }
      const first = line(-1), second = line(1)
      mine.setAttribute('d', first)
      minePly.setAttribute('d', first)
      copy.setAttribute('d', second)
      copyPly.setAttribute('d', second)
    }
    const step = (at: number) => {
      const dt = Math.min(0.04, last ? (at - last) / 1000 : 0.016)
      last = at
      const { two, waiting, level } = want.current
      const toward = (from: number, to: number, seconds: number) => from + (to - from) * (1 - Math.exp(-dt / seconds))
      const heard = level?.() ?? 0
      now.apart = toward(now.apart, two ? 1 : 0, 0.22)
      now.loud = toward(now.loud, heard, heard > now.loud ? 0.03 : 0.2)
      now.hum = toward(now.hum, waiting ? 1 : 0, 0.25)
      draw(at / 1000)
      // When all is still again the loop stops until something changes.
      frame = waiting || level || Math.abs(now.apart - (two ? 1 : 0)) > 0.005 || now.loud > 0.004 || now.hum > 0.01 ? requestAnimationFrame(step) : 0
      if (!frame) last = 0
    }
    wake.current = () => {
      if (still) { now.apart = want.current.two ? 1 : 0; return draw(0) }
      if (!frame) frame = requestAnimationFrame(step)
    }
    const resized = new ResizeObserver(() => { if (!frame) draw(0) })
    resized.observe(el)
    draw(0)
    wake.current()
    return () => { cancelAnimationFrame(frame); resized.disconnect() }
  }, [still])

  useEffect(() => wake.current(), [two, waiting, level])

  return (
    <svg ref={svg} className="TwoStrands" data-two={two || undefined} aria-hidden="true">
      <path className="TwoStrands-copy" /><path className="TwoStrands-ply TwoStrands-ply-copy" />
      <path className="TwoStrands-mine" /><path className="TwoStrands-ply" />
    </svg>
  )
}
