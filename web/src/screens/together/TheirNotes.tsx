// On the book's door: every note this reader has in the book, by the section it is tied in, and the way to pass a circle's notes on.
// It is also the way back to a note tied to a line the reader had already gone past.
import { useEffect, useRef, useState } from 'react'
import { circlesIn, forgetCircle, joinCircle, notesOf, rememberMe, SAMPLE, startCircle, type SharedNote } from '../../engine/circle'
import { useReader } from '../../engine/store'
import { getTogether, MOST_NAME, useTogether, type Circle, type Kept } from '../../engine/together'
import type { Book } from '../../engine/types'
import { getBook } from '../../books'
import { say } from '../../engine/words'
import { Knot } from '../../thread'
import { Button, Icon, Sheet } from '../../ui/parts'
import { DyePick } from './DyePick'
import { CircleName } from './ForWhom'
import { NoteList, standing } from './NoteList'
import { nameOf, PassOn } from './PassOn'
import { SAMPLE_BOOK, sampleRoute } from './sample'
import { visit } from './visit'
import { SayOnce } from './WaysIn'
import { MeetHost } from '../../stages/done/host/MeetHost'
import './TheirNotes.css'

const inOrder = (book: Book, notes: SharedNote[]) => {
  const nth = new Map(book.sections.map((s, i) => [s.id, i]))
  return [...notes].sort((a, b) => nth.get(a.sectionId)! - nth.get(b.sectionId)!)
}
// Notes between this reader and one other person. They are listed here, and never go into a circle's link.
const alone = (kept: Kept, bookId: string): SharedNote[] =>
  [...kept.arrived.filter((n) => !n.circle).map((n) => ({ ...n, mine: false })), ...kept.sent.filter((n) => !n.circle).map((n) => ({ ...n, mine: true }))].filter((n) => n.bookId === bookId)

export function TheirNotes({ book }: { book: Book }) {
  const [open, setOpen] = useState(false)
  const kept = useTogether((k) => k)
  const progress = useReader((s) => s.progress[book.id])
  const circles = circlesIn(kept, book.id)
  const notes = inOrder(book, [...circles.flatMap((c) => notesOf(kept, c.id, book.id)), ...alone(kept, book.id)])
  const theirs = notes.filter((n) => !n.mine)
  const ready = theirs.filter((n) => standing(n, progress) === 'ready').length
  const shut = theirs.filter((n) => standing(n, progress) === 'shut').length
  const nth = (n: SharedNote) => book.sections.findIndex((s) => s.id === n.sectionId)
  const says = !notes.length && !circles.length ? say('Leave each other notes that open only at their line.')
    : [ready === 1 ? say('One is ready to open.') : ready ? say('{n} are ready to open.', { n: ready }) : '', shut === 1 ? say('One is still folded shut.') : shut ? say('{n} are still folded shut.', { n: shut }) : '', !ready && !shut ? (theirs.length ? say('You have opened them all.') : say('Nothing from the others yet.')) : ''].filter(Boolean).join(' ')
  return (
    <>
      <button type="button" className="TheirNotes" onClick={() => setOpen(true)} data-any={notes.length || undefined}>
        {notes.length > 0 && (
          <svg className="TheirNotes-thread" width="100%" height="26" aria-hidden="true">
            <line x1="0" x2="100%" y1="13" y2="13" />
            {notes.slice(0, 40).map((n) => <svg key={`${n.id} ${n.mine}`} x={`${((nth(n) + 0.5) / book.sections.length) * 100}%`} y="13" overflow="visible"><Knot x={(notes.filter((o) => nth(o) === nth(n)).indexOf(n) - (notes.filter((o) => nth(o) === nth(n)).length - 1) / 2) * 13} y={0} r={7} tied={n.mine || standing(n, progress) === 'opened'} color={`var(--${n.dye})`} /></svg>)}
          </svg>
        )}
        <b>{notes.length ? (notes.length === 1 ? say('One note in this book') : say('{n} notes in this book', { n: notes.length })) : say('Read it with others')}</b>
        <span>{says}</span>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={say('Reading it together')}><Inside book={book} onClose={() => setOpen(false)} /></Sheet>
    </>
  )
}

