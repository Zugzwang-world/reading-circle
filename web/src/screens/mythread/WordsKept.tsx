// The words and expressions they kept while reading. They are not things they said, so they stay apart from the thread.
import { getBook, getSection } from '../../books'
import { languageOf } from '../../engine/languages'
import { follow, inQuotes, lineOf, toLine } from '../../engine/notices'
import { go, routes } from '../../engine/router'
import { now, scheduleWord, useReader, type KeptWord } from '../../engine/store'
import type { LangCode } from '../../engine/types'
import { whenBack } from '../../engine/when-back'
import { say } from '../../engine/words'
import { askAgain, rests } from '../../engine/words-due'
import { placeOfWord, waitingWords } from '../../engine/words-place'
import { typeset } from '../../stages/read/typeset'
import { Button, Icon } from '../../ui/parts'
import { play } from '../../ui/sound'

const faceOf = (code: LangCode, latin?: string) => ({ fontFamily: code === 'en-IN' ? latin : `'${languageOf(code).font}', var(--ui)` })

// The stretch of the line that has the phrase in it, so a long line does not cut it off.
function around(line: string, phrase: string) {
  const at = line.indexOf(phrase)
  return at <= 40 ? inQuotes(line, 84) : `…${inQuotes(line.slice(line.lastIndexOf(' ', at - 30) + 1), 84)}`
}

export default function WordsKept({ onRemove }: { onRemove: (word: KeptWord) => void }) {
  const words = useReader((s) => s.words)
  useReader((s) => s.lang) // so the words round them change with it
  useReader((s) => s.simulatedDays) // and what is waiting changes with the clock
  if (!words.length) return null
  const waiting = waitingWords(words, now()).length
  return (
    <section className="wordsKept" aria-labelledby="wordsKept-title">
      {waiting > 0 && (
        <div className="wordsKept-waiting">
          <p>{say(waiting === 1 ? '1 word you kept is waiting.' : '{n} words you kept are waiting.', { n: waiting })}</p>
          <Button tone="quiet" onClick={() => go(routes.words)}>{say(waiting === 1 ? 'Go to the word' : 'Go to the words')}</Button>
        </div>
      )}
      <h2 id="wordsKept-title">{say('Words you kept')}</h2>
      <ul>
        {[...words].sort((a, b) => b.at - a.at).map((w) => {
          const book = getBook(w.bookId)
          const place = getSection(w.bookId, w.sectionId)
          const line = place && lineOf(place.section, w.lineId)?.text
          const own = book?.language ?? 'en-IN'
          const set = (text: string) => (own === 'en-IN' ? typeset(text) : text)
          return (
            <li key={w.id}>
              <button type="button" className="wordsKept-go" onClick={() => { play('pluck'); follow(toLine(w.bookId, w.sectionId, w.lineId)) }}>
                <span className="wordsKept-phrase" lang={own} style={faceOf(own, 'var(--read)')}>{set(w.phrase)}</span>
                <span className="wordsKept-means" lang={w.lang} style={faceOf(w.lang)}>{w.means}</span>
                <span className="longThread-line">{line && <q lang={own}>{set(around(line, w.phrase))}</q>} <b>{book && say(book.title)}</b></span>
                {placeOfWord(w) && <span className="wordsKept-when">{whenBack(w, now())}</span>}
              </button>
              <button type="button" className="longThread-off" onClick={() => onRemove(w)} aria-label={say('Delete: {text}', { text: set(w.phrase) })}><Icon name="close" size={18} /></button>
              {rests(w) && placeOfWord(w) && <Button tone="ghost" className="wordsKept-again" onClick={() => scheduleWord(w.id, askAgain(now()))}>{say('Ask me again')}</Button>}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
