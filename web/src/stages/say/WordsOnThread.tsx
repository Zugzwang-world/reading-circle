// The reader's own words run along the thread and are pulled into a knot.
import { useEffect, useId, useRef, useState } from 'react'
import { animate, useReducedMotion } from 'motion/react'
import { languageOf } from '../../engine/languages'
import type { LangCode } from '../../engine/types'
import { Knot, ThreadPath } from '../../thread'

const HIGH = 190
// A hanging thread with its knot at one fifth of the way in.
const curve = (w: number) => `M-20 ${HIGH * 0.36}C${w * 0.18} ${HIGH * 0.84} ${w * 0.42} ${HIGH * 0.86} ${w * 0.62} ${HIGH * 0.62}S${w * 0.9} ${HIGH * 0.3} ${w + 20} ${HIGH * 0.44}`

export default function WordsOnThread({ text, lang, onTied }: { text: string; lang: LangCode; onTied: () => void }) {
  const still = useReducedMotion()
  const id = `thread-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const box = useRef<HTMLDivElement>(null)
  const path = useRef<SVGPathElement>(null)
  const words = useRef<SVGTextPathElement>(null)
  const [width, setWidth] = useState(0)
  const [knot, setKnot] = useState({ x: 0, y: 0 })
  const [tied, setTied] = useState(false)
  const finish = useRef(onTied)
  finish.current = onTied

  useEffect(() => { setWidth(box.current!.clientWidth) }, [])

  useEffect(() => {
    const line = path.current, run = words.current
    if (!width || !line || !run) return
    const length = line.getTotalLength()
    const at = length * 0.2
    const place = line.getPointAtLength(at)
    setKnot({ x: place.x, y: place.y })
    const tie = () => { setTied(true); finish.current() }
    if (still) { tie(); return }
    const long = run.getComputedTextLength()
    // The words enter from the right and are drawn into the knot, a little faster for a long thought.
    const pull = animate(length, at - long, {
      duration: Math.min(4.2, 1.5 + long / 420), ease: [0.35, 0, 0.45, 1],
      onUpdate: (v) => run.setAttribute('startOffset', v.toFixed(1)),
      onComplete: tie,
    })
    return () => pull.stop()
  }, [width, still, text])

  return (
    <div className="WordsOnThread" ref={box} style={{ height: HIGH }} aria-hidden>
      {width > 0 && (
        <svg width={width} height={HIGH}>
          <defs>
            <clipPath id={`${id}-clip`}><rect x={knot.x} y="-40" width={width} height={HIGH + 80} /></clipPath>
          </defs>
          <path id={id} ref={path} d={curve(width)} fill="none" />
          <ThreadPath d={curve(width)} width={4} slack={tied ? 0 : 0.15} />
          {!tied && (
            <g clipPath={`url(#${id}-clip)`}>
              <text dy="-12" lang={lang} style={{ fontFamily: `'${languageOf(lang).font}', var(--ui)` }}>
                <textPath ref={words} href={`#${id}`} startOffset={width * 2}>{text}</textPath>
              </text>
            </g>
          )}
          <Knot x={knot.x} y={knot.y} r={12} tied={tied} />
        </svg>
      )}
    </div>
  )
}
