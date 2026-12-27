// Leaving a note at one line for someone. It is written on a cloth hanging from that line, folded, tied in, and sent as a link.
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { languageOf, languages } from '../../engine/languages'
import { circlesIn, SAMPLE, startCircle } from '../../engine/circle'
import { cleanWords, getTogether, languageOfWords, MOST_NAME, MOST_WORDS, linkTo, send, useTogether, whereIs, type Dye, type Note, type Sent } from '../../engine/together'
import type { LangCode } from '../../engine/types'
import { say, wordsLang } from '../../engine/words'
import { Knot, ThreadPath } from '../../thread'
import { Button, Icon } from '../../ui/parts'
import { play } from '../../ui/sound'
import { DyePick } from './DyePick'
import { ForWhom, type For } from './ForWhom'
import { Letter } from './Letter'
import { PassOn } from './PassOn'
import { SayIt } from './SayIt'
import { SendIt } from './SendIt'
import './Leave.css'

export type LeaveAt = Pick<Note, 'bookId' | 'sectionId' | 'lineId'> & { text?: string; answering?: { from: string; lang: LangCode; circle?: string }; again?: Sent } // again: a note already tied, to send its link once more
type Props = { at: LeaveAt; lang: LangCode; onClose: () => void }

// What was typed and not yet tied, so closing by accident loses nothing while the app is open.
const drafts = new Map<string, string>()

const W = 360 // the drawing's own width; the thread is stretched to the screen