type Step = { at: 'list' } | { at: 'start' } | { at: 'link'; circle: string } | { at: 'forget'; circle: string }
function Inside({ book, onClose }: { book: Book; onClose: () => void }) {
  const kept = useTogether((k) => k)
  const progress = useReader((s) => s.progress[book.id])
  const circles = circlesIn(kept, book.id)
  const [step, setStep] = useState<Step>(circles.length || alone(kept, book.id).length ? { at: 'list' } : { at: 'start' })
  const elsewhere = kept.circles.filter((c) => !c.books.includes(book.id) && c.id !== SAMPLE)
  const back = () => setStep({ at: 'list' })
  // The button that was pressed is gone by then, so the keyboard goes on from the circle's name.
  const named = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (step.at === 'link') named.current?.focus({ preventScroll: true }) }, [step.at])

  if (step.at === 'start') return <Begin book={book} others={elsewhere} onLink={(circle) => setStep({ at: 'link', circle })} onBack={circles.length || alone(kept, book.id).length ? back : undefined} onClose={onClose} />
  if (step.at === 'link') {
    const circle = kept.circles.find((c) => c.id === step.circle)
    return circle ? <><h3 ref={named} tabIndex={-1} className="Together-name">{nameOf(circle)}</h3><PassOn circle={circle} book={book} done={say('Back to the notes')} onDone={back} /></> : null
  }
  const between = inOrder(book, alone(kept, book.id))
  return (
    <div className="Together">
      {circles.map((c) => {
        const notes = inOrder(book, notesOf(kept, c.id, book.id))
        return (
          <section key={c.id}>
            <h3 className="Together-name">{nameOf(c)}</h3>
            {c.id === SAMPLE && <><p>{say('A sample. We wrote these notes ourselves, to show how a circle reads together.')}</p><MeetHost onGo={onClose} /></>}
            {notes.length ? <NoteList notes={notes} progress={progress} onVisit={(n) => visit(n, n.id)} /> : <p>{say('No notes yet. While you read, tap a line and choose “For someone”.')}</p>}
            {step.at === 'forget' && step.circle === c.id ? (
              <div className="Together-forget" role="alert">
                <p>{say('These notes leave this device, yours among them. The others keep what they have.')}</p>
                <Button tone="quiet" onClick={() => { forgetCircle(c.id, book.id); back() }}>{say('Take them away')}</Button>
                <Button tone="ghost" onClick={back}>{say('Keep them')}</Button>
              </div>
            ) : (
              <>
                {c.id !== SAMPLE && <Button onClick={() => setStep({ at: 'link', circle: c.id })}><Icon name="share" />{notes.length ? say('Pass the notes on') : say('Send the invitation')}</Button>}
                <Button tone="ghost" onClick={() => setStep({ at: 'forget', circle: c.id })}>{say('Take this circle off this device')}</Button>
              </>
            )}
          </section>
        )
      })}
      {between.length > 0 && <section><h3 className="Together-name">{say('Between two people')}</h3><NoteList notes={between} progress={progress} onVisit={(n) => visit(n, n.id)} /></section>}
      <Button tone="quiet" onClick={() => setStep({ at: 'start' })}>{say('Read it with other people')}</Button>
    </div>
  )
}

function Begin({ book, others, onLink, onBack, onClose }: { book: Book; others: Circle[]; onLink: (id: string) => void; onBack?: () => void; onClose: () => void }) {
  const [circle, setCircle] = useState('')
  const [name, setName] = useState(getTogether().name)
  const [dye, setDye] = useState(getTogether().dye)
  const sampled = useTogether((k) => k.circles.some((c) => c.id === SAMPLE))
  const go = (start: () => Circle) => { rememberMe(name, dye); onLink(start().id) }
  return (
    <div className="Together">
      <ol className="Together-how">
        <li>{say('Send one link. Whoever opens it can read this book at once, at their own pace.')}</li>
        <li>{say('Leave a note at any line, in any language. It stays folded until the others reach that line.')}</li>
        <li>{say('Pass the link on again. It gathers everyone’s notes as it goes round.')}</li>
      </ol>
      {others.map((c) => <Button key={c.id} tone="quiet" onClick={() => go(() => joinCircle(c, book.id))}>{say('Ask {circle} to read it', { circle: nameOf(c) })}</Button>)}
      <CircleName value={circle} onChange={setCircle} />
      <p className="CircleName">
        <label htmlFor="together-me">{say('What do they call you?')}</label>
        <input id="together-me" value={name} maxLength={MOST_NAME * 2} autoComplete="given-name" onChange={(e) => setName([...e.target.value].slice(0, MOST_NAME).join(''))} />
      </p>
      <DyePick dye={dye} onPick={setDye} />
      <Button onClick={() => go(() => startCircle(circle, book.id))}>{say('Make the link')}</Button>
      {onBack && <Button tone="ghost" onClick={onBack}>{say('Back to the notes')}</Button>}
      <SayOnce onGo={onClose} />
      {!sampled && <p className="Together-sample">{say('Nobody to try it with yet?')} <a href={`#${sampleRoute()}`} onClick={onClose}>{say('Open a sample circle, in {title}', { title: say(getBook(SAMPLE_BOOK)!.title) })}</a></p>}
      {!sampled && <MeetHost onGo={onClose} />}
    </div>
  )
}
