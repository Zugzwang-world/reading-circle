// The host, as one section: getting ready, the line seen twice, the talk, and what stays of it. It stands on the last
// page of a finished book and on the page where it can be met with our own notes (HostPage).
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, useInView, useReducedMotion } from 'motion/react'
import { useSarvam } from '../../../engine/awake'
import { SOUND_KEPT } from '../../../engine/host'
import { addThought, removeThought, useReader } from '../../../engine/store'
import { getTogether, languageOfWords } from '../../../engine/together'
import type { LangCode } from '../../../engine/types'
import { dayInWords, say } from '../../../engine/words'
import { getBook } from '../../../books'
import { Bead } from '../../../thread'
import { Button } from '../../../ui/parts'
import { play } from '../../../ui/sound'
import { Arriving } from '../../../screens/together/Arriving'
import { knotKind } from '../talk'
import { After, type Entry } from './After'
import { faceOf, placeOf, readerDye, type Colour, type Place } from './places'
import { Seen } from './Seen'
import TalkStage, { type From } from './TalkStage'
import { Threading } from './Threading'
import { useHost } from './useHost'
import './Host.css'

type Props = {
  bookId: string
  sample?: boolean
  show?: boolean // the page above has had its moment
  // Given on the sample's own page: the first line as the app itself holds it, seen before and without any server.
  fallback?: { place: Place; dye: Colour; on: string; tongue: LangCode } // tongue: what the first question is written in
  onWritten: (why: 'asked' | 'failed') => void // the written talk is wanted
  onOver?: () => void // the spoken talk has been had
  next: { label: string; go: () => void }
}

export default function Host(props: Props) {
  return <Arriving><Section {...props} /></Arriving>
}

