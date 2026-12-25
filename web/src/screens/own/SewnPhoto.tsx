// The wait: a thread is sewn under the printed rows of the reader's own photo, and each row lights up as it is picked up.
// The rows are the real ones, found on the device. The thread slows near the end and only finishes when the words are here.
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react'
import { say } from '../../engine/words'
import { Knot, ThreadPath } from '../../thread'
import type { Photo } from './photo'

const W = 300, LEFT = 36, RIGHT = 264

type Props = { photo: Photo; read: boolean; still: boolean; onSewn: () => void }

export default function SewnPhoto({ photo, read, still, onSewn }: Props) {
  const calm = useReducedMotion()
  const clip = `sewn${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const drawn = useMotionValue(calm ? 1 : 0)
  const [lit, setLit] = useState(calm ? photo.rows.length : 0)
  const [tied, setTied] = useState(false)
  const done = useRef(onSewn)
  done.current = onSewn
  const H = W / photo.ratio

  const { d, rows, step } = useMemo(() => {
    const ys = photo.rows.map((r) => r * H)
    const gaps = ys.slice(1).map((y, i) => y - ys[i]).sort((a, b) => a - b)
    const gap = gaps[Math.floor(gaps.length / 2)] ?? 14
    const under = ys.map((y) => y + gap * 0.42)
    let path = `M${LEFT - 22} -6C${LEFT - 26} ${under[0] * 0.5} ${LEFT - 14} ${under[0] - 4} ${LEFT} ${under[0]}`
    under.forEach((y, i) => {
      const [from, to] = i % 2 ? [RIGHT, LEFT] : [LEFT, RIGHT]
      path += `Q${(from + to) / 2} ${y + (i % 3) - 1} ${to} ${y}`
      const next = under[i + 1]
      const out = i % 2 ? -11 : 11
      if (next !== undefined) path += `C${to + out} ${y} ${to + out} ${next} ${to} ${next}`
    })
    return { d: path, rows: ys, step: gap }
  }, [photo.rows, H])
  const end = { x: rows.length % 2 ? RIGHT : LEFT, y: rows[rows.length - 1] + step * 0.42 }

  useMotionValueEvent(drawn, 'change', (v) => setLit(Math.min(rows.length, Math.floor(v * (rows.length + 0.6)))))
  // On the way: quick at first, then slower and slower, so it never pretends to be finished.
  useEffect(() => {
    if (calm || still || read) return
    setTied(false)
    const sewing = animate(drawn, [0, 0.62, 0.86, 0.95], { duration: 14, times: [0, 0.26, 0.55, 1], ease: 'linear' })
    return () => sewing.stop()
  }, [calm, still, read, drawn])
  useEffect(() => {
    if (!read) return
    if (calm) { setTied(true); done.current(); return }
    let hold: ReturnType<typeof setTimeout>
    const last = animate(drawn, 1, { duration: 0.75, ease: [0.4, 0, 0.2, 1], onComplete: () => { setTied(true); hold = setTimeout(() => done.current(), 420) } })
    return () => { last.stop(); clearTimeout(hold) }
  }, [read, calm, drawn])

  return (
    <figure className="sewn" data-still={still} style={{ aspectRatio: photo.ratio }}>
      <img src={photo.url} alt={say('Your photo of your notes')} />
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <clipPath id={clip}>{rows.slice(0, lit).map((y, i) => {
          // Each row lights up to halfway to the next, so no dark band is left between two of them.
          const top = i ? (rows[i - 1] + y) / 2 : y - step * 0.6
          return <rect key={i} x="0" y={top} width={W} height={(i < rows.length - 1 ? (y + rows[i + 1]) / 2 : y + step * 0.6) - top + 0.5} />
        })}</clipPath>
        <image href={photo.url} width={W} height={H} clipPath={`url(#${clip})`} preserveAspectRatio="none" />
        <ThreadPath d={d} progress={drawn} width={2.6} />
        <Knot x={end.x} y={end.y} r={7} tied={tied} />
      </svg>
    </figure>
  )
}