export function Leave({ at, lang, onClose }: Props) {
  const still = useReducedMotion() ?? false
  const { book, line } = whereIs({ ...at } as Note)
  const place = `${at.bookId} ${at.sectionId} ${at.lineId}`
  const [text, setText] = useState(() => drafts.get(place) ?? cleanWords(at.text ?? ''))
  const [name, setName] = useState(getTogether().name)
  const [dye, setDye] = useState<Dye>(at.again?.dye ?? getTogether().dye)
  const [picked, setPicked] = useState<LangCode | null>(null) // only when the writer corrects our guess
  const [to, setTo] = useState<LangCode | ''>(at.answering?.lang ?? '')
  const [step, setStep] = useState<'write' | 'fold' | 'tied'>(at.again ? 'tied' : 'write')
  const [sent, setSent] = useState<Sent | null>(at.again ?? null)
  const kept = useTogether((k) => k.circles)
  const circles = circlesIn(getTogether(), at.bookId).filter((c) => c.id !== SAMPLE)
  // Only an answer to a circle's own note starts out as one for the circle. Anything else is for one person until the writer says otherwise.
  const [whom, setWhom] = useState<For>(circles.some((c) => c.id === at.answering?.circle) ? { to: 'circle', id: at.answering!.circle! } : { to: 'one' })
  const circle = kept.find((c) => c.id === sent?.circle)
  const written = picked ?? languageOfWords(text, lang)
  const dialog = useRef<HTMLDialogElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const after = useRef<HTMLDivElement>(null)
  const id = useId()
  const childrens = book.kind === 'children'
  const them = at.answering?.from

  useLayoutEffect(() => {
    const el = dialog.current!
    const opener = document.activeElement as HTMLElement | null
    if (!el.open) el.showModal()
    if (matchMedia('(pointer: fine)').matches) field.current?.focus({ preventScroll: true }) // on a phone the keyboard waits for a tap
    const page = document.documentElement, before = page.style.overflow
    page.style.overflow = 'hidden'
    return () => { page.style.overflow = before; if (el.open) el.close(); opener?.focus?.({ preventScroll: true }) }
  }, [])
  // The cloth grows with the words.
  useEffect(() => {
    const el = field.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight + 2}px`
  }, [text, step])

  const write = (words: string) => { setText(words); drafts.set(place, words) }
  function fold() {
    if (!cleanWords(text)) return
    drafts.delete(place)
    const shared = whom.to === 'one' ? undefined : whom.to === 'circle' ? whom.id : startCircle(whom.name, at.bookId).id
    setSent(send({ bookId: at.bookId, sectionId: at.sectionId, lineId: at.lineId, from: name, lang: written, to: shared ? null : to || null, words: text, dye }, shared))
    dialog.current?.scrollTo({ top: 0, behavior: still ? 'instant' : 'smooth' })
    if (still) return setStep('tied')
    setStep('fold')
    play('page')
    setTimeout(() => { setStep('tied'); play('knot') }, 1150)
  }
  useEffect(() => { if (step === 'tied') after.current?.focus({ preventScroll: true }) }, [step])

  const left = MOST_WORDS - [...text].length
  const face = (code: LangCode) => (code === 'en-IN' ? 'var(--read)' : `'${languageOf(code).font}', var(--ui)`)
  const title = step === 'tied' ? say('Tied in at line {n}', { n: line.n }) : them ? say('Answer {name} at this line', { name: them }) : at.answering ? say('Answer at this line') : say('Leave a note at this line')

  return (
    <dialog ref={dialog} className="Leave" aria-label={title} data-dye={dye} data-step={step} onCancel={(e) => { e.preventDefault(); onClose() }}>
      <motion.div className="Leave-room" initial={still ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
        <header className="Leave-head">
          <h2>{title}</h2>
          <button type="button" className="Leave-close" onClick={onClose} aria-label={say('Close')}><Icon name="close" /></button>
        </header>
        <blockquote className="Leave-line" lang={book.language} style={{ fontFamily: face(book.language) }}>{line.text}</blockquote>

        <div className="Leave-hang">
          <svg className="Leave-thread" viewBox={`0 0 ${W} 40`} preserveAspectRatio="none" aria-hidden="true"><ThreadPath d={`M-20 12C70 ${step === 'tied' ? 14 : 26} 250 ${step === 'tied' ? 14 : 26} ${W + 20} 10`} width={3.6} slack={step === 'write' ? 0.2 : 0} /></svg>
          <svg className="Leave-knot" width="1" height="1" aria-hidden="true"><Knot x={0} y={0} r={15} tied={step === 'tied'} color="var(--theirs)" /></svg>
          {step !== 'tied' && (
            <motion.div
              className="Leave-cloth"
              animate={step === 'fold' ? { scale: 0.05, y: -14, rotate: -5 } : { scale: 1, y: 0, rotate: 0 }}
              transition={{ duration: 0.42, delay: 0.72, ease: [0.55, 0, 0.7, 0.4] }}
            >
              <Letter dye={dye} open={step === 'write'}>
                <label className="sr-only" htmlFor={`${id}-words`}>{say('Your note')}</label>
                <textarea
                  id={`${id}-words`} ref={field} rows={3} value={text} lang={written} style={{ fontFamily: face(written) }} maxLength={MOST_WORDS * 2}
                  placeholder={say('What you would say if you were beside them')} onChange={(e) => write([...e.target.value].slice(0, MOST_WORDS).join(''))}
                />
                {left < 80 && <p className="Leave-left" role="status">{say('{n} letters left', { n: left })}</p>}
                {!childrens && <SayIt lang={lang} onHeard={(heard) => write([...`${text.trim()} ${heard}`.trim()].slice(0, MOST_WORDS).join(''))} />}
                <label className="Leave-from" htmlFor={`${id}-name`}><span>{say('From')}</span>
                  <input id={`${id}-name`} value={name} maxLength={MOST_NAME * 2} autoComplete="given-name" placeholder={say('what they call you')} onChange={(e) => setName([...e.target.value].slice(0, MOST_NAME).join(''))} />
                </label>
              </Letter>
            </motion.div>
          )}
        </div>

        {step === 'write' && (
          <div className="Leave-choices">
            <ForWhom circles={circles} value={whom} onPick={setWhom} />
            <div className="Leave-tongues">
              <label>{say('You wrote in')}
                <select value={written} onChange={(e) => setPicked(e.target.value as LangCode)}>{languages.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}</select>
              </label>
              {whom.to === 'one' && (
                <label>{say('They read in')}
                  <select value={to} onChange={(e) => setTo(e.target.value as LangCode | '')}>
                    <option value="">{say('I am not sure')}</option>
                    {languages.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
                  </select>
                </label>
              )}
            </div>
            <DyePick dye={dye} onPick={setDye} />
            {childrens && <p className="Leave-small">{say('This is a note from you, grown-up to grown-up. Please leave the child’s name and words out of it.')}</p>}
            <Button className="Leave-go" onClick={fold} disabled={!cleanWords(text)}>{say('Fold it and tie it in')}</Button>
          </div>
        )}
        {step === 'tied' && sent && (
          <motion.div ref={after} tabIndex={-1} className="Leave-tied" initial={still ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
            <p lang={wordsLang()}>{circle ? say('It opens for each of them when they reach this line, and not before.') : say('It opens when they reach this line, and not before.')}</p>
            {circle
              ? <PassOn circle={circle} book={book} done={say('Back to the book')} onDone={onClose} />
              : <SendIt
                  words={sent.from
                    ? say('{name} left you a note at one line of {title}. It opens when you reach that line.', { name: sent.from, title: say(book.title) })
                    : say('There is a note for you at one line of {title}. It opens when you reach that line.', { title: say(book.title) })}
                  fine={say('Anyone who has this link can read the note. It travels inside the link itself, so no server keeps it. Sarvam sees the words only if they are translated or read aloud.')}
                  link={linkTo(sent)} done={say('Back to the book')} onDone={onClose}
                />}
          </motion.div>
        )}
      </motion.div>
    </dialog>
  )
}
