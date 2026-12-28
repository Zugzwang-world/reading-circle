// A window, grown over the others: the play at full size, one sentence, and a book in the app that does it.
import { useEffect, useLayoutEffect, useRef, useState, type ComponentType } from 'react'
import { lerp, settle } from '../play/time'
import { ChildrenBig, HindiBig, NovelBig, ScriptureBig, SelfHelpBig, TextbookBig, type BigProps } from './opens-big'
import { PLAYS } from './opens-plays'

const BIG: Record<string, { View: ComponentType<BigProps>; say: string; do: string; book: string; id: string }> = {
  scripture: { View: ScriptureBig, say: 'You say what a verse means to you first. Then named readers’ words open beside yours.', do: 'Tap a reader to light their thread.', book: 'The Bhagavad Gita', id: 'gita' },
  novel: { View: NovelBig, say: 'You take a side and say what happens next. Sarvam writes that page, and puppets act it.', do: 'Pull either string.', book: 'The Home-Coming', id: 'home-coming' },
  textbook: { View: TextbookBig, say: 'Miss something and the page becomes a picture of it, one you can run yourself.', do: 'Drag the sun, or use the arrow keys.', book: 'How a Leaf Makes Its Food', id: 'leaf' },
  children: { View: ChildrenBig, say: 'After each part a child draws what they saw, and the drawing comes alive.', do: 'Draw, then lift your finger.', book: 'Samira’s Awful Lunch', id: 'samira-lunch' },
  language: { View: HindiBig, say: 'Pick the line that puzzled you, and it opens into what it really means.', do: 'Tap a word.', book: 'यह भी कोई खाना है!', id: 'samira-lunch-hindi' },
  selfhelp: { View: SelfHelpBig, say: 'You pick one small thing to try. When you say how it went, the thread is tied.', do: 'Pull the thread tight.', book: 'As a Man Thinketh', id: 'as-a-man-thinketh' },
}

export function Grown({ i, since, t, from, close }: { i: number; since: number; t: number; from: DOMRect; close: () => void }) {
  const p = PLAYS[i], b = BIG[p.id]
  const root = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), keys = useRef<((key: string) => boolean) | null>(null), shut = useRef<HTMLButtonElement>(null)
  const [fly, setFly] = useState<{ x: number; y: number; w: number; h: number } | null>(null)
  useLayoutEffect(() => {
    // where it has to grow from: its own window in the coach
    const to = card.current!.getBoundingClientRect()
    setFly({ x: from.left - to.left, y: from.top - to.top, w: from.width / to.width, h: from.height / to.height })
  }, [from])
  useEffect(() => { shut.current?.focus({ preventScroll: true }) }, [])
  const done = useRef(close); done.current = close
  useEffect(() => {
    const y0 = scrollY
    const here = () => !root.current?.closest('[inert]')
    const key = (e: KeyboardEvent) => {
      if (!here() || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); done.current(); return }
      // the ride must not move on while a window is open
      const moves = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', ' ']
      if (!moves.includes(e.key)) return
      const inside = root.current!.contains(e.target as Node)
      if (keys.current?.(e.key)) { e.preventDefault(); e.stopPropagation() }
      else if (!inside) { e.preventDefault(); e.stopPropagation() }
    }
    const gone = () => { if (Math.abs(scrollY - y0) > innerHeight * 0.3) done.current() }
    addEventListener('keydown', key, true); addEventListener('scroll', gone, { passive: true })
    return () => { removeEventListener('keydown', key, true); removeEventListener('scroll', gone) }
  }, [])

  const q = settle(since / 0.6)
  const grow = fly ? { transform: `translate(${fly.x * (1 - q)}px, ${fly.y * (1 - q)}px) scale(${lerp(fly.w, 1, q)}, ${lerp(fly.h, 1, q)})` } : { opacity: 0 }
  return (
    <div className="op-grown" ref={root} role="dialog" aria-modal="true" aria-label={`${p.name}: ${p.line}`} onKeyDown={(e) => { if (e.key !== 'Tab' && e.key !== 'Enter') e.stopPropagation() }}>
      <div className="op-scrim" style={{ opacity: settle(since / 0.3) }} onClick={close} />
      <div className={`op-card op-card-${p.id}`} ref={card} style={grow}>
        <div className="op-head" style={{ opacity: settle((since - 0.25) / 0.35) }}>
          <span className="op-plate"><b>{p.name}</b></span>
          <h3>{p.line}</h3>
          <button type="button" className="op-close" ref={shut} onClick={close}>Close <span aria-hidden="true">×</span></button>
        </div>
        <div className="op-play" style={{ opacity: settle((since - 0.2) / 0.35) }}><b.View t={t} since={Math.max(0, since - 0.35)} keys={keys} /></div>
        <div className="op-side" style={{ opacity: settle((since - 0.35) / 0.35) }}>
          <p className="op-what">{b.say}</p>
          <p className="op-do">{b.do}</p>
          <p className="op-from"><span>A book that does it</span><b>{b.book}</b></p>
          <a className="btn" href={`#read/${b.id}`}>Open this book</a>
        </div>
      </div>
    </div>
  )
}
