// Bringing your own book: its name, who wrote it, and where the reader has got to.
import { useState, type FormEvent } from 'react'
import { go, routes } from '../../engine/router'
import { useReader } from '../../engine/store'
import { Button, Icon } from '../../ui/parts'
import OwnCover from './OwnCover'
import { addOwnBook, threadId, tidyChapter } from './own-books'
import { chapterInWords, say } from '../../engine/words'

export default function Begin() {
  const brought = useReader((s) => s.ownBooks)
  const finished = useReader((s) => s.finished)
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [chapter, setChapter] = useState('')
  const ready = title.trim() && chapter.trim()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (ready) go(routes.own(addOwnBook(title.trim(), author.trim(), tidyChapter(chapter))))
  }

  return (
    <main className="own own-begin">
      <a className="own-back" href={`#${routes.shelf}`}><Icon name="back" /> {say('The shelf')}</a>
      <div className="own-begin__cover"><OwnCover title={title} author={author} /></div>
      <div className="own-begin__ask">
        <h1>{say('Bring your own book')}</h1>
        <p className="own-promise">{say('I haven’t read your copy, so I’ll only ask about what you tell me.')}</p>
        <form onSubmit={submit} className="own-form">
          <label>{say('What is it called?')}
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} autoComplete="off" required />
          </label>
          <label><span>{say('Who wrote it?')} <small>{say('You can leave this out')}</small></span>
            <input value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={80} autoComplete="off" />
          </label>
          <label>{say('Which chapter have you reached?')}
            <input value={chapter} onChange={(e) => setChapter(e.target.value)} maxLength={60} placeholder={say('3, or the chapter’s name')} autoComplete="off" required />
          </label>
          <Button type="submit" disabled={!ready}>{say('Open my book')}</Button>
        </form>
        {brought.length > 0 && (
          <section className="own-brought">
            <h2>{say('Books you have brought')}</h2>
            <ul>
              {[...brought].reverse().map((b) => (
                <li key={b.id}>
                  <a href={`#${routes.own(b.id)}`}>
                    <OwnCover title={b.title} author="" />
                    <span><b>{b.title}</b>{finished[threadId(b.id)] ? say('Finished') : chapterInWords(b.chapter)}</span>
                    <Icon name="arrow" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  )
}
