// The first row of the strip: the word they tapped, and what it means in this very line.
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useSpeech } from '../../audio/useSpeech'
import { languageOf } from '../../engine/languages'
import { useSarvam } from '../../engine/awake'
import { api } from '../../engine/api'
import type { WordReply } from '../../engine/api-types'
import { keepWord, removeWord, sameWord, useReader } from '../../engine/store'
import { showTrace } from '../../engine/trace'
import type { Book, LangCode } from '../../engine/types'
import { say, wordsLang } from '../../engine/words'
import { Bead } from '../../thread'
import { AIVoice, Button, Icon } from '../../ui/parts'
import { play } from '../../ui/sound'
import { typeset } from './typeset'

const GIVE_UP_MS = 40_000

type Props = {
  book: Book
  sectionId: string
  lineId: string
  at: number // the number of the word in the line
  word: string // as it stands in the book
  lang: LangCode // the reader's
  reading: boolean // the section is being read aloud, so this voice keeps quiet
  onPhrase: (phrase: string | null) => void // the expression the word belongs to, once it is known
  onStep: (by: number) => void // to the word before or after
  onHear: () => void
  onKept: () => void
}
type Answer = { key: string; reply?: WordReply; failed?: boolean }

const faceOf = (code: LangCode) => (code === 'en-IN' ? undefined : { fontFamily: `'${languageOf(code).font}', var(--ui)` })

export function WordAsk({ book, sectionId, lineId, at, word, lang, reading, onPhrase, onStep, onHear, onKept }: Props) {
  const key = `${lineId}/${at}/${lang}`
  const [answer, setAnswer] = useState<Answer | null>(null) // the last thing asked, kept if they look away and back
  const mine = answer?.key === key ? answer : null // it is never shown under another word
  const reply = mine?.reply
  const phrase = reply?.means ? reply.phrase : word
  const box = useRef<HTMLDivElement>(null)
  const turn = useRef(0)
  const voice = useSpeech()
  const sarvam = useSarvam()
  const kept = useReader((s) => s.words.find((w) => w.lang === lang && sameWord(w, { bookId: book.id, sectionId, lineId, phrase })))

  // What they were pressing is replaced by the answer. The keyboard's place goes with it instead of falling off the page.
  const held = useRef(false)
  const holdPlace = () => { held.current = !!box.current?.contains(document.activeElement) }
  useLayoutEffect(() => {
    if (held.current && !box.current?.contains(document.activeElement)) box.current?.querySelector<HTMLElement>('[data-focus]')?.focus({ preventScroll: true })
    held.current = false
  })

  useEffect(() => { onPhrase(reply?.means ? reply.phrase : null) }, [key, reply])
  useEffect(() => () => voice.stop(), [key])
  useEffect(() => { if (reading) voice.stop() }, [reading])

  const ask = () => {
    const now = ++turn.current
    const settle = (got: Omit<Answer, 'key'>) => {
      if (now !== turn.current) return
      turn.current++ // whichever comes first, the answer or the end of the wait, is the one that counts
      holdPlace()
      setAnswer({ key, ...got })
    }
    holdPlace()
    setAnswer({ key })
    const gaveUp = setTimeout(() => settle({ failed: true }), GIVE_UP_MS)
    api.word(book.id, sectionId, lineId, at, lang).then(
      (got) => { showTrace('Explained a word in its line', got.trace); settle({ reply: got }) },
      () => settle({ failed: true }),
    ).finally(() => clearTimeout(gaveUp))
  }

  const keys = (e: KeyboardEvent) => {
    const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!by) return
    e.preventDefault()
    holdPlace()
    onStep(by)
  }
  const keep = () => {
    if (kept) return removeWord(kept.id)
    keepWord({ bookId: book.id, sectionId, lineId, phrase, means: reply!.means, lang })
    play('knot')
    onKept()
  }

  const shown = (text: string) => (book.language === 'en-IN' ? typeset(text) : text)
  const name = <span className="read-ask-word" lang={book.language} style={faceOf(book.language)}>{shown(phrase)}</span>
  const hearing = voice.state === 'speaking'
  return (
    <div ref={box} className="read-ask" role="group" aria-label={say('What the word means')} onKeyDown={keys} lang={wordsLang()}>
      <span id="read-ask-keys" className="sr-only">{say('Left and right arrow keys choose another word.')}</span>
      <div aria-live="polite">
        {!mine ? (
          <Button type="button" className="read-ask-button" data-focus aria-describedby="read-ask-keys" onClick={ask}>
            {name}
            <span>{say('What does it mean here?')}</span>
          </Button>
        ) : (
          <div className="read-ask-said">
            <p data-focus tabIndex={-1} aria-describedby="read-ask-keys">{name}</p>
            {!reply && !mine.failed && <div className="read-ask-wait"><Bead state="thinking" size={28} /><p>{say('Looking at the word in this line')}</p></div>}
            {reply?.means && (
              <div className="read-ask-arrived">
                <p className="read-ask-means" lang={lang} style={faceOf(lang)}>{reply.means}</p>
                <div className="read-ask-row">
                  {sarvam && (
                    <Button type="button" tone="quiet" onClick={() => { if (hearing) return voice.stop(); onHear(); void voice.say(reply.means, lang) }}>
                      <span><Icon name={hearing ? 'stop' : 'sound'} size={20} />{say({ idle: 'Hear it', loading: 'Getting the voice', speaking: 'Stop', failed: 'Try the voice again' }[voice.state])}</span><AIVoice on={hearing} />
                    </Button>
                  )}
                  <Button type="button" tone={kept ? 'quiet' : 'main'} aria-pressed={!!kept} onClick={keep}>
                    <span><Icon name={kept ? 'check' : 'bookmark'} size={20} />{kept ? say('Kept') : say('Keep this word')}</span>
                  </Button>
                </div>
              </div>
            )}
            {(mine.failed || (reply && !reply.means)) && (
              <div className="read-ask-arrived">
                <p>{mine.failed ? say('It could not answer just now.') : say('Sarvam is not sure what it means here.')}</p>
                <div className="read-ask-row"><Button type="button" tone="quiet" onClick={ask}>{mine.failed ? say('Try again') : say('Ask once more')}</Button></div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
