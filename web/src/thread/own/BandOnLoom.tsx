// The loom seen close, at the end of a section: the band for this section is woven from what they just said,
// with the edge of the last band above it and bare warp below.
import { useLayoutEffect, useRef, useState } from 'react'
import type { Kind } from '../../engine/types'
import { useReader } from '../../engine/store'
import { play } from '../../ui/sound'
import { bandsLeft, OwnCloth, REST, useBands } from './OwnCloth'
import { tallOf } from './plan'
import { bandOf } from './words'
import './own.css'

type Props = { book: { id: string; kind: Kind }; sectionId: string; go: boolean; className?: string }
export function BandOnLoom({ book, sectionId, go, className = '' }: Props) {
  const reader = useReader((s) => s)
  const bands = useBands(book, reader, sectionId)
  const box = useRef<HTMLDivElement>(null)
  const [room, setRoom] = useState(0)
  useLayoutEffect(() => {
    const measure = () => setRoom(box.current?.clientHeight ?? 0)
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(box.current!)
    return () => watch.disconnect()
  }, [])
  const i = Math.max(0, bands.findIndex((b) => b.evening.id === bandOf(book.id, sectionId)))
  const left = Math.min(6, bandsLeft(book.id, bands.length)) // only the warp just below is ever seen
  // One size for all their bands, so a short answer still makes a shorter band than a long one.
  const pixels = Math.min(1.5, (room * 0.7) / 92)
  const above = tallOf(bands.slice(0, i)) * pixels
  return (
    <div className={`ownBand ${className}`} ref={box}>
      {room > 0 && (
        <div className="ownBand-loom" style={{ height: Math.max(room + above, Math.round((tallOf(bands) + left * REST) * pixels)), top: -Math.max(0, above - room * 0.16) }}>
          <OwnCloth book={book} reader={reader} nowDone={sectionId} from={i} go={go} toCome={left} unit={pixels} onBeat={() => play('knot')} />
        </div>
      )}
    </div>
  )
}
