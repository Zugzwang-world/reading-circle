// The shared controls: buttons, the sheet, icons and the language picker.
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { AnimatePresence, motion, useDragControls, useReducedMotion } from 'motion/react'
import { languageOf, languages } from '../engine/languages'
import { setLang, useReader } from '../engine/store'
import { Knot } from '../thread/Knot'
import { icons } from './icons'
import './parts.css'
import { say } from '../engine/words'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'main' | 'quiet' | 'ghost' }
export function Button({ tone = 'main', className = '', ...rest }: ButtonProps) {
  return <button {...rest} className={`kit-button kit-${tone} ${className}`} />
}

// Goes inside every button that plays a voice, so nobody takes it for a person. It fills in while the voice speaks.
// named: also says whose voice it is, for a player that stays on the screen.
export function AIVoice({ on = false, named = false }: { on?: boolean; named?: boolean }) {
  const tag = <span className="kit-ai-voice" data-on={on || undefined}>{say('AI voice')}</span>
  return named ? <span className="kit-ai-named">{tag} <span>{say('Bulbul, by Sarvam')}</span></span> : <> {tag}</>
}

export type IconName = keyof typeof icons
// A faint line with stitches on top: it reads as a plain icon first, and as sewing up close.
// filled: for something switched on, such as a saved bookmark.
export function Icon({ name, size = 24, filled = false }: { name: IconName; size?: number; filled?: boolean }) {
  return (
    <svg className="kit-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path className="kit-icon-line" d={icons[name]} strokeWidth="1.5" fill={filled ? 'currentColor' : 'none'} />
      <path d={icons[name]} strokeWidth="2" strokeDasharray="3.6 2.5" />
    </svg>
  )
}

const wide = matchMedia('(min-width: 760px)')
const useWide = () => useSyncExternalStore((l) => (wide.addEventListener('change', l), () => wide.removeEventListener('change', l)), () => wide.matches)

type SheetProps = { open: boolean; onClose: () => void; title: string; children: ReactNode }
export function Sheet({ open, ...rest }: SheetProps) {
  return <AnimatePresence>{open && <SheetPanel key="sheet" {...rest} />}</AnimatePresence>
}

// The browser's own modal dialog keeps the page behind still and holds the focus inside.
function SheetPanel({ onClose, title, children }: Omit<SheetProps, 'open'>) {
  const dialog = useRef<HTMLDialogElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const drag = useDragControls()
  const side = useWide()
  const still = useReducedMotion()

  useLayoutEffect(() => {
    const el = dialog.current!
    const opener = document.activeElement as HTMLElement | null
    if (!el.open) el.showModal()
    panel.current?.focus({ preventScroll: true })
    return () => {
      if (el.open) el.close()
      opener?.focus?.({ preventScroll: true })
    }
  }, [])
  useEffect(() => {
    const page = document.documentElement, before = page.style.overflow
    page.style.overflow = 'hidden'
    return () => { page.style.overflow = before }
  }, [])

  const away = still ? { opacity: 0 } : side ? { x: '102%' } : { y: '102%' }
  const here = still ? { opacity: 1 } : { x: 0, y: 0 }
  return (
    <dialog
      ref={dialog} className="kit-sheet" aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onClose={() => { if (dialog.current && !dialog.current.open) onClose() }}
    >
      <motion.div className="kit-sheet-behind" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 0.62 }} exit={{ opacity: 0 }} transition={{ duration: 0.24 }} />
      <motion.div
        ref={panel} className="kit-sheet-panel" tabIndex={-1} initial={away} animate={here}
        exit={{ ...away, transition: { duration: still ? 0.12 : 0.22, ease: [0.4, 0, 1, 1] } }}
        transition={still ? { duration: 0.12 } : { type: 'spring', stiffness: 380, damping: 36 }}
        drag={side || still ? false : 'y'} dragControls={drag} dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.04, bottom: 1 }}
        onDragEnd={(_, info) => { if (info.offset.y > 120 || info.velocity.y > 500) onClose() }}
      >
        <header className="kit-sheet-head" onPointerDown={(e) => { if (!(e.target as Element).closest('button')) drag.start(e) }}>
          <h2 className="kit-sheet-title">{title}</h2>
          <button type="button" className="kit-sheet-close" onClick={onClose} aria-label={say('Close')}><Icon name="close" /></button>
        </header>
        <div className="kit-sheet-body">{children}</div>
      </motion.div>
    </dialog>
  )
}

// Its words and sounds come when someone opens the list. Without a connection the list simply does not have it.
const ElevenVoices = lazy(() => import('./languages/ElevenVoices').catch(() => ({ default: () => null })))

function LanguageList({ onPick }: { onPick?: () => void }) {
  const lang = useReader((s) => s.lang)
  return (
    <ul className="kit-languages">
      {languages.map((l) => (
        <li key={l.code}>
          <button type="button" className="kit-language" aria-pressed={l.code === lang} onClick={() => { setLang(l.code); onPick?.() }}>
            <svg className="kit-language-knot" width="18" height="18" viewBox="-9 -9 18 18" aria-hidden="true">{l.code === lang && <Knot x={0} y={0} r={5.5} />}</svg>
            <span className="kit-language-name" lang={l.code} style={{ fontFamily: `'${l.font}', var(--ui)` }}>{l.name}</span>
            {l.name !== l.english && <span className="kit-language-english">{l.english}</span>}
          </button>
        </li>
      ))}
    </ul>
  )
}

export function LanguagePicker({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false)
  const now = languageOf(useReader((s) => s.lang))
  if (!compact) return <LanguageList />
  return (
    <>
      <button type="button" className="kit-language-button" aria-haspopup="dialog" aria-label={say('Reading language: {language}. Change it', { language: say(now.english) })} onClick={() => setOpen(true)}>
        <Icon name="language" size={22} />
        <span lang={now.code} style={{ fontFamily: `'${now.font}', var(--ui)` }}>{now.name}</span>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={say('Read and speak in')}>
        <LanguageList onPick={() => setOpen(false)} />
        <Suspense><ElevenVoices /></Suspense>
      </Sheet>
    </>
  )
}
