// The last page of a brought book, as full as a shelf book's: the cloth woven from what they said, with the line they
// kept, then the talk, the next book, and everything they said.
import { useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { excerpt } from '../../engine/notices'
import { routes } from '../../engine/router'
import { getReader, useReader, type OwnBook } from '../../engine/store'
import { languageOfWords } from '../../engine/together'
import type { Thought } from '../../engine/types'
import { say } from '../../engine/words'
import BookTalk from '../../stages/done/BookTalk'
import NextBooks from '../../stages/done/NextBooks'
import { savePicture } from '../../stages/done/picture'
import { MyCloth } from '../../thread/own'
import { Button, Icon, LanguagePicker } from '../../ui/parts'
import { OWN_KIND, threadId } from './own-books'
import OwnThread from './OwnThread'
import { ownTalk } from './ownTalk'

export default function OwnEnd({ book, thoughts }: { book: OwnBook; thoughts: Thought[] }) {
  const lang = useReader((s) => s.lang)
  const closed = useReader((s) => s.finished[threadId(book.id)])
  const still = useReducedMotion()
  const [saving, setSaving] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle')
  const [talked, setTalked] = useState(false)
  const next = useRef<HTMLDivElement>(null)
  // The cloth is finished. What they say in the talk afterwards goes on the thread, and the weave stays as it was.
  const woven = thoughts.filter((t) => t.at <= closed && t.by !== 'together')
  const kept = woven.filter((t) => t.kind === 'keep').at(-1)
  const chapters = new Set(woven.map((t) => t.sectionId)).size
  const toNext = () => next.current?.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' })

  const save = async () => {
    setSaving('saving')
    try {
      const picture = { id: threadId(book.id), kind: OWN_KIND, title: excerpt(book.title, 44), typed: true, language: languageOfWords(book.title, lang) }
      setSaving((await savePicture({ reader: getReader(), book: picture, kept })) ? 'saved' : 'idle')
    } catch { setSaving('failed') }
  }

  return (
    <main className="own-end">
      <header className="own-end__top">
        <a className="own-back" href={`#${routes.shelf}`} aria-label={say('Back to the shelf')}><Icon name="back" /></a>
        <LanguagePicker compact />
      </header>
      <figure className="own-woven" data-kind={OWN_KIND}>
        <MyCloth book={{ id: threadId(book.id), kind: OWN_KIND }} className="own-woven__cloth" />
        {kept && <figcaption><blockquote lang={kept.lang}>{kept.text}</blockquote></figcaption>}
      </figure>
      <div className="own-end__head">
        <h1 data-long={book.title.length > 40 || undefined}>{say('You finished {title}', { title: book.title })}</h1>
        {woven.length > 0 && (
          <p className="own-lead">
            {say(woven.length === 1 ? 'This cloth is made of 1 knot, in your words.' : chapters === 1 ? 'This cloth is made of {n} knots from 1 chapter, all in your words.' : 'This cloth is made of {n} knots from {chapters} chapters, all in your words.', { n: woven.length, chapters })}
          </p>
        )}
        <div className="own-actions">
          <Button tone="quiet" onClick={() => void save()} disabled={saving === 'saving'}><Icon name="share" /> {say({ idle: 'Save it as a picture', saving: 'Drawing it', saved: 'Saved', failed: 'It did not save. Try again' }[saving])}</Button>
          <a className="kit-button kit-ghost" href={`#${routes.thread}`}>{say('See my whole thread')}</a>
        </div>
      </div>
      <BookTalk key={lang} source={() => ownTalk(book, lang)} lang={lang} show onOver={() => setTalked(true)} onSkip={toNext} />
      {/* After the talk the next book is looked for again, because what they just said is a better reason. */}
      <div ref={next}>
        <NextBooks key={talked ? 'talked' : 'finished'} finished={threadId(book.id)} words={thoughts.filter((t) => t.by !== 'together').map((t) => t.text)} show>
          <a className="kit-button kit-quiet" href={`#${routes.own()}`}>{say('Bring the next one')}</a>
        </NextBooks>
      </div>
      <div className="own-end__thread"><OwnThread thoughts={thoughts} /></div>
    </main>
  )
}
