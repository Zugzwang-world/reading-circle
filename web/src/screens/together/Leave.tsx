// Leaving a note at one line for someone. It is written on a cloth hanging from that line, folded, tied in, and sent as a link.
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { useSarvam } from '../../engine/awake'
import { languageOf, languages } from '../../engine/languages'
import { hasPart } from '../../engine/parts'
import { circlesIn, SAMPLE, startCircle } from '../../engine/circle'
import { cleanName, cleanWords, getTogether, languageOfWords, MOST_NAME, MOST_WORDS, linkTo, send, useTogether, whereIs, type Dye, type Note, type Sent } from '../../engine/together'
import type { LangCode } from '../../engine/types'
import { say, wordsLang } from '../../engine/words'
import { Knot, ThreadPath } from '../../thread'
import { Button, Icon } from '../../ui/parts'
import { play } from '../../ui/sound'
import { DyePick } from './DyePick'
import { ForWhom, type For } from './ForWhom'
import { Letter } from './Letter'
import { OwnVoice } from './OwnVoice'
import { PassOn } from './PassOn'
import { SayIt } from './SayIt'
import { SendIt } from './SendIt'
import { Untangling, type Stitch } from './Untangling'
import { useOwnVoice } from './useOwnVoice'
import { useSpokenNote } from './useSpokenNote'
import { useKeptUntil, VoiceKept } from './VoiceKept'
import { WhatYouSaid } from './WhatYouSaid'
import './Leave.css'

