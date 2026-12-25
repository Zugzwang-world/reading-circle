// "Draw what you saw": an adult holds the phone and a child draws on cloth.
// When it is finished the strokes get up and walk about. They are held in memory for the procession at the end of the book,
// never stored and never sent, and they are gone when the app closes. Saving a picture is the adult's own tap.
import { useState } from 'react'
import { useReducedMotion } from 'motion/react'
import type { StageProps } from '../engine/stage-types'
import { Button, Icon } from '../ui/parts'
import { play } from '../ui/sound'
import { Alive } from './children/Alive'
import { DrawingCloth, SHAPE, type Tool } from './children/DrawingCloth'
import { Tools } from './children/Tools'
import { drawingOf, forgetDrawing, holdDrawing } from './children/keep'
import { savePicture } from './children/save'
import type { Piece } from './children/stitches'
import './Children.css'
import { say } from '../engine/words'

export default function Children({ book, section, onDone }: StageProps) {
  const still = !!useReducedMotion()
  const [pieces, setPieces] = useState<Piece[]>(() => drawingOf(book.id, section.id))
  const [before, setBefore] = useState<Piece[][]>([]) // every earlier state, so clearing can be undone too
  const [tool, setTool] = useState<Tool>({ dye: 'madder', width: 'middle', stamp: null })
  const [finished, setFinished] = useState(false)
  const [lifted, setLifted] = useState(false) // the strokes have left the cloth
  const [up, setUp] = useState(false) // and stand on their feet
  const [saving, setSaving] = useState<'no' | 'busy' | 'saved' | 'failed'>('no')

  const change = (next: Piece[]) => { setBefore((b) => [...b, pieces]); setPieces(next) }
  const add = (piece: Piece) => { if (piece.kind === 'stamp') play('knot'); change([...pieces, piece]) }
  const undo = () => {
    if (!before.length) return
    const last = before[before.length - 1]
    if (!last.length) forgetDrawing(book.id, section.id) // undone to bare cloth, so nothing walks on at the end
    setPieces(last); setBefore(before.slice(0, -1))
  }
  const save = async () => {
    setSaving('busy')
    try { setSaving((await savePicture(pieces, SHAPE)) === 'saved' ? 'saved' : 'no') } catch { setSaving('failed') }
  }
  const finish = () => { play('weave'); holdDrawing(book.id, section.id, pieces); setFinished(true) }
  const drawMore = () => { setFinished(false); setLifted(false); setUp(false); setSaving('no') }
  const clear = () => { forgetDrawing(book.id, section.id); change([]) }
  const ask = say(section.moment?.draw?.ask ?? 'Draw what you saw in the story.')

  return (
    <main className="children" data-finished={finished || undefined}>
      <header className="children-ask" aria-live="polite">
        <h1>{up ? say('The stitches got up.') : finished ? say('Woven, with a border of its own.') : ask}</h1>
        <p>{finished ? say(still ? 'The child can press it, and it turns round.' : 'The child can poke it, pick it up, or tap the cloth to call it over.') : say('You hold the phone. Let the child draw.')}</p>
      </header>

      <DrawingCloth pieces={pieces} tool={tool} finished={finished} still={still} onAdd={add} label={finished ? say('The finished drawing') : say('Cloth to draw on')} lifted={lifted}>
        {finished && <Alive pieces={pieces} stage={[book.id, section.id]} still={still} onLift={() => setLifted(true)} onUp={() => setUp(true)} />}
      </DrawingCloth>

      <div className="children-side">
        {finished ? (
          <div className="children-go">
            <Button tone="main" onClick={save} disabled={saving === 'busy'}>{saving === 'saved' ? say('Save it again') : say('Save the picture')}</Button>
            <Button tone="quiet" onClick={onDone}>{say('Go on')}</Button>
            <Button tone="ghost" onClick={drawMore}>{say('Draw some more')}</Button>
            <p className="children-saved" role="status">{saving === 'saved' ? say('The picture is with you now.') : saving === 'failed' ? say('It could not be saved here. A screenshot of the cloth works too.') : ''}</p>
          </div>
        ) : (
          <>
            <Tools tool={tool} onTool={setTool} />
            <div className="children-go">
              <button type="button" className="children-small" onClick={undo} disabled={!before.length}><Icon name="undo" />{say('Undo')}</button>
              <button type="button" className="children-small" onClick={clear} disabled={!pieces.length}><Icon name="close" />{say('Clear')}</button>
              {pieces.length
                ? <Button tone="main" onClick={finish}>{say('It is finished')}</Button>
                : <Button tone="quiet" onClick={onDone}>{say('Not today')}</Button>}
            </div>
          </>
        )}
        <p className="children-private">{say('The drawing is never sent or stored. It is gone when you close the app, unless you save it.')}</p>
      </div>
    </main>
  )
}
