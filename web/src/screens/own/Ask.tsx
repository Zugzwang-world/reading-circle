// One question, made only from what the reader has said. If it cannot be made, the reader can still go on.
import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { api } from '../../engine/api'
import { languageOf } from '../../engine/languages'
import type { OwnBook } from '../../engine/store'
import { showTrace } from '../../engine/trace'
import type { LangCode } from '../../engine/types'
import { Bead } from '../../thread'
import { Button, Icon } from '../../ui/parts'
import TellBox from './TellBox'

type Props = { book: OwnBook; lang: LangCode; onAnswer: (text: string, by: 'voice' | 'typing') => void; onSkip: () => void }

export default function Ask({ book, lang, onAnswer, onSkip }: Props) {
  const [question, setQuestion] = useState('')
  const [trouble, setTrouble] = useState('')
  const [voice, setVoice] = useState('') // why the question could not be read aloud, if it could not
  const [speaking, setSpeaking] = useState(false)
  const turn = useRef(0) // only the latest request may answer
  const audio = useRef<HTMLAudioElement | null>(null)
  const still = useReducedMotion()

  const ask = useCallback(async () => {
    const mine = ++turn.current
    setQuestion('')
    setTrouble('')
    setVoice('')
    try {
      const reply = await api.own({ title: book.title, author: book.author, chapter: book.chapter, said: book.said.slice(-6).map((s) => s.text), lang })
      if (turn.current !== mine) return
      showTrace('Asked about your own book', reply.trace)
      setQuestion(reply.question)
    } catch {
      if (turn.current === mine) setTrouble('I could not think of a question just now. What you said is safe on your thread.')
    }
  }, [book, lang])

  useEffect(() => {
    void ask()
    return () => { turn.current++; audio.current?.pause() }
  }, [ask])

  const hear = async () => {
    setVoice('')
    setSpeaking(true)
    try {
      const spoken = await api.speakText({ text: question, lang })
      showTrace('Read the question aloud', spoken.trace)
      const player = new Audio(spoken.url)
      audio.current = player
      player.onended = () => { setSpeaking(false); URL.revokeObjectURL(spoken.url) }
      await player.play()
    } catch {
      setSpeaking(false)
      setVoice('I could not read it aloud just now.')
    }
  }

  if (trouble) {
    return (
      <div className="own-step" role="alert">
        <h1>{trouble}</h1>
        <div className="own-actions"><Button onClick={() => void ask()}>Try again</Button><Button tone="ghost" onClick={onSkip}>Go on without it</Button></div>
      </div>
    )
  }
  if (!question) {
    return (
      <div className="own-step own-thinking" role="status">
        <Bead state="thinking" size={120} />
        <p>Thinking about what you said</p>
      </div>
    )
  }
  const font = lang === 'en-IN' ? undefined : { fontFamily: `'${languageOf(lang).font}', var(--display)` }
  return (
    <motion.div className="own-step" initial={still ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
      <h1 className="own-question" lang={lang} style={font}>{question}</h1>
      <div className="own-actions own-actions--small">
        <Button tone="ghost" onClick={() => void hear()} disabled={speaking}><Icon name="sound" /> {speaking ? 'Reading it aloud' : 'Hear it'}</Button>
        <Button tone="ghost" onClick={() => void ask()}><Icon name="undo" /> Ask me something else</Button>
      </div>
      {voice && <p className="own-tell__note" role="status">{voice}</p>}
      <TellBox lang={lang} label="Your answer" placeholder="There is no wrong answer here" cta="Tie it to my thread" onSubmit={onAnswer} />
    </motion.div>
  )
}
