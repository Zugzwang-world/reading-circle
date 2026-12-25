// What the hand holds. It is an ordinary button laid over the cloth, not part of the drawing, so a finger finds it above the
// threads and a keyboard or a screen reader can use it too.
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useTransform } from 'motion/react'
import { candle } from '../../../books/candle'
import { say } from '../../../engine/words'
import { TALL, WIDE } from '../route'
import { TUBE, type useTube } from './useTube'

// What Faraday said to the children when the far end lit.
const HIS_WORDS = candle.sections[1].paragraphs.flatMap((p) => p.lines).find((l) => l.id === 'p2.l21')?.text

export function TubeGrip({ tube }: { tube: ReturnType<typeof useTube> }) {
  const [cloth, setCloth] = useState<HTMLElement | null>(null)
  useEffect(() => setCloth(tube.scene.current?.closest<HTMLElement>('.textbook-map') ?? null), [tube.scene])
  const left = useTransform(tube.x, (x) => `${((TUBE.grip.x + x) / WIDE) * 100}%`)
  const top = useTransform(tube.y, (y) => `${((TUBE.grip.y + y) / TALL) * 100}%`)
  if (!cloth) return null
  return createPortal(
    <>
      <motion.button type="button" className="candle-grip" style={{ left, top, x: '-50%', y: '-50%' }} aria-pressed={tube.inPlace} data-alone={tube.alone || undefined}
        aria-label={say('Hold the glass tube in the dark middle of the flame')} onPointerDown={tube.hold} onClick={tube.tap} />
      <p className="candle-says" aria-live="polite">{tube.inPlace ? <q lang="en">{HIS_WORDS}</q> : say('Hold the end of the tube in the dark middle of the flame.')}</p>
    </>, cloth)
}
