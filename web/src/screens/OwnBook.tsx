// A book the app does not hold. The reader tells what happened, answers one question about it, and moves on.
// Where they are is worked out from what they have said, so a closed tab loses nothing.
import { useMemo, useState } from 'react'
import { routes } from '../engine/router'
import { useReader, type OwnBook as Book } from '../engine/store'
import { chapterInWords, say as inWords } from '../engine/words'
import { play } from '../ui/sound'
import { Button, Icon, LanguagePicker } from '../ui/parts'
import Ask from './own/Ask'
import Begin from './own/Begin'
import OwnCover from './own/OwnCover'
import OwnThread from './own/OwnThread'
import TellBox from './own/TellBox'
import NotesPhoto from './own/NotesPhoto'
import OwnEnd from './own/OwnEnd'
import SoFar from './own/SoFar'
import Where from './own/Where'
import { keepAndFinish, moveToChapter, say, threadId } from './own/own-books'
import './OwnBook.css'
import './own/Notes.css'

export default function OwnBook({ id }: { id: string }) {
  const books = useReader((s) => s.ownBooks)
  // Knots on the thread name this book as "own:id", so a link made from one of them finds it too.
  const book = books.find((b) => b.id === id || threadId(b.id) === decodeURIComponent(id))
  if (id === 'new') return <Begin />
  if (!book) {
    return (
      <main className="own own-lost">
        <h1>{inWords('That book is not on this device')}</h1>
        <p className="own-lead">{inWords('Books you bring are kept only where you added them.')}</p>
        <p><a href={`#${routes.own()}`}>{inWords('Bring a book')}</a> {inWords('or')} <a href={`#${routes.shelf}`}>{inWords('go to the shelf')}</a></p>
      </main>
    )
  }
  return <Reading key={book.id} book={book} />
}

function Reading({ book }: { book: Book }) {
  const lang = useReader((s) => s.lang)
  const everything = useReader((s) => s.thoughts)
  const finished = useReader((s) => s.finished[threadId(book.id)])
  const thoughts = useMemo(() => everything.filter((t) => t.bookId === threadId(book.id)), [everything, book.id])
  const [skipped, setSkipped] = useState('') // the chapter whose question the reader passed over
  const [justTied, setJustTied] = useState(false)
  const [ending, setEnding] = useState(false)
  const [notes, setNotes] = useState(false) // photographing handwritten notes instead of telling

  const here = thoughts.filter((t) => t.sectionId === book.chapter)
  const told = here.some((t) => t.kind === 'note')
  const answered = here.some((t) => t.kind === 'answer') || skipped === book.chapter
  const before = book.said[book.said.length - 1]

  const tell = (text: string, by: 'voice' | 'typing', written = lang) => { say(book, 'note', text, by, written); play('knot'); scrollTo({ top: 0 }) }
  const answer = (text: string, by: 'voice' | 'typing') => { say(book, 'answer', text, by, lang); setJustTied(true); play('knot'); scrollTo({ top: 0 }) }
  const next = (chapter: string) => { moveToChapter(book.id, chapter); setJustTied(false); scrollTo({ top: 0 }) }
  const finish = (text: string, by: 'voice' | 'typing') => { keepAndFinish(book, text, by, lang); play('weave'); scrollTo({ top: 0 }) }

  if (finished) return <OwnEnd book={book} thoughts={thoughts} />

  const step = ending ? (
    <div className="own-step">
      <h1 data-asked className="own-named" data-long={book.title.length > 24 || undefined}>{inWords('One line to keep from {title}', { title: book.title })}</h1>
      <p className="own-lead">{inWords('What stays with you, now that it is over?')}</p>
      <TellBox key="keep" lang={lang} label={inWords('Your line')} placeholder={inWords('One sentence is plenty')} cta={inWords('Keep it')} onSubmit={finish} />
    </div>
  ) : !told && notes ? (
    <NotesPhoto lang={lang} onTold={(text, written) => { tell(text, 'typing', written); setNotes(false) }} onBack={() => setNotes(false)} />
  ) : !told ? (
    <div className="own-step">
      <SoFar book={book} thoughts={thoughts} />
      <h1 data-asked data-long={book.chapter.length > 24 || undefined}>{inWords('What happened in {chapter}?', { chapter: book.chapter })}</h1>
      {!before && <p className="own-lead">{inWords('I haven’t read your copy, so I’ll only ask about what you tell me.')}</p>}
      <TellBox key={`tell-${book.chapter}`} lang={lang} label={inWords('Tell it your way')} placeholder={inWords('Who was there, and what changed?')} cta={inWords('That’s what happened')} onSubmit={(text, by) => tell(text, by)} />
      <p className="own-write">{inWords('Wrote it down already?')} <Button tone="ghost" onClick={() => { setNotes(true); scrollTo({ top: 0 }) }}>{inWords('Photograph my notes')}</Button></p>
    </div>
  ) : !answered ? (
    <Ask book={book} lang={lang} onAnswer={answer} onSkip={() => { setSkipped(book.chapter); setJustTied(true) }} />
  ) : (
    <Where key={book.chapter} book={book} thoughts={thoughts} justTied={justTied} onNext={next} onEnd={() => setEnding(true)} />
  )

  return (
    <main className="own own-reading">
      <header className="own-reading__top">
        <a className="own-back" href={`#${routes.shelf}`} aria-label={inWords('Back to the shelf')}><Icon name="back" /></a>
        <LanguagePicker compact />
      </header>
      <aside className="own-reading__book">
        <OwnCover title={book.title} author={book.author} />
        <div className="own-reading__about"><b>{book.title}</b><span>{chapterInWords(book.chapter)}</span></div>
      </aside>
      <section className="own-reading__now">{step}</section>
      <div className="own-reading__thread"><OwnThread thoughts={thoughts} /></div>
    </main>
  )
}
