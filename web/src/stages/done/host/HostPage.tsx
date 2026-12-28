// Meeting the host without having finished a book: the sample circle, whose notes we wrote ourselves, on its own story.
// The line two of them saw differently is part of the app, so it stands here with no server at all.
import { useState } from 'react'
import { getBook } from '../../../books'
import { numberedLines } from '../../../engine/lines'
import { preparedIn, PREPARED } from '../../../engine/prepared'
import { go, routes } from '../../../engine/router'
import { useReader } from '../../../engine/store'
import { getTogether } from '../../../engine/together'
import type { LangCode } from '../../../engine/types'
import { drawnIn, say } from '../../../engine/words'
import { SAMPLE_BOOK } from '../../../screens/together/sample'
import { Button, Icon, LanguagePicker } from '../../../ui/parts'
import BookTalk from '../BookTalk'
import { shelfTalk } from '../shelfTalk'
import Host from './Host'
import { forSample } from './material'
import { placeOf, readerDye } from './places'
import '../BookTalk.css'

// The first question as Sarvam Cowork prepared it for our notes, with the line in the book's own words.
function ahead(lang: LangCode) {
  const tongue = preparedIn[lang] ? lang : 'en-IN'
  const first = preparedIn[tongue]![0]
  const book = getBook(SAMPLE_BOOK)!
  const line = numberedLines(book.sections.find((s) => s.id === first.sectionId)!).find((l) => l.id === first.lineId)!.text
  const point = { ...first, line, differ: first.whose.length > 1 }
  const { friends } = forSample(lang)
  const who = (p: typeof point) => p.whose.flatMap((w) => (typeof w === 'number' ? [friends[w]] : []))
  const dye = readerDye([point], who, getTogether().dye)
  return { place: placeOf(point, { bookId: SAMPLE_BOOK, lang, friends: who, own: () => undefined, dye }), dye, on: PREPARED.on, tongue: tongue as LangCode }
}

export default function HostPage() {
  const lang = useReader((s) => s.lang)
  const book = getBook(SAMPLE_BOOK)!
  const [written, setWritten] = useState<'asked' | 'failed' | null>(null)
  return (
    <main className="HostPage" data-kind={book.kind}>
      <header className="HostPage-head">
        <div className="HostPage-top">
          <Button tone="ghost" className="HostPage-back" onClick={() => go(routes.shelf)}><Icon name="back" />{say('Back to the books')}</Button>
          <LanguagePicker compact />
        </div>
        <h1>{say('Meet the host')}</h1>
        <p>{say('At the end of a book, a voice in your language starts where two readers felt something different.')}</p>
        <p className="HostPage-ours">{say('A sample. We wrote these notes ourselves, to show how a circle reads together.')}</p>
        <p className="HostPage-story">
          <span lang={drawnIn(book.title, book.language)}>{say('{title}, by {author}', { title: say(book.title), author: say(book.author) })}</span>
          <a href={`#${routes.book(SAMPLE_BOOK)}`}>{say('Read the story first')}</a>
        </p>
      </header>
      <Host
        key={lang} bookId={SAMPLE_BOOK} sample fallback={ahead(lang)}
        onWritten={(why) => setWritten(why)}
        next={{ label: say('Read the story'), go: () => go(routes.book(SAMPLE_BOOK)) }}
      />
      {written && <BookTalk key={`talk ${lang}`} source={() => shelfTalk(book, book.sections.at(-1)!, lang)} lang={lang} show begun={written} onOver={() => {}} onSkip={() => go(routes.book(SAMPLE_BOOK))} />}
    </main>
  )
}
