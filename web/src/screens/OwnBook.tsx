// A book the app does not hold. The reader tells what happened, answers one question about it, and moves on.
// Where they are is worked out from what they have said, so a closed tab loses nothing.
import { useMemo, useState } from 'react'
import { routes } from '../engine/router'
import { useReader, type OwnBook as Book } from '../engine/store'
import { play } from '../ui/sound'
import { Icon, LanguagePicker } from '../ui/parts'
import Ask from './own/Ask'
import Begin from './own/Begin'
import OwnCover from './own/OwnCover'
import OwnThread from './own/OwnThread'
import TellBox from './own/TellBox'
import Where from './own/Where'
import Woven from './own/Woven'
import { keepAndFinish, moveToChapter, say, threadId } from './own/own-books'
import './OwnBook.css'

export default function OwnBook({ id }: { id: string }) {
  const books = useReader((s) => s.ownBooks)
  // Knots on the thread name this book as "own:id", so a link made from one of them finds it too.
  const book = books.find((b) => b.id === id || threadId(b.id) === decodeURIComponent(id))
  if (id === 'new') return <Begin />
  if (!book) {
    return (
      <main className="own own-lost">
        <h1>That book is not on this device</h1>
        <p className="own-lead">Books you bring are kept only where you added them.</p>
        <p><a href={`#${routes.own()}`}>Bring a book</a> or <a href={`#${routes.shelf}`}>go to the shelf</a></p>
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

  const here = thoughts.filter((t) => t.sectionId === book.chapter)
  const told = here.some((t) => t.kind === 'note')
  const answered = here.some((t) => t.kind === 'answer') || skipped === book.chapter
  const before = book.said[book.said.length - 1]

  const tell = (text: string, by: 'voice' | 'typing') => { say(book, 'note', text, by, lang); play('knot'); scrollTo({ top: 0 }) }
  const answer = (text: string, by: 'voice' | 'typing') => { say(book, 'answer', text, by, lang); setJustTied(true); play('knot'); scrollTo({ top: 0 }) }
  const next = (chapter: string) => { moveToChapter(book.id, chapter); setJustTied(false); scrollTo({ top: 0 }) }
  const finish = (text: string, by: 'voice' | 'typing') => { keepAndFinish(book, text, by, lang); play('weave'); scrollTo({ top: 0 }) }

  const step = finished ? (
    <Woven book={book} thoughts={thoughts} />
  ) : ending ? (
    <div className="own-step">
      <h1>One line to keep from {book.title}</h1>
      <p className="own-lead">What stays with you, now that it is over?</p>
      <TellBox key="keep" lang={lang} label="Your line" placeholder="One sentence is plenty" cta="Keep it" onSubmit={finish} />
    </div>
  ) : !told ? (
    <div className="own-step">
      {before && <><p className="own-lead">Last time you said</p><blockquote className="own-last">{before.text}</blockquote></>}
      <h1>What happened in {book.chapter}?</h1>
      {!before && <p className="own-lead">I haven’t read your copy, so I’ll only ask about what you tell me.</p>}
      <TellBox key={`tell-${book.chapter}`} lang={lang} label="Tell it your way" placeholder="Who was there, and what changed?" cta="That’s what happened" onSubmit={tell} />
    </div>
  ) : !answered ? (
    <Ask book={book} lang={lang} onAnswer={answer} onSkip={() => { setSkipped(book.chapter); setJustTied(true) }} />
  ) : (
    <Where key={book.chapter} book={book} justTied={justTied} onNext={next} onEnd={() => setEnding(true)} />
  )

  return (
    <main className="own own-reading" data-woven={finished ? true : undefined}>
      <header className="own-reading__top">
        <a className="own-back" href={`#${routes.shelf}`} aria-label="Back to the shelf"><Icon name="back" /></a>
        <LanguagePicker compact />
      </header>
      <aside className="own-reading__book">
        <OwnCover title={book.title} author={book.author} />
        <div className="own-reading__about"><b>{book.title}</b><span>{finished ? 'Finished' : book.chapter}</span></div>
      </aside>
      <section className="own-reading__now">{step}</section>
      <div className="own-reading__thread"><OwnThread thoughts={thoughts} /></div>
    </main>
  )
}
