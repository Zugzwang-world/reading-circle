// The words they kept from this section, met again at its end. Each shows the phrase; a tap turns it over to its meaning.
import { useState } from 'react'
import { languageOf } from '../../engine/languages'
import { numberedLines } from '../../engine/lines'
import { useReader, type KeptWord } from '../../engine/store'
import type { Book, LangCode, Section } from '../../engine/types'
import { say, wordsLang } from '../../engine/words'
import { typeset } from './typeset'

export function KeptWords({ book, section }: { book: Book; section: Section }) {
  const all = useReader((s) => s.words)
  const lines = numberedLines(section).map((l) => l.id)
  const words = all.filter((w) => w.bookId === book.id && w.sectionId === section.id).sort((a, b) => lines.indexOf(a.lineId) - lines.indexOf(b.lineId))
  if (!words.length) return null
  return (
    <section className="read-kept" aria-labelledby="read-kept-title">
      <h2 id="read-kept-title" lang={wordsLang()}>{say('Words you kept here')}</h2>
      <ul>{words.map((w) => <li key={w.id} aria-live="polite"><Card word={w} own={book.language} /></li>)}</ul>
    </section>
  )
}

const faceOf = (code: LangCode, latin?: string) => ({ fontFamily: code === 'en-IN' ? latin : `'${languageOf(code).font}', var(--ui)` })

function Card({ word, own }: { word: KeptWord; own: LangCode }) {
  const [turns, setTurns] = useState(0)
  const over = turns % 2 === 1
  const phrase = own === 'en-IN' ? typeset(word.phrase) : word.phrase
  const code = over ? word.lang : own
  return (
    <button type="button" aria-expanded={over} onClick={() => setTurns(turns + 1)}>
      <span key={turns} className={turns ? 'read-kept-turn' : undefined} lang={code} style={faceOf(code, over ? 'var(--ui)' : 'var(--read)')}>
        {over ? <><span className="sr-only">{phrase}: </span>{word.means}</> : phrase}
      </span>
    </button>
  )
}
