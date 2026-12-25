// The thread goes round the button while the finger is down. A tap winds it the rest of the way by itself; a longer hold let go early undoes it.
// A key press, a screen reader and a reader who asked for less motion do it in one go.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { animate, type AnimationPlaybackControls, type MotionValue } from 'motion/react'

const HOLD = 0.85 // seconds

type Props = { wind: MotionValue<number>; still: boolean; onHeld: () => void; children: ReactNode }
export function HoldButton({ wind, still, onHeld, children }: Props) {
  const hem = useRef<SVGRectElement>(null)
  const [down, setDown] = useState(false)
  const run = useRef<AnimationPlaybackControls>(undefined)
  const done = useRef(false)
  const showing = useRef(0)

  const show = (v: number) => {
    showing.current = v
    if (hem.current) { hem.current.style.strokeDasharray = `${v} 1`; hem.current.style.opacity = v > 0.01 ? '1' : '0' }
    wind.set(v)
  }
  useEffect(() => () => { run.current?.stop(); wind.set(0) }, [wind])

  const finish = () => { done.current = true; setDown(false); wind.set(0); onHeld() }
  const press = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (still || done.current || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    navigator.vibrate?.(8)
    setDown(true)
    run.current?.stop()
    const from = showing.current // caught on its way back, it carries on from there
    run.current = animate(from, 1, {
      duration: HOLD * (1 - from), ease: 'linear', onUpdate: show,
      onComplete: finish,
    })
  }
  const release = () => {
    if (!down || done.current) return
    setDown(false)
    run.current?.stop()
    if (showing.current < 0.35) {
      run.current = animate(showing.current, 1, { duration: 0.4, ease: 'easeInOut', onUpdate: show, onComplete: finish })
      return
    }
    run.current = animate(showing.current, 0, { type: 'spring', stiffness: 210, damping: 24, onUpdate: (v) => show(Math.max(0, v)) })
  }
  return (
    <button type="button" className="selfhelp-when" data-held={down || undefined}
      onPointerDown={press} onPointerUp={release} onPointerCancel={release} onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => { if (!done.current && (still || e.detail === 0)) { done.current = true; onHeld() } }}>
      <svg aria-hidden="true"><rect /><rect ref={hem} pathLength={1} /></svg>
      {children}
    </button>
  )
}
