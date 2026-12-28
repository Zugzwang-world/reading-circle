// One line in eleven languages: a bead for each language on one thread. Tap a bead to hear it, or let the voice run along the thread.
import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { getBook } from '../../books'
import { languageOf, languages } from '../../engine/languages'
import { useReader } from '../../engine/store'
import { showTrace } from '../../engine/trace'
import type { LangCode } from '../../engine/types'
import { dayInWords, say } from '../../engine/words'
import { pause } from '../../listening/voice'
import { useConnected } from '../../offline/useConnected'
import { AIVoice, Button, Icon } from '../parts'
import { book, made, says, soundOf, steps, voiceFrom } from './oneLine'
import './ElevenVoices.css'

const tale = getBook(book)!
const BREATH = 350 // ms between two languages
let told = false // "What Sarvam did" is told of it once in a visit

export default function ElevenVoices() {
  const [at, setAt] = useState<LangCode>(useReader((s) => s.lang))
  const [playing, setPlaying] = useState<'one' | 'all' | null>(null)
  const [failed, setFailed] = useState(false)
  const player = useRef<HTMLAudioElement | null>(null)
  const turn = useRef(0) // goes up on every start and stop, so an old sound never goes on
  const still = useReducedMotion()
  const connected = useConnected()
  const whole = useRef<HTMLElement>(null)

  function stop() { turn.current++; player.current?.pause(); setPlaying(null) }
  useEffect(() => () => { turn.current++; player.current?.pause() }, [])

  function hear(lang: LangCode, how: 'one' | 'all') {
    const mine = ++turn.current
    const now = () => mine === turn.current
    const audio = (player.current ??= new Audio()) // the same player all along: a phone lets it go on, because a tap started it
    pause() // the voice that reads the book, if it is reading
    setAt(lang); setPlaying(how); setFailed(false)
    // On a phone the beads stand at the lower edge of the list. What is being said, and by whom, has to be seen while it is heard.
    requestAnimationFrame(() => whole.current?.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }))
    if (!told) { told = true; showTrace('Said one line in eleven languages', steps) }
    const next = how === 'all' ? languages[languages.findIndex((l) => l.code === lang) + 1] : undefined
    audio.onended = () => {
      if (!now()) return
      if (next) setTimeout(() => { if (now()) hear(next.code, 'all') }, BREATH)
      else setPlaying(null)
    }
    const lost = () => { if (now()) { setPlaying(null); setFailed(true) } }
    audio.onerror = lost
    audio.src = soundOf(lang)
    audio.play().catch(lost)
  }

  if (!connected) return null // the recordings are not among the files kept for a train
  const here = languageOf(at), from = voiceFrom(at)
  return (
    <section className="eleven" ref={whole} aria-label={say('One line, eleven languages')}>
      <h3>{say('One line, eleven languages')}</h3>
      <ul className="eleven-thread">
        {languages.map((l) => (
          <li key={l.code}>
            <motion.button type="button" aria-label={say('Hear it in {language}', { language: say(l.english) })} aria-pressed={l.code === at}
              animate={{ scale: playing && l.code === at && !still ? 1.16 : 1 }} transition={{ type: 'spring', stiffness: 420, damping: 14 }}
              lang={l.code} style={{ fontFamily: `'${l.font}', var(--ui)` }} onClick={() => (playing === 'one' && l.code === at ? stop() : hear(l.code, 'one'))}>
              {l.name.match(/^\P{M}\p{M}*/u)![0]}
            </motion.button>
          </li>
        ))}
      </ul>
      <motion.p key={at} className="eleven-line" lang={at} style={{ fontFamily: `'${here.font}', var(--read)` }} initial={still ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>{says[at].text}</motion.p>
      <p className="eleven-by" aria-live="polite">
        {say(here.english)}. {at === 'en-IN' ? say('Spoken by Bulbul.') : say('Carried over by Sarvam Translate, spoken by Bulbul.')}
        {from.code !== at && <> {say('This is its {neighbour} voice, reading {language}.', { language: say(here.english), neighbour: say(from.english) })}</>}
      </p>
      <Button tone="quiet" onClick={() => (playing ? stop() : hear(languages[0].code, 'all'))}>
        <Icon name={playing ? 'stop' : 'play'} size={22} /> {playing ? say('Stop') : say('Hear all eleven')}<AIVoice on={!!playing} />
      </Button>
      {failed && <p className="eleven-by" role="status">{say('The voice did not come. Try again')}</p>}
      <p className="eleven-by">{say('A line from “{book}” by {author}. Recorded on {day}, and kept with the app.', { book: say(tale.title), author: say(tale.author), day: dayInWords(Date.parse(made)) })}</p>
    </section>
  )
}
