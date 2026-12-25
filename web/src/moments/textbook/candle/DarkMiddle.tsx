// Section 2: Faraday's own experiment. Hold the bent glass tube in the dark middle of the flame: the vapour comes along it,
// and at the far end it can be lit, so one candle burns in two places.
import { motion } from 'motion/react'
import { oval } from '../Patch'
import { Candle, Flame } from './Candle'
import { GlassTube } from './GlassTube'
import { DarkRoom, Light } from './Light'
import { TubeGrip } from './TubeGrip'
import { TUBE, useTube } from './useTube'
import './candle.css'

export default function DarkMiddle() {
  const tube = useTube()
  const { inPlace, still } = tube
  return (
    <g className="candle candle--wax" ref={tube.scene}>
      <DarkRoom />
      <Light x={150} y={262} />
      <Light x={300} y={124} size={0.5} on={inPlace} />

      {/* the flask he filled first: the vapour lies at the bottom, because it is heavy */}
      <g transform="translate(-17 0)">
        <path d="M254 330V356C226 366 222 420 246 430H284C308 420 304 366 276 356V330Z" className="candle-jar" />
        <path d="M234 398C244 390 252 402 264 395S288 392 297 400C296 416 290 426 282 428H248C240 426 234 414 234 398Z" className="candle-vapour-heap" />
        <path d="M254 330V356C226 366 222 420 246 430H284C308 420 304 366 276 356V330M249 330H281" className="candle-jar-stitch" />
      </g>

      <Candle x={150} y={345} tall={160} />
      <path d={oval(150, 294, 8, 11)} className="candle-target" data-found={inPlace || undefined} />

      <motion.g style={{ x: tube.x, y: tube.y }}>
        <GlassTube d={TUBE.path} />
        <motion.path d={TUBE.path} className="candle-vapour" initial={false} animate={{ pathLength: inPlace ? 1 : 0, opacity: inPlace ? 1 : 0 }}
          transition={still ? { duration: 0 } : { pathLength: { duration: inPlace ? 1.1 : 0.2, ease: 'linear' }, opacity: { duration: 0.2 } }} />
        <g transform={`translate(${TUBE.far.x} ${TUBE.far.y - 4})`}>
          <motion.g initial={false} animate={{ scaleY: inPlace ? 1 : 0, scaleX: inPlace ? 1 : 0.3, opacity: inPlace ? 1 : 0 }} style={{ originX: 0.5, originY: 1 }}
            transition={still ? { duration: 0 } : inPlace ? { type: 'spring', stiffness: 190, damping: 11, delay: 1.1, opacity: { duration: 0.1, delay: 1.1 } } : { duration: 0.18 }}>
            <Flame size={0.36} />
          </motion.g>
        </g>
      </motion.g>
      <TubeGrip tube={tube} />
    </g>
  )
}
