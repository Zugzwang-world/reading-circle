// The sewing box: six dyes, three thread widths, four stamps.
import type { Tool } from './DrawingCloth'
import { stamps, type Dye, type StampName, type Width } from './stitches'
import { say } from '../../engine/words'

const dyes: { dye: Dye; name: string }[] = [
  { dye: 'madder', name: 'Red' }, { dye: 'turmeric', name: 'Yellow' }, { dye: 'leaf', name: 'Green' },
  { dye: 'indigo-500', name: 'Blue' }, { dye: 'lac', name: 'Pink' }, { dye: 'walnut', name: 'Brown' },
]
const threads: { width: Width; name: string; thick: number; d: string }[] = [
  { width: 'thin', name: 'Thin thread', thick: 3, d: 'M6 27l5-3M17 21l5-2M28 16l5-4' }, { width: 'middle', name: 'Middle thread', thick: 6, d: 'M7 27l7-4M24 18l8-5' }, { width: 'thick', name: 'Thick thread', thick: 11, d: 'M12 25l16-10' },
]
const blocks: { stamp: StampName; name: string }[] = [
  { stamp: 'sun', name: 'Sun stamp' }, { stamp: 'tree', name: 'Tree stamp' }, { stamp: 'paw', name: 'Tiger paw stamp' }, { stamp: 'fish', name: 'Fish stamp' },
]

export function Tools({ tool, onTool }: { tool: Tool; onTool: (tool: Tool) => void }) {
  return (
    <div className="children-tools" style={{ '--thread': `var(--${tool.dye})` } as React.CSSProperties}>
      <div className="children-tools-row children-tools-dyes" role="group" aria-label={say('Colour')}>
        {dyes.map(({ dye, name }) => (
          <button key={dye} type="button" className="children-spool" aria-label={say(name)} aria-pressed={tool.dye === dye} style={{ '--spool': `var(--${dye})` } as React.CSSProperties} onClick={() => onTool({ ...tool, dye })}>
            <svg viewBox="0 0 48 48" aria-hidden>
              <path d="M12 7h24v5H12ZM12 36h24v5H12Z" className="children-spool-wood" />
              <path d="M14 12h20v24H14Z" className="children-spool-thread" />
              <path d="M14 17l20-3M14 22l20-3M14 27l20-3M14 32l20-3M15 36l19-3" className="children-spool-wind" />
            </svg>
          </button>
        ))}
      </div>
      <div className="children-tools-row">
        <div className="children-tools-group" role="group" aria-label={say('Thread')}>
          {threads.map(({ width, name, thick, d }) => (
            <button key={width} type="button" className="children-tool" aria-label={say(name)} aria-pressed={tool.width === width && !tool.stamp} data-size={tool.width === width || undefined} onClick={() => onTool({ ...tool, width, stamp: null })}>
              <svg viewBox="0 0 40 40" aria-hidden><path d={d} className="children-tool-thread" strokeWidth={thick} /></svg>
            </button>
          ))}
        </div>
        <div className="children-tools-group" role="group" aria-label={say('Stamps')}>
          {blocks.map(({ stamp, name }) => (
            <button key={stamp} type="button" className="children-tool" aria-label={say(name)} aria-pressed={tool.stamp === stamp} onClick={() => onTool({ ...tool, stamp: tool.stamp === stamp ? null : stamp })}>
              <svg viewBox="-14 -14 128 128" aria-hidden><path d={stamps[stamp]} className="children-tool-stamp" /></svg>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
