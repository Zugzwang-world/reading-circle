// "Draw what you saw": an adult holds the phone and a child draws on cloth.
// The drawing lives only in this component's memory. It is never stored and never sent, and it is gone when the screen closes.
import { useState } from 'react'
import { useReducedMotion } from 'motion/react'
import type { StageProps } from '../engine/stage-types'
import { Button, Icon } from '../ui/parts'
import { play } from '../ui/sound'
import { DrawingCloth, SHAPE, type Tool } from './children/DrawingCloth'
import { Tools } from './children/Tools'
import { savePicture } from './children/save'
import type { Piece } from './children/stitches'
import './Children.css'
import { say } from '../engine/words'

export default function Children({ section, onDone }: StageProps) {
  const still = !!useReducedMotion()
  const [pieces, setPieces] = useState<Piece[]>([])
  const [before, setBefore] = useState<Piece[][]>([]) // every earlier state, so clearing can be undone too
  const [tool, setTool] = useState<Tool>({ dye: 'madder', width: 'middle', stamp: null })
  const [finished, setFinished] = useState(false)
  const [saving, setSaving] = useState<'no' | 'busy' | 'saved' | 'failed'>('no')

  const change = (next: Piece[]) => { setBefore((b) => [...b, pieces]); setPieces(next) }
  const add = (piece: Piece) => { if (piece.kind === 'stamp') play('knot'); change([...pieces, piece]) }
  const undo = () => { if (!before.length) return; setPieces(before[before.length - 1]); setBefore(before.slice(0, -1)) }
  const save = async () => {
    setSaving('busy')
    try { setSaving((await savePicture(pieces, SHAPE)) === 'saved' ? 'saved' : 'no') } catch { setSaving('failed') }
  }
  const ask = section.moment?.draw?.ask ?? say('Draw what you saw in the story.')

  return (
    <div className="children" data-finished={finished || undefined}>
      <header className="children-ask">
        <h1>{finished ? say('Woven, with a border of its own.') : ask}</h1>
        {!finished && <p>{say('You hold the phone. Let the child draw.')}</p>}
      </header>

      <DrawingCloth pieces={pieces} tool={tool} finished={finished} still={still} onAdd={add} label={finished ? say('The finished drawing') : say('Cloth to draw on')} />

      <div className="children-side">
        {finished ? (
          <div className="children-go">
            <Button tone="main" onClick={save} disabled={saving === 'busy'}>{saving === 'saved' ? say('Save it again') : say('Save the picture')}</Button>
            <Button tone="quiet" onClick={onDone}>{say('Go on')}</Button>
            <Button tone="ghost" onClick={() => { setFinished(false); setSaving('no') }}>{say('Draw some more')}</Button>
            <p className="children-saved" role="status">{saving === 'saved' ? say('The picture is with you now.') : saving === 'failed' ? say('It could not be saved here. A screenshot of the cloth works too.') : ''}</p>
          </div>
        ) : (
          <>
            <Tools tool={tool} onTool={setTool} />
            <div className="children-go">
              <button type="button" className="children-small" onClick={undo} disabled={!before.length}><Icon name="undo" />{say('Undo')}</button>
              <button type="button" className="children-small" onClick={() => change([])} disabled={!pieces.length}><Icon name="close" />{say('Clear')}</button>
              {pieces.length
                ? <Button tone="main" onClick={() => { play('weave'); setFinished(true) }}>{say('It is finished')}</Button>
                : <Button tone="quiet" onClick={onDone}>{say('Not today')}</Button>}
            </div>
          </>
        )}
        <p className="children-private">{say("The drawing stays on this phone. We don't keep it.")}</p>
      </div>
    </div>
  )
}
