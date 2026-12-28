// The words as they were heard, coming untangled: what was left out comes loose and drops from the line, the rest
// closes up, and a word that was put right changes over a small stitch. It ends exactly where the editable words
// begin. A tap ends it at once, and with reduced motion only the end is shown.
import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { useReducedMotion } from 'motion/react'
import type { LangCode } from '../../engine/types'
import { wordChanges, wordsIn } from '../../engine/word-changes'
import './Untangling.css'

export type Stitch = { left: number; top: number; width: number }
type Props = { from: string; to: string; lang: LangCode; style: CSSProperties; onDone: (stitches: Stitch[]) => void }

const HOLD = 420, FALL = 520, CLOSE = 480 // milliseconds: the words as said, a fall, the closing up
const CLOSING = 'cubic-bezier(.65, 0, .35, 1)', ARRIVING = 'cubic-bezier(.16, 1, .3, 1)'

export function Untangling({ from, to, lang, style, onDone }: Props) {
  const still = useReducedMotion()
  const box = useRef<HTMLDivElement>(null)
  const heard = useRef<HTMLParagraphElement>(null)
  const clean = useRef<HTMLParagraphElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const finish = useRef(() => {})

  useLayoutEffect(() => {
    const room = box.current!, origin = room.getBoundingClientRect()
    // Where every word stands, first as it was heard and then as it will be written.
    const places = (p: HTMLElement) => [...p.querySelectorAll('span')].map((span) => {
      const at = span.getClientRects()[0], line = parseFloat(getComputedStyle(p).lineHeight)
      // By the line it is on, not by where its letters sit: some scripts stand taller than their line.
      const y = Math.round((at.top - origin.top) / line) * line
      return { x: at.left - origin.left, y, width: at.width, foot: y + (line + at.height) / 2 }
    })
    const a = places(heard.current!), b = places(clean.current!)
    const changes = wordChanges(from, to), h = wordsIn(from), c = wordsIn(to)
    const stitches: Stitch[] = changes.filter((x) => x.kind === 'fixed').flatMap((x) => x.clean.map((j) => ({ left: b[j].x, top: b[j].foot - 2, width: b[j].width })))
    let done = false
    finish.current = () => { if (!done) { done = true; onDone(stitches) } }
    if (still) return finish.current()

    const falls = changes.filter((x) => x.kind === 'out').length
    const each = Math.min(90, 540 / Math.max(1, falls))
    const close = HOLD + (falls ? falls * each + 180 : 0), end = close + CLOSE + 140
    const running: Animation[] = []
    const word = (text: string, at: { x: number; y: number }, kind: string) => {
      const span = layer.current!.appendChild(document.createElement('span'))
      span.textContent = text
      span.dataset.kind = kind
      span.style.left = `${at.x}px`
      span.style.top = `${at.y}px`
      return span
    }
    const move = (el: Element, frames: Keyframe[], delay: number, duration: number, easing = CLOSING) => running.push(el.animate(frames, { delay, duration, easing, fill: 'both' }))
    const shift = (dx: number, dy: number) => `translate(${dx}px, ${dy}px)`

    let fallen = 0
    for (const change of changes) {
      if (change.kind === 'out') {
        const i = change.heard[0], lean = fallen % 2 ? 13 : -11
        move(word(h[i], a[i], 'out'), [
          { transform: 'none', opacity: 1, easing: ARRIVING },
          { transform: `translateY(-3px) rotate(${lean / 4}deg)`, opacity: 1, offset: 0.24, easing: 'cubic-bezier(.5, 0, .85, .55)' }, // loose, then it drops
          { transform: `translateY(62px) rotate(${lean}deg)`, opacity: 0 },
        ], HOLD + fallen++ * each, FALL, 'linear')
      } else if (change.kind === 'same' && change.heard.length === 1 && change.clean.length === 1) {
        const i = change.heard[0], j = change.clean[0], dx = b[j].x - a[i].x, dy = b[j].y - a[i].y
        // A word that goes to another line crosses the others, so it goes faint on the way.
        const across = Math.abs(dy) > 4 ? [{ opacity: 0.22, offset: 0.5 }] : []
        if (h[i] === c[j]) move(word(h[i], a[i], 'same'), [{ transform: 'none', opacity: 1 }, ...across, { transform: shift(dx, dy), opacity: 1 }], close, CLOSE)
        else { // the same word, come back with a capital or a comma: it changes on the way
          move(word(h[i], a[i], 'same'), [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0, offset: 0.7 }, { transform: shift(dx, dy), opacity: 0 }], close, CLOSE)
          move(word(c[j], b[j], 'same'), [{ transform: shift(-dx, -dy), opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], close, CLOSE)
        }
      } else {
        const target = change.clean.length ? b[change.clean[0]] : undefined
        for (const i of change.heard) move(word(h[i], a[i], 'was'), [
          { transform: 'none', opacity: 1, filter: 'none' },
          { transform: target ? shift(target.x - a[i].x, target.y - a[i].y) : 'none', opacity: 0, filter: 'blur(3px)' },
        ], close, CLOSE)
        const source = change.heard.length ? a[change.heard[0]] : undefined
        for (const j of change.clean) move(word(c[j], b[j], change.kind), [
          { transform: source ? shift(source.x - b[j].x, source.y - b[j].y) : 'translateY(6px)', opacity: 0, filter: 'blur(3px)' },
          { opacity: 1, filter: 'none', offset: 0.75 }, // sharp before it lands: Safari draws anything blurred softly
          { transform: 'none', opacity: 1, filter: 'none' },
        ], close, CLOSE)
      }
    }
    for (const stitch of stitches) {
      const line = layer.current!.appendChild(document.createElement('i'))
      Object.assign(line.style, { left: `${stitch.left}px`, top: `${stitch.top}px`, width: `${stitch.width}px` })
      move(line, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], close + CLOSE * 0.55, 300, ARRIVING)
    }
    // The cloth takes in its slack as the words close up. This one also keeps the time for all of them.
    const tall = (p: HTMLElement) => `${p.offsetHeight + 2}px`
    const clock = room.animate(
      [{ height: tall(heard.current!) }, { height: tall(heard.current!), offset: close / end, easing: CLOSING }, { height: tall(clean.current!), offset: (close + CLOSE) / end }, { height: tall(clean.current!) }],
      { duration: end, fill: 'forwards' },
    )
    clock.onfinish = () => finish.current()
    const spans = layer.current!
    return () => { clock.onfinish = null; clock.cancel(); running.forEach((r) => r.cancel()); spans.textContent = '' }
  }, [from, to, still])

  const pieces = (text: string) => text.split(/(\s+)/).map((part, i) => (/^\s*$/.test(part) ? part : <span key={i}>{part}</span>))
  return (
    <div ref={box} className="Untangling" lang={lang} style={style} onPointerDown={() => finish.current()} aria-hidden="true">
      <p ref={heard} className="Untangling-measure">{pieces(from)}</p>
      <p ref={clean} className="Untangling-measure">{pieces(to)}</p>
      <div ref={layer} className="Untangling-layer" />
    </div>
  )
}
