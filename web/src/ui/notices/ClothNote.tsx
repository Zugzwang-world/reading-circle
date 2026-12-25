// A small cloth note that hangs from the thread: one sentence, one thing to do. It arrives folded in six and comes
// undone the way cloth does: across, then down, then down again. Put away, it folds up and goes back to the thread.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { DOMAttributes, ReactNode } from 'react'
import { animate, motion, useMotionValue, usePresence, useReducedMotion, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'
import type { Notice } from '../../engine/types'
import { Button } from '../parts'
import { say } from '../../engine/words'

type Hang = { x: MotionValue<number>; y: MotionValue<number>; turn: MotionValue<number> }
type Props = { notice: Notice; more: number; hang: Hang; hold: Pick<DOMAttributes<HTMLElement>, 'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel'>; onGo: () => void; onLater: () => void; onClose: () => void }

const soft = { type: 'spring', stiffness: 190, damping: 19 } as const
const fall = { type: 'spring', stiffness: 210, damping: 15 } as const
const shadeOf = (fold: number) => Math.abs(Math.sin(fold * Math.PI)) * 0.4

export default function ClothNote({ notice, more, hang, hold, onGo, onLater, onClose }: Props) {
  const still = useReducedMotion()
  const note = useRef<HTMLDivElement>(null)
  const cloth = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [flat, setFlat] = useState(!!still)
  const [here, gone] = usePresence()

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    note.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    const onPress = (e: PointerEvent) => { if (!note.current?.contains(e.target as Node)) onClose() }
    addEventListener('keydown', onKey)
    addEventListener('pointerdown', onPress)
    return () => { removeEventListener('keydown', onKey); removeEventListener('pointerdown', onPress); before?.focus?.({ preventScroll: true }) }
  }, [])

  // 1 is folded, 0 is flat: the left half over the right, then the two lower thirds.
  const from = still ? 0 : 1
  const across = useMotionValue(from), first = useMotionValue(from), second = useMotionValue(from)
  const scale = useTransform(across, [0, 1], [1, 0.36], { clamp: false })
  const turnAcross = useTransform(across, (v) => v * 176), lift = useTransform(across, (v) => Math.max(0, v) * 24)
  const turnFirst = useTransform(first, (v) => v * 176), turnSecond = useTransform(second, (v) => v * -172)
  const darkAcross = useTransform(across, shadeOf), darkFirst = useTransform(first, shadeOf), darkSecond = useTransform(second, shadeOf)
  const ground = useTransform(second, [0.4, 0], [0, 1])

  useLayoutEffect(() => { if (cloth.current) setSize({ w: cloth.current.offsetWidth, h: cloth.current.offsetHeight }) }, [notice.id, more])
  useEffect(() => {
    if (still) { if (!here) gone?.(); return }
    if (here) {
      const steps = [animate(across, 0, soft), animate(first, 0, { ...fall, delay: 0.13 }), animate(second, 0, { ...fall, delay: 0.27 })]
      void Promise.all(steps).then(() => setFlat(true))
      return () => steps.forEach((s) => s.stop())
    }
    setFlat(false)
    const up = { duration: 0.17, ease: [0.5, 0, 0.6, 1] } as const
    const steps = [animate(second, 1, up), animate(first, 1, { ...up, delay: 0.07 }), animate(across, 1, { ...up, delay: 0.14 })]
    void steps[2].then(() => gone?.())
  }, [here])

  const inside = (
    <>
      <p className="clothNote-body">{notice.body}</p>
      <div className="clothNote-actions">
        <Button tone="main" onClick={onGo}>{say(notice.title)}</Button>
        <Button tone="ghost" onClick={onLater}>{say('Not now')}</Button>
      </div>
      {more > 0 && <p className="clothNote-more">{say(more === 1 ? 'One more knot on the thread' : '{n} more knots on the thread', { n: more })}</p>}
    </>
  )
  // While it folds, the cloth is six pieces, each showing its own part of the same note, each hinged on the one above.
  const { w, h } = size
  const piece = (left: boolean, row: number): ReactNode => (
    <motion.div className="clothNote-piece" data-row={row} style={{ width: w / 2, height: h / 3, rotateX: [undefined, turnFirst, turnSecond][row] }}>
      <div className="clothNote-front">
        <div className="clothNote-cloth" style={{ width: w, height: h, left: left ? 0 : -w / 2, top: (-row * h) / 3 }}>{inside}</div>
        <motion.i style={{ opacity: [left ? darkAcross : 0, darkFirst, darkSecond][row] }} />
      </div>
      <div className="clothNote-back"><motion.i style={{ opacity: [darkAcross, darkFirst, darkSecond][row] }} /></div>
      {row < 2 && piece(left, row + 1)}
    </motion.div>
  )
  return (
    <motion.div ref={note} className="clothNote" role="dialog" aria-label={say('A note on your thread')} tabIndex={-1} style={{ x: hang.x, y: hang.y, rotate: still ? 0 : hang.turn, scale, pointerEvents: here ? undefined : 'none' }} {...hold}>
      <motion.span className="clothNote-shade" aria-hidden style={{ opacity: ground }} />
      {!flat && h > 0 && (
        <div className="clothNote-fold" aria-hidden inert>
          <div style={{ position: 'absolute', left: w / 2 }}>{piece(false, 0)}</div>
          <motion.div className="clothNote-over" style={{ width: w / 2, z: lift, rotateY: turnAcross }}>{piece(true, 0)}</motion.div>
        </div>
      )}
      {/* the real one is there from the start, so its buttons answer before the cloth has settled */}
      <div ref={cloth} className="clothNote-cloth" style={{ opacity: flat ? 1 : 0 }}>{inside}</div>
    </motion.div>
  )
}
