// A station: an embroidery hoop with cotton stretched in it. What is stitched inside shows the kind of work done there.
// `clock` runs through the replay and `beat` is when this station works; the stitches appear during that time.
import { motion, useTransform, type MotionValue } from 'motion/react'
import type { Amount, Motif } from './words'
import { through, type Beat } from './timeline'

type Stitching = { done: MotionValue<number> }

// One stitch that draws itself between two moments of the station's work (0 to 1).
function Stitch({ d, done, from = 0, to = 1, className = 'ink', width = 4 }: Stitching & { d: string; from?: number; to?: number; className?: string; width?: number }) {
  const pathLength = useTransform(done, [from, to], [0, 1])
  const opacity = useTransform(done, (p) => (p > from ? 1 : 0))
  return <motion.path className={`trace-hoop__${className}`} d={d} strokeWidth={width} style={{ pathLength, opacity }} />
}

// Saaras: sound on the left becomes lines of words on the right.
const heights = [10, 24, 40, 28, 46, 30, 14]
const Listen = ({ done }: Stitching) => (
  <>
    {heights.map((h, i) => <Stitch key={i} done={done} from={i * 0.07} to={i * 0.07 + 0.15} d={`M${25 + i * 6.5} ${60 - h / 2} V${60 + h / 2}`} className="thread" />)}
    {[48, 60, 72].map((y, i) => <Stitch key={y} done={done} from={0.55 + i * 0.14} to={0.7 + i * 0.14} d={`M76 ${y} H${[97, 92, 88][i]}`} />)}
  </>
)

// Prism: one thread per answer it weighed, as thick as the probability it gave. Only real values set the thickness.
function Weigh({ done, amounts }: Stitching & { amounts: Amount[] }) {
  const shown = amounts.slice(0, 5)
  const rows = shown.length ? shown.map((a) => a.value) : [0.2, 0.2, 0.2]
  const gap = Math.min(18, 62 / rows.length)
  return (
    <>
      {rows.map((value, i) => {
        const y = 60 + (i - (rows.length - 1) / 2) * gap
        return <Stitch key={i} done={done} from={0.1} to={0.55 + i * 0.08} d={`M24 60 C46 60 46 ${y} 66 ${y} H94`} width={1.5 + value * 11} className={i === 0 && shown.length ? 'thread' : 'ink'} />
      })}
      <Stitch done={done} from={0} to={0.1} d="M23 54 V66" width={5} />
    </>
  )
}

// 105B: lines of running stitch, written one after another.
const Write = ({ done }: Stitching) => (
  <>
    {[42, 54, 66, 78].map((y, row) => [0, 1, 2, 3].slice(0, row === 3 ? 2 : 4).map((n) => {
      const from = (row * 4 + n) / 15
      return <Stitch key={`${row}-${n}`} done={done} from={from} to={from + 0.066} d={`M${31 + n * 15.5} ${y} h10`} className={row === 3 ? 'thread' : 'ink'} />
    }))}
  </>
)

// Bulbul: the crested bird it is named after, and its song.
const Speak = ({ done }: Stitching) => (
  <>
    <Stitch done={done} from={0} to={0.4} d="M26 82 L44 68 C40 52 48 42 60 42 C70 42 74 50 72 58 C70 72 58 80 44 78 Z" />
    <Stitch done={done} from={0.35} to={0.45} d="M54 42 L52 31 L62 41" />
    <Stitch done={done} from={0.4} to={0.48} d="M73 50 L82 53 L73 56" className="thread" />
    <Stitch done={done} from={0.44} to={0.48} d="M63 50 h.1" width={6} />
    <Stitch done={done} from={0.5} to={0.7} d="M86 44 Q92 53 86 62" className="thread" />
    <Stitch done={done} from={0.7} to={0.95} d="M93 38 Q102 53 93 68" className="thread" />
  </>
)

// Mayura: a peacock feather, one eye inside another.
const Carry = ({ done }: Stitching) => (
  <>
    <Stitch done={done} from={0} to={0.3} d="M60 98 C58 86 60 80 60 72" />
    <Stitch done={done} from={0.2} to={0.55} d="M60 76 C34 62 40 28 60 22 C80 28 86 62 60 76 Z" />
    <Stitch done={done} from={0.5} to={0.8} d="M60 66 C46 56 49 38 60 34 C71 38 74 56 60 66 Z" className="thread" />
    <Stitch done={done} from={0.78} to={0.95} d="M60 57 C54 52 56 46 60 44 C64 46 66 52 60 57 Z" />
    {[-1, 1].map((side) => <Stitch key={side} done={done} from={0.3} to={0.6} d={`M60 90 Q${60 + side * 14} 86 ${60 + side * 21} 74`} width={3} />)}
  </>
)

// Embeddings: points spread by meaning, and the nearest ones joined.
const Near = ({ done }: Stitching) => (
  <>
    {[[34, 44], [46, 74], [64, 50], [76, 66], [88, 46], [70, 84]].map(([x, y], i) => <Stitch key={i} done={done} from={i * 0.08} to={i * 0.08 + 0.05} d={`M${x} ${y} h.1`} width={9} />)}
    <Stitch done={done} from={0.55} to={0.75} d="M64 50 L76 66" className="thread" />
    <Stitch done={done} from={0.75} to={0.95} d="M76 66 L88 46" className="thread" />
  </>
)

const work = { listen: Listen, write: Write, speak: Speak, carry: Carry, near: Near }

export default function Hoop({ motif, amounts, clock, beat }: { motif: Motif; amounts: Amount[]; clock: MotionValue<number>; beat: Beat }) {
  const done = useTransform(clock, (c) => through(c, beat))
  // The hoop gives a little when the thread goes in, then settles.
  const scale = useTransform(clock, [beat.from - 0.12, beat.from + 0.08, beat.from + 0.4], [0.94, 1.05, 1])
  const Inside = motif === 'weigh' ? null : work[motif]
  return (
    <motion.svg className="trace-hoop" viewBox="0 0 120 120" aria-hidden style={{ scale }}>
      <circle className="trace-hoop__shadow" cx="60" cy="64" r="54" />
      <circle className="trace-hoop__cloth" cx="60" cy="60" r="50" />
      <circle className="trace-hoop__wood" cx="60" cy="60" r="52" />
      <circle className="trace-hoop__groove" cx="60" cy="60" r="52" />
      <path className="trace-hoop__screw" d="M53 2 h14 v9 h-14 Z" />
      {Inside ? <Inside done={done} /> : <Weigh done={done} amounts={amounts} />}
    </motion.svg>
  )
}
