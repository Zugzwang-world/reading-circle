// The steps of one section, in order. The reading room walks them, and the voice needs to know what follows the reading.
import type { Kind, Stage } from './types'

const everyStage: Stage[] = ['read', 'say', 'see', 'keep', 'done']
// A verse has no right answer, so scripture is never questioned and marked: it goes straight to its readers.
export const orderFor = (kind: Kind) => (kind === 'scripture' ? everyStage.filter((s) => s !== 'say') : everyStage)
export const afterReading = (kind: Kind) => orderFor(kind)[1]
