// The backdrop: two sheets of cut leather behind the puppets and one low sheet in front.
// Each sheet slides a different distance as the lamp follows whoever is acting, which is what gives the cloth its depth.
import { AnimatePresence, motion } from 'motion/react'
import { backdropOf, type PlaceName } from './places'
import { range } from './scenery/cut'

const slide = { back: 0.05, middle: 0.1, front: -0.16 } as const
export type Sheet = keyof typeof slide

// Rain is cut as short slanting slits. It falls one step further with each sentence.
const slits = range(34).map((i) => `M${-260 + i * 33} ${-420 - ((i * 53) % 90)}l-190 1000`).join('')
export const Rain = ({ beat, still }: { beat: number; still: boolean }) => (
  <motion.div className="novel-rain" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: still ? 0 : 1 }}>
    <div className="novel-slide" style={{ transform: `translate(${-beat * 19}px, ${beat * 100}px)` }}>
      <svg viewBox="0 0 600 520" preserveAspectRatio="xMidYMax meet" aria-hidden>
        {[0, -1000, -2000].map((up) => <path key={up} transform={`translate(${-up * 0.19} ${up})`} d={slits} strokeDasharray="34 21 12 29" />)}
      </svg>
    </div>
  </motion.div>
)

export function Scenery({ at, sheet, focus, still }: { at: PlaceName; sheet: Sheet; focus: number; still: boolean }) {
  const drawing = backdropOf(at)[sheet]
  return (
    <AnimatePresence initial={false}>
      {drawing && (
        <motion.div key={at} className="novel-sheet" data-sheet={sheet} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: still ? 0 : 0.9 }}>
          <div className="novel-slide" style={{ transform: still ? undefined : `translateX(${((300 - focus) * slide[sheet]).toFixed(1)}px)` }}>
            <svg viewBox="0 0 600 520" preserveAspectRatio="xMidYMax meet" aria-hidden>{drawing}</svg>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
