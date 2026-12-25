// The cloth of the person using the app, from what this device remembers they said. For covers and small places.
import type { Kind } from '../../engine/types'
import { useReader } from '../../engine/store'
import { OwnCloth } from './OwnCloth'

export const MyCloth = ({ book, className }: { book: { id: string; kind: Kind }; className?: string }) => (
  <OwnCloth book={book} reader={useReader((s) => s)} className={className} />
)
