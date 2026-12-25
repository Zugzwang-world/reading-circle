// Their own words as knots, with the thread pulled through one after another.
import { useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react'
import { languageOf } from '../../engine/languages'
import { Knot, ThreadPath } from '../../thread'
import { play } from '../../ui/sound'
import { threadThrough, useKnots } from './useKnots'
import type { Said } from './words'

export const EACH = 0.38 // seconds from one knot to the next

export default function SaidThread({ said }: { said: Said[] }) {
  const still = useReducedMotion()
  const box = useRef<HTMLDivElement>(null)
  const { w, h, at } = useKnots(box, said)
  const drawn = useMotionValue(still ? 1 : 0)
  const [tied, setTied] = useState(still ? said.length : 0)

  useEffect(() => {
    if (still) return
    const pull = animate(drawn, 1, { duration: 0.5 + said.length * EACH, ease: [0.45, 0, 0.55, 1] })
    const ties = said.map((_, i) => setTimeout(() => { setTied(i + 1); play('knot') }, (0.35 + i * EACH) * 1000))
    return () => { pull.stop(); ties.forEach(clearTimeout) }
  }, [])

  // It comes in from above the first knot and leaves below the last one, on its way to the cloth.
  const x = at[0]?.x ?? 14
  const d = h ? threadThrough([{ x, y: -160 }, ...at, { x, y: h + 40 }]) : ''
  return (
    <div className="saidThread" ref={box}>
      <svg className="saidThread-thread" width={w} height={h} aria-hidden>
        {d && <ThreadPath d={d} progress={drawn} width={3.4} />}
        {at.map((p, i) => <Knot key={i} x={p.x} y={p.y} r={said[i]?.keep ? 11 : 8.5} tied={i < tied} />)}
      </svg>
      <ol>
        {said.map((s, i) => (
          <li key={s.id} className="saidThread-item" data-keep={s.keep || undefined}>
            <span className="saidThread-place" data-knot aria-hidden />
            <motion.div initial={still ? false : { opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.34 + i * EACH, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
              <p className="saidThread-label">{s.label}</p>
              <p className="saidThread-text" lang={s.lang} style={s.lang === 'en-IN' ? undefined : { fontFamily: `'${languageOf(s.lang).font}', var(--ui)` }}>{s.text}</p>
            </motion.div>
          </li>
        ))}
      </ol>
    </div>
  )
}
