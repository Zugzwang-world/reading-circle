// One question, made only from what the reader has said. If it cannot be made, one we wrote ahead of time is asked instead.
import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { api } from '../../engine/api'
import type { OwnReply } from '../../engine/api-types'
import { useSarvam } from '../../engine/awake'
import { languageOf } from '../../engine/languages'
import type { OwnBook } from '../../engine/store'
import { showTrace } from '../../engine/trace'
import type { LangCode } from '../../engine/types'
import { Bead } from '../../thread'
import { AIVoice, Button, Icon } from '../../ui/parts'
import { readyStep, safeQuestion } from './safe-questions'
import TellBox from './TellBox'
import { say } from '../../engine/words'

const MOST_WAIT_MS = 22_000

type Props = { book: OwnBook; lang: LangCode; onAnswer: (text: string, by: 'voice' | 'typing') => void; onSkip: () => void }

export default function Ask({ book, lang, onAnswer, onSkip }: Props) {
  const [asked, setAsked] = useState<Omit<OwnReply, 'trace'> | null>(null)
  const [voice, setVoice] = useState('') // why the question could not be read aloud, if it could not
  const [speaking, setSpeaking] = useState(false)
  const turn = useRef(0) // only the latest request may answer
  const audio = useRef<HTMLAudioElement | null>(null)
  const still = useReducedMotion()
  const sarvam = useSarvam()

  const ask = useCallback(async () => {
    const mine = ++turn.current
    setAsked(null)
    setVoice('')
    try {
      const late = new Promise<never>((_, fail) => setTimeout(() => fail(new Error('The question took too long')), MOST_WAIT_MS))
      const { trace, ...reply } = await Promise.race([api.own({ title: book.title, author: book.author, chapter: book.chapter, said: book.said.slice(-6).map((s) => s.text), lang }), late])
      if (turn.current !== mine) return
      showTrace('Asked about your own book', trace)
      setAsked(reply)
    } catch {
      // The server is out of reach. What they said is already saved, and it still gets a question.
      if (turn.current !== mine) return
      const reply = safeQuestion(lang)
      showTrace('Asked a question written ahead of time', [readyStep(reply.question)])
      setAsked({ ...reply, ready: true })
    }
  }, [book, lang])

  useEffect(() => {
    void ask()
    return () => { turn.current++; audio.current?.pause() }
  }, [ask])

  const hear = async () => {
    if (!asked) return
    setVoice('')
    setSpeaking(true)
    try {
      const spoken = await api.speakText({ text: asked.question, lang: asked.lang })
      showTrace('Read the question aloud', spoken.trace)
      const player = new Audio(spoken.url)
      audio.current = player
      player.onended = () => { setSpeaking(false); URL.revokeObjectURL(spoken.url) }
      await player.play()
    } catch {
      setSpeaking(false)
      setVoice(say('I could not read it aloud just now.'))
    }
  }

  if (!asked) {
    return (
      <div className="own-step own-thinking" role="status">
        <Bead state="thinking" size={120} />
        <p>{say('Thinking about what you said')}</p>
      </div>
    )
  }
  const font = asked.lang === 'en-IN' ? undefined : { fontFamily: `'${languageOf(asked.lang).font}', var(--display)` }
  return (
    <motion.div className="own-step" initial={still ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
      <h1 data-asked className="own-question" lang={asked.lang} style={font}>{asked.question}</h1>
      <div className="own-actions own-actions--small">
        {sarvam && <Button tone="ghost" onClick={() => void hear()} disabled={speaking}><Icon name="sound" /> {speaking ? say('Reading it aloud') : say('Hear it')}<AIVoice on={speaking} /></Button>}
        <Button tone="ghost" onClick={() => void ask()}><Icon name="undo" /> {say('Ask me something else')}</Button>
        <Button tone="ghost" onClick={onSkip}>{say('Go on without it')}</Button>
      </div>
      {voice && <p className="own-tell__note" role="status">{voice}</p>}
      <TellBox lang={lang} label={say('Your answer')} placeholder={say('There is no wrong answer here')} cta={say('Tie it to my thread')} onSubmit={onAnswer} />
      {asked.ready && <p className="own-tell__note">{say('I could not write a question from your words just now, so this is one I keep ready. What you said is safe on your thread.')}</p>}
    </motion.div>
  )
}