// again: a note already tied, to send its link once more. to, circle: whom a note starts out for, before the writer says
// shown: the line as the screen under the sheet has it, when that is not in the book's own words
export type LeaveAt = Pick<Note, 'bookId' | 'sectionId' | 'lineId'> & { text?: string; answering?: { from: string; lang: LangCode; circle?: string }; again?: Sent; to?: LangCode; circle?: string; shown?: { line: string; lang: LangCode } }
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
  const [to, setTo] = useState<LangCode | ''>(at.answering?.lang ?? at.to ?? '')
  const [step, setStep] = useState<'write' | 'fold' | 'tied'>(at.again ? 'tied' : 'write')
  const [sent, setSent] = useState<Sent | null>(at.again ?? null)
  const kept = useTogether((k) => k.circles)
  const circles = circlesIn(getTogether(), at.bookId).filter((c) => c.id !== SAMPLE)
  // Only an answer to a circle's own note starts out as one for the circle. Anything else is for one person until the writer says otherwise.
  const wanted = at.answering?.circle ?? at.circle
  const [whom, setWhom] = useState<For>(circles.some((c) => c.id === wanted) ? { to: 'circle', id: wanted! } : { to: 'one' })
  const circle = kept.find((c) => c.id === sent?.circle)
  const write = (words: string) => { setText(words); drafts.set(place, words) }
  const spoken = useSpokenNote(text, write)
  const written = picked ?? spoken.lang ?? languageOfWords(text, lang)
  const [stitches, setStitches] = useState<{ under: string; at: Stitch[] } | null>(null) // under the words just untangled
  const dialog = useRef<HTMLDialogElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const after = useRef<HTMLDivElement>(null)
  const id = useId()
  const childrens = book.kind === 'children'
  const them = at.answering?.from

  // ---- the writer's own voice, if they say yes to it ----
  const voiced = hasPart('voice') && !childrens
  const sarvam = useSarvam()
  const hearer = whom.to === 'one' ? them ?? '' : whom.to === 'circle' ? circles.find((c) => c.id === whom.id)?.name ?? '' : cleanName(whom.name)
  const theirTongue = (whom.to === 'one' && to) || (['hi-IN', 'ta-IN', 'en-IN'] as const).find((code) => code !== written)!
  const voice = useOwnVoice({ book: at.bookId, section: at.sectionId, line: at.lineId, lang: written, words: cleanWords(text) }, spoken.takes, spoken.setTakes, theirTongue)
  const asks = voiced && spoken.takes.length > 0 && !!cleanWords(text) && (sarvam || voice.step.at !== 'ask')
  const [without, setWithout] = useState(false) // they said yes, and the note had to go without it
  const tying = useRef(false)
  const current = useTogether((k) => k.sent.find((n) => n.id === sent?.id)) ?? sent // taking the voice back changes the note
  const until = useKeptUntil([current ?? undefined])

  useLayoutEffect(() => {
    const el = dialog.current!
    const opener = document.activeElement as HTMLElement | null
    if (!el.open) el.showModal()
    const first = matchMedia('(pointer: fine)').matches ? field.current : null // on a phone the keyboard waits for a tap
    ;(first ?? el).focus({ preventScroll: true })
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

  async function fold() {
    if (!cleanWords(text) || tying.current) return
    tying.current = true
    drafts.delete(place)
    const shared = whom.to === 'one' ? undefined : whom.to === 'circle' ? whom.id : startCircle(whom.name, at.bookId).id
    const draft = { bookId: at.bookId, sectionId: at.sectionId, lineId: at.lineId, from: name, lang: written, to: shared ? null : to || null, words: text, dye }
    dialog.current?.scrollTo({ top: 0, behavior: still ? 'instant' : 'smooth' })
    const folded = new Promise((done) => setTimeout(done, still ? 0 : 1150))
    if (!still) { setStep('fold'); play('page') }
    // The note is tied whatever becomes of the voice, and even if the cloth is closed while this is on its way.
    const { seal, heard, failed } = voiced ? await voice.seal() : { seal: undefined, heard: undefined, failed: false }
    const note = send({ ...draft, ...(seal && { voice: seal }), ...(seal && !shared && heard && { heard }) }, shared) // a circle reads in many languages
    if (seal) voice.tied(note.id)
    spoken.forget()
    setWithout(failed)
    setSent(note)
    await folded
    setStep('tied')
    if (!still) play('knot')
  }
  useEffect(() => { if (step === 'tied') after.current?.focus({ preventScroll: true }) }, [step])

  const left = MOST_WORDS - [...text].length
  const face = (code: LangCode) => (code === 'en-IN' ? 'var(--read)' : `'${languageOf(code).font}', var(--ui)`)
  const title = step === 'tied' ? say('Tied in at line {n}', { n: line.n }) : them ? say('Answer {name} at this line', { name: them }) : at.answering ? say('Answer at this line') : say('Leave a note at this line')

  return (
    <dialog ref={dialog} className="Leave" tabIndex={-1} aria-label={title} data-dye={dye} data-step={step} onCancel={(e) => { e.preventDefault(); onClose() }}>
      <motion.div className="Leave-room" initial={still ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
        <header className="Leave-head">
          <h2>{title}</h2>
          <button type="button" className="Leave-close" onClick={onClose} aria-label={say('Close')}><Icon name="close" /></button>
        </header>
        <blockquote className="Leave-line" lang={at.shown?.lang ?? book.language} style={{ fontFamily: face(at.shown?.lang ?? book.language) }}>{at.shown?.line ?? line.text}</blockquote>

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
                <div className="Leave-field">
                  {spoken.untangle && (
                    <Untangling
                      {...spoken.untangle} lang={written} style={{ fontFamily: face(written) }}
                      onDone={(at) => { setStitches({ under: spoken.untangle!.to, at }); spoken.untangled() }}
                    />
                  )}
                  <textarea
                    id={`${id}-words`} ref={field} rows={3} value={text} lang={written} style={{ fontFamily: face(written) }} maxLength={MOST_WORDS * 2} data-under={spoken.untangle ? '' : undefined}
                    placeholder={say('What you would say if you were beside them')} onChange={(e) => write([...e.target.value].slice(0, MOST_WORDS).join(''))}
                  />
                  {!spoken.untangle && stitches?.under === text && <div className="PutRight" aria-hidden="true">{stitches.at.map((at, i) => <i key={i} style={at} />)}</div>}
                </div>
                {left < 80 && <p className="Leave-left" role="status">{say('{n} letters left', { n: left })}</p>}
                {spoken.said && <div className="Leave-said" data-waiting={spoken.untangle ? '' : undefined}><WhatYouSaid said={spoken.said} text={text} lang={written} onUse={write} /></div>}
                {!childrens && <SayIt lang={lang} book={at.bookId} onHeard={spoken.add} />}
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
            {asks && <OwnVoice voice={voice} hearer={hearer} book={book} lineId={at.lineId} sectionId={at.sectionId} reading={lang} />}
            <Button className="Leave-go" onClick={() => void fold()} disabled={!cleanWords(text) || (asks && voice.step.at === 'making')}>{say('Fold it and tie it in')}</Button>
          </div>
        )}
        {step === 'tied' && sent && (
          <motion.div ref={after} tabIndex={-1} className="Leave-tied" initial={still ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
            <p lang={wordsLang()}>{circle ? say('It opens for each of them when they reach this line, and not before.') : say('It opens when they reach this line, and not before.')}</p>
            {without && <p className="Leave-without" role="status">{say('Your voice could not be added to this note. It goes without it, and the app’s voice can read it.')}</p>}
            <VoiceKept noteId={sent.id} hearer={circle ? circle.name : them ?? ''} />
            {circle
              ? <PassOn circle={circle} book={book} done={say('Back to the book')} onDone={onClose} />
              : <SendIt
                  words={sent.from
                    ? say('{name} left you a note at one line of {title}. It opens when you reach that line.', { name: sent.from, title: say(book.title) })
                    : say('There is a note for you at one line of {title}. It opens when you reach that line.', { title: say(book.title) })}
                  fine={until
                    ? say('Anyone who has this link can read the note. The words travel inside the link itself, so no server keeps them. Sarvam keeps the copy of your voice until {date}, or until you take it back.', { date: until })
                    : say('Anyone who has this link can read the note. It travels inside the link itself, so no server keeps it. Sarvam sees the words only if they are translated or read aloud.')}
                  link={linkTo(current!)} done={say('Back to the book')} onDone={onClose}
                />}
          </motion.div>
        )}
      </motion.div>
    </dialog>
  )
}
