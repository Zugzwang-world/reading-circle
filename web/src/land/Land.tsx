// The window onto the land. It is drawn only when something changes: the light, or how far the train has come.
import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import { useReducedMotion } from 'motion/react'
import type { Kind } from '../engine/types'
import { lightAt } from './light'
import { paintOn, type Picture } from './picture'
import './Land.css'

export type LandHandle = { travelTo: (at: number) => void } // follows a finger at once, with no glide of its own
type Props = {
  kind: Kind
  done: number // how much of the book is read, 0 to 1
  travel?: number // left out where the finger moves it
  seconds?: number // how long a change of light or place takes
  horizon?: number
  className?: string
  ref?: Ref<LandHandle>
}
const glide = (x: number) => x * x * x * (x * (x * 6 - 15) + 10)

export default function Land({ kind, done, travel, seconds = 0.7, horizon = 0.62, className = '', ref }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const at = useRef({ light: lightAt(kind, done), travel: travel ?? 0, frame: 0, picture: undefined as Picture | undefined, horizon })
  at.current.horizon = horizon

  const draw = () => at.current.picture?.draw(at.current.light, at.current.travel, at.current.horizon)

  useEffect(() => {
    const canvas = document.createElement('canvas')
    const picture = paintOn(canvas)
    if (!picture) return
    const el = box.current!
    el.prepend(canvas)
    at.current.picture = picture
    const watch = new ResizeObserver(() => {
      if (!el.clientWidth || !el.clientHeight) return
      picture.fit(el.clientWidth, el.clientHeight)
      draw()
      el.dataset.drawn = ''
    })
    watch.observe(el)
    const lost = () => { delete el.dataset.drawn }
    canvas.addEventListener('webglcontextlost', lost)
    return () => {
      canvas.removeEventListener('webglcontextlost', lost)
      watch.disconnect()
      at.current.picture = undefined
      picture.end()
      canvas.remove()
    }
  }, [])

  useEffect(() => {
    const s = at.current, light = lightAt(kind, done), from = { light: s.light, travel: s.travel }, began = performance.now()
    const step = (time: number) => {
      const part = still ? 1 : Math.min(1, Math.max(0, time - began) / 1000 / seconds), t = glide(part)
      s.light = light.map((v, i) => from.light[i] + (v - from.light[i]) * t)
      if (travel !== undefined) s.travel = from.travel + (travel - from.travel) * t
      draw()
      s.frame = part < 1 ? requestAnimationFrame(step) : 0
    }
    s.frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(s.frame)
  }, [kind, done, travel, seconds, still])

  useImperativeHandle(ref, () => ({ travelTo: (to) => { at.current.travel = to; if (!at.current.frame) draw() } }))

  return <div ref={box} className={`land ${className}`} aria-hidden="true" />
}