function Section({ bookId, sample = false, show = true, fallback, onWritten, onOver, next }: Props) {
  const host = useHost(bookId, { sample })
  const { state, ready } = host
  const lang = useReader((r) => r.lang)
  const sarvam = useSarvam()
  const still = useReducedMotion() ?? false
  const box = useRef<HTMLElement>(null)
  const near = useInView(box, { once: true, margin: '300px' })
  const [from, setFrom] = useState<From>({ cloths: [] })
  const [asked, setAsked] = useState(false) // they would rather type
  const [entries, setEntries] = useState<Entry[] | null>(null)
  const thoughts = useRef<string[]>([])

  useEffect(() => { if (show && near && sarvam && !asked && state.at === 'idle') void host.prepare() }, [show, near, sarvam, state.at])

  // ---- the lines, as the screens draw them ----
  const dye = ready ? readerDye(ready.points, host.who, getTogether().dye) : fallback?.dye ?? 'cotton'
  const places: Place[] = ready?.points.map((point, i) => placeOf(
    // Our own first two readers were written to differ, whether or not Sarvam can be asked just now.
    { ...point, differ: point.differ || (sample && !!ready.prepared && i === 0 && point.whose.length > 1) },
    { bookId, lang, friends: host.who, own: host.mine, dye },
  )) ?? []
  const answers = places.map((place) => host.answers.find((a) => a.point.sectionId === place.point.sectionId && a.point.lineId === place.point.lineId)?.words ?? '')

  // ---- when it is over ----
  // Ended before the host ever spoke, there was no talk: the line stands as it did, to be tried again or typed.
  const spoke = useRef(false)
  if (state.at === 'talking') spoke.current = true
  const unbegun = state.at === 'ended' && !spoke.current
  const over = (state.at === 'ended' && !unbegun) || (state.at === 'failed' && host.answers.length > 0)
  const failed = state.at === 'failed' && !host.answers.length ? state.why : null
  // Leaving in the middle of the talk keeps what they had already said.
  const unsaved = useRef<Entry[]>([])
  useEffect(() => () => { unsaved.current.forEach(tie) }, [])
  const written = () => places.flatMap((place, i) => (answers[i] ? [{ place, words: answers[i], lang: languageOfWords(answers[i], lang) }] : []))
  if (state.at === 'talking') unsaved.current = written()
  useLayoutEffect(() => {
    if (!over || entries) return
    const said = written()
    unsaved.current = []
    setEntries(said)
    thoughts.current = said.map((entry) => tie(entry))
    if (said.length) play('weave')
    onOver?.()
  }, [over])

  // What they said is tied into their thread like everything else they say, once.
  const tie = ({ place, words, lang }: Entry) =>
    addThought({ bookId, sectionId: place.point.sectionId, lineId: place.point.lineId, kind: knotKind(getBook(bookId)!), text: words, lang, by: 'voice' }).id
  // Words they put right are put right on their thread too.
  function fix(nth: number, words: string) {
    if (!entries) return
    const next = entries.map((e, i) => (i === nth ? { ...e, words } : e))
    setEntries(next)
    if (!words.trim()) return
    removeThought(thoughts.current[nth])
    thoughts.current[nth] = tie(next[nth])
  }

  useEffect(() => {
    if (!failed) return
    onWritten('failed')
    box.current?.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' })
  }, [failed])

  // ---- from the tap ----
  function talk() {
    const rect = (el: Element) => el.getBoundingClientRect()
    const line = box.current!.querySelector('.Seen-line')
    setFrom({ line: line ? rect(line) : undefined, cloths: [...box.current!.querySelectorAll('.Seen-person:not([data-mine]) .Letter')].map(rect) })
    setEntries(null)
    spoke.current = false
    host.begin() // from the tap itself: the microphone and the sound of a phone open nowhere else
  }
  function type() {
    setAsked(true)
    onWritten('asked')
  }

  const talking = state.at === 'opening' || state.at === 'talking'
  const theirs = theirTongues(places, lang, sample)
  const known = ready && (state.at === 'ready' || unbegun || talking)
  const small = SOUND_KEPT === 0 ? say('Sarvam keeps a recording of the talk.') : SOUND_KEPT === 1 ? say('Sarvam keeps a recording of the talk for one day.') : say('Sarvam keeps a recording of the talk for {n} days.', { n: SOUND_KEPT })
  const preparedOn = (day: string) => say('Prepared in Sarvam Cowork on {date}, from our sample notes.', { date: dayInWords(new Date(`${day}T12:00`).getTime(), { day: 'numeric', month: 'long', year: 'numeric' }) })

  let body: ReactNode = null
  if (asked) return null // the written talk stands here now
  if (entries && !talking) {
    body = <After bookId={bookId} lang={lang} dye={dye} entries={entries} theirs={entries.map((e) => theirs(e.place))} onFix={fix} next={next} />
  } else if (over) {
    body = null // the knots come in the same breath
  } else if (failed) {
    body = <p className="Host-instead" role="status">{failed === 'no-mic' ? say('The microphone did not start, so here is the talk in writing.') : failed === 'used-up' ? say('The host has talked a lot today, so here is the talk in writing.') : say('The host could not be heard just now, so here is the talk in writing.')}</p>
  } else if (known) {
    body = (
      <Seen place={places[0]} lang={lang} dye={dye}>
        <div className="Host-go">
          <p className="Host-small">{say('You will talk with an AI, out loud, for two minutes at most. Sarvam hears you and answers.')} {say('Nobody can check beforehand what it says.')} {small}</p>
          <div className="Host-buttons">
            <Button onClick={talk} disabled={talking}>{say('Talk with the host')}</Button>
            <Button tone="ghost" onClick={type}>{say('I would rather type')}</Button>
          </div>
        </div>
        <p className="Host-by">
          {ready.prepared ? preparedOn(ready.prepared)
            : ready.by === 'both' ? say('Sarvam Cowork and Sarvam 105B read the whole book and prepared three questions.')
            : ready.by === 'Sarvam 105B' ? say('Sarvam 105B read the whole book and prepared three questions.')
            : say('Sarvam Cowork read the whole book and prepared three questions.')}
        </p>
      </Seen>
    )
  } else if (fallback) {
    // The sample's own page: the line stands there whatever the servers do.
    const cannot = !sarvam || state.at === 'not-ready'
    body = (
      <Seen place={fallback.place} lang={lang} dye={fallback.dye}>
        {cannot && (
          <div className="Host-begin">
            <h3>{say('How the host would begin')}</h3>
            <p lang={fallback.tongue} style={faceOf(fallback.tongue)}>{fallback.place.point.why}</p>
            <p className="Host-begin-ask" lang={fallback.tongue} style={faceOf(fallback.tongue)}>{fallback.place.point.ask}</p>
          </div>
        )}
        <div className="Host-go">
          {cannot
            ? <p className="Host-cannot" role="status">{say('The talk itself needs Sarvam, and Sarvam can’t be reached from here.')}</p>
            : <p className="Host-getting" role="status"><Bead state="thinking" size={30} />{say('Your host is getting ready.')}</p>}
        </div>
        <p className="Host-by">{preparedOn(fallback.on)}</p>
      </Seen>
    )
  } else if (state.at === 'preparing') {
    body = <Threading bookId={bookId} held={host.held} />
  }

  return (
    <section className="Host" ref={box} data-empty={!body || undefined}>
      {body}
      <AnimatePresence>
        {talking && ready && (
          <TalkStage
            key="talk" places={places} at={state.at === 'talking' ? state.place : 0} turn={state.at === 'talking' ? state.turn : null}
            words={state.at === 'talking' ? state.words : ''} answers={answers} lang={lang} dye={dye} from={from}
            hostLoud={host.hostLoud} readerLoud={host.readerLoud} finish={() => host.finish()}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

// A note from the talk starts out in the language of someone who saw the line otherwise, not in the reader's own if that
// can be helped. From the sample circle, which takes no notes, it is a note for one person.
function theirTongues(places: Place[], lang: LangCode, sample: boolean) {
  const tongues = (place?: Place) => (place?.people ?? []).flatMap((p) => (p.mine ? [] : [p.lang]))
  const differed = places.find((p) => p.differ)
  return (place: Place) => {
    const theirs = [...tongues(place.differ ? place : differed), ...tongues(place)]
    return theirs.find((t) => t !== lang) ?? theirs[0] ?? (sample ? 'ta-IN' : undefined)
  }
}
