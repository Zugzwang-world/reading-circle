// The companion asks one question about the section, listens, and shows the line of the book that answers it.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { api } from '../engine/api'
import { useSarvam } from '../engine/awake'
import type { QuestionReply } from '../engine/api-types'
import { languageOf } from '../engine/languages'
import type { StageProps } from '../engine/stage-types'
import { addAnswer, now, updateSection } from '../engine/store'
import { showTrace } from '../engine/trace'
import type { MarkResult } from '../engine/types'
import { Bead } from '../thread'
import { AIVoice, Button, Icon } from '../ui/parts'
import { play } from '../ui/sound'
import { VoiceBox } from '../ui/VoiceBox'
import { useSpeech } from '../audio/useSpeech'
import AnswerThread from './say/AnswerThread'
import { getQuestion } from './say/questions'
import ProofLines, { mainProof, Meaning, readingFont } from './say/ProofLines'
import Stitches from './say/Stitches'
import { useKeyboard } from './say/useKeyboard'
import { useLines } from './say/useLines'
import { nextLabel, outcomeOf, verdicts, type Outcome } from './say/verdicts'
import './Say.css'
import { say } from '../engine/words'

type Answer = { text: string; by: 'voice' | 'typing' }
type Step = 'thinking' | 'asking' | 'checking' | 'verdict'
const arriveUp = { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, transition: { duration: 0.15 } }, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } }

const glide = (el: Element, from: string, ms: number) => {
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) el.animate([{ transform: from }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.2, .9, .25, 1)' })
}

export default function Say({ book, section, lang, onDone }: StageProps) {
  const [step, setStep] = useState<Step>('thinking')
  const [question, setQuestion] = useState<QuestionReply | null>(null)
  const [lost, setLost] = useState(false) // the question could not be fetched
  const [slow, setSlow] = useState(false)
  const [answer, setAnswer] = useState<Answer | null>(null)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [reply, setReply] = useState<Outcome | null>(null) // here, but the thread is still on its way to the line
  const [arrived, setArrived] = useState(false) // the thread has reached the line
  const lines = useLines(book, section, lang)
  const speech = useSpeech()
  const sarvam = useSarvam()
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const page = useRef<HTMLDivElement>(null)
  const said = useRef<HTMLParagraphElement>(null)
  const line = useRef<HTMLElement>(null)
  const result = useRef<HTMLDivElement>(null)
  const left = useRef<DOMRect | null>(null) // where the reader's words were when they gave them
  const before = useRef(0) // how high the answer stood before the line came forward
  const foundAt = useRef(0) // how high the folded line was when the thread found it
  const alive = useRef(true)
  useKeyboard(root)
  const font = { fontFamily: `'${languageOf(lang).font}', var(--display)` }

  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  const ask = useCallback(() => {
    let here = true
    setStep('thinking'); setLost(false); setQuestion(null); setAnswer(null); setOutcome(null)
    getQuestion(book.id, section.id, lang)
      .then((q) => { if (here) { setQuestion(q); setStep('asking') } })
      .catch(() => { if (here) setLost(true) })
    return () => { here = false }
  }, [book.id, section.id, lang])
  useEffect(() => ask(), [ask])

  // After a while, say so, and open a way past.
  const waiting = (step === 'thinking' && !lost) || step === 'checking'
  useEffect(() => {
    setSlow(false)
    if (!waiting) return
    const timer = setTimeout(() => setSlow(true), 7000)
    return () => clearTimeout(timer)
  }, [waiting])

  const save = (given: Answer, mark: MarkResult) => {
    if (question) addAnswer(book.id, section.id, { question: question.question, expected: question.expected, lineIds: question.lineIds, answer: given.text, by: given.by, result: mark, at: now() })
  }

  // The answer leaves the reader's hands: from here the thread leads, and the reply only tells it where to go.
  function send(given: Answer | null) {
    speech.stop()
    play('pluck')
    left.current = stage.current?.querySelector('.VoiceBox-field')?.getBoundingClientRect() ?? null
    setAnswer(given)
    setReply(null)
    setArrived(false)
    setStep('checking')
    scrollTo({ top: 0, behavior: 'smooth' })
  }
  function showLine() {
    send(null)
    setReply('shown')
  }

  // After "partly" the new words are added to the old ones, so the whole answer is compared again.
  async function check(given: Answer) {
    if (!question) return
    send(given)
    try {
      const reply = await api.mark({ book: book.id, section: section.id, question: question.question, expected: question.expected, lineIds: question.lineIds, answer: given.text })
      showTrace('Compared your answer with the text', reply.trace)
      save(given, reply.result) // saved before the thread moves, so leaving early loses nothing
      if (alive.current) setReply(outcomeOf(reply))
    } catch {
      if (alive.current) setReply('unreachable')
    }
  }

  const proof = question ? mainProof(lines, question.lineIds, question) : undefined
  const onFound = useCallback((from: number) => {
    before.current = said.current?.offsetParent ? said.current.getBoundingClientRect().top : 0
    foundAt.current = from
    setOutcome(reply)
    setStep('verdict')
  }, [reply])
  const hasLine = !!proof
  const onArrive = useCallback(() => {
    setArrived(true)
    if (outcome) play(verdicts[outcome].sound)
    // The next step takes the focus, so a keyboard or a screen reader goes on from here.
    requestAnimationFrame(() => {
      result.current?.querySelector('button')?.focus({ preventScroll: true })
      // With the answer marked in a long line, the verdict waits at the lower edge of a phone (Say.css), and the page moves
      // only if the marked words are behind it.
      const mark = line.current?.querySelector('mark')
      if (!mark || matchMedia('(min-width: 760px)').matches) return result.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      const at = mark.getBoundingClientRect()
      if (result.current && (at.top < 0 || at.bottom > result.current.getBoundingClientRect().top)) scrollBy({ top: at.top - 40, behavior: 'smooth' })
    })
  }, [outcome])
  useEffect(() => { if (step === 'verdict' && !hasLine) onArrive() }, [step, hasLine, onArrive])
  // The way on must never depend on a drawing: if the thread has not arrived this long after the reply, go on without it.
  const repliedAt = useRef(0)
  useEffect(() => { repliedAt.current = performance.now() }, [reply])
  useEffect(() => {
    if (!reply || arrived) return
    const late = setTimeout(step === 'checking' ? () => onFound(0) : onArrive, repliedAt.current + 3500 - performance.now())
    return () => clearTimeout(late)
  }, [reply, step, arrived, onFound, onArrive])

  // The words the reader gave are the same words that now hang on the thread, so they travel there.
  useLayoutEffect(() => {
    const el = said.current, was = left.current
    if (step !== 'checking' || !el || !was) return
    const is = el.getBoundingClientRect()
    glide(el, `translate(${was.left + 18 - is.left}px, ${was.top + 16 - is.top}px) scale(.88)`, 460)
  }, [step])
  // The opened line is taller or shorter than the folded page was. The answer glides to its new place instead of jumping.
  useLayoutEffect(() => {
    const el = said.current
    if (step !== 'verdict') return
    // The line opens out of the very stitches the thread stopped at.
    const opened = line.current, sheet = page.current
    if (opened && sheet && foundAt.current) opened.style.setProperty('--rise', `${foundAt.current - sheet.offsetTop - opened.offsetTop - opened.offsetHeight / 2}px`)
    if (!el || !before.current) return
    const moved = before.current - el.getBoundingClientRect().top
    for (const part of [el.parentElement, result.current]) if (part && Math.abs(moved) > 1) glide(part, `translateY(${moved}px)`, 520)
  }, [step])

  function goOn() {
    // An answer the checker never saw is still the reader's answer, so it is kept as "unsure".
    if (outcome === 'unreachable' && answer) save(answer, 'unsure')
    speech.stop()
    onDone()
  }

  const again = () => setStep('asking')
  // On a second try the line they were just shown stays in sight.
  const hint = step === 'asking' && outcome ? proof : undefined
  const verdict = outcome ? verdicts[outcome] : null
  const speaking = speech.state === 'speaking'
  return (
    <main className="Say" data-step={step} data-outcome={step === 'verdict' ? outcome : undefined} ref={root}>
      <header className="Say-top">
        <Button tone="ghost" onClick={() => updateSection(book.id, section.id, { stage: 'read' })}><Icon name="back" />{say('Back to the page')}</Button>
      </header>

      <div className="Say-stage" ref={stage}>
        <div className="Say-talk">
          <AnimatePresence mode="popLayout" initial={false}>
            {step === 'thinking' && (
              <motion.div key="thinking" className="Say-thinking" {...arriveUp}>
                <Bead state={lost ? 'idle' : 'thinking'} size={44} />
                <div>
                  <p role="status" className="Say-now">
                    {lost ? say('I could not reach my question just now.') : slow ? say('Still going through the lines') : say('Going back over these {n} lines to ask you one good question', { n: lines.length })}
                  </p>
                  {(lost || slow) && (
                    <div className="Say-row">
                      {lost && <Button tone="main" onClick={ask}>{say('Try again')}</Button>}
                      <Button tone="quiet" onClick={onDone}>{say('Go on without it')}</Button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {step === 'asking' && question && (
              <motion.div key="asking" className="Say-asking" {...arriveUp}>
                <div className="Say-question">
                  <Bead state={speaking ? 'speaking' : 'idle'} size={34} />
                  <h1 data-asked lang={question.lang ?? lang} style={font} data-long={question.question.length > 95}>{question.question}</h1>
                </div>
                {hint && <p className="Say-hint" data-long={hint.shown.length > 110 || undefined} lang={hint.shownLang} style={readingFont(hint.shownLang)}>{hint.shown}<Meaning of={hint} /></p>}
                <div className="Say-row">
                  {sarvam && (
                    <Button tone="ghost" onClick={() => (speaking ? speech.stop() : void speech.say(question.question, question.lang ?? lang))} disabled={speech.state === 'loading'}>
                      <Icon name={speaking ? 'stop' : 'sound'} />{speaking ? say('Stop') : speech.state === 'loading' ? say('Getting the voice') : speech.state === 'failed' ? say('Try the voice again') : say('Hear it')}<AIVoice on={speaking} />
                    </Button>
                  )}
                  {!hint && <Button tone="ghost" onClick={showLine}>{say('Show me the line')}</Button>}
                </div>
                {/* The companion stops talking as soon as the reader starts to answer, so the microphone never hears it. */}
                <div className="Say-answerbox" onClickCapture={() => speech.stop()}>
                  <VoiceBox draft={`${book.id}/${section.id}/say`} book={book} section={section} lang={lang} label={say('Your answer')} placeholder={book.kind === 'children' ? say('Type what the child says') : say('Say it in your own words')} cta={say('Check it with the book')} busy={false} onSubmit={(text, by) => void check({ text: outcome === 'partly' && answer ? `${answer.text} ${text}`.slice(0, 600) : text, by })} />
                  {book.kind === 'children' && <p className="Say-nomic">{say('There is no microphone here, because a child’s voice is never recorded.')}</p>}
                </div>
              </motion.div>
            )}

            {(step === 'checking' || step === 'verdict') && question && (
              <motion.div key="answered" className="Say-answered" exit={arriveUp.exit}>
                <p className="Say-asked" lang={question.lang ?? lang} style={font}>{question.question}</p>
                {answer
                  ? <p className="Say-said" data-long={answer.text.length > 160 || undefined} ref={said} lang={lang} style={font}><span className="sr-only">{say('You said: ')}</span>{answer.text}</p>
                  : <p className="Say-said" ref={said} lang={question.lang ?? lang} style={font}>{question.expected}</p>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="Say-page" ref={page} data-open={step === 'verdict' && hasLine}>
          <Stitches section={section} sewing={step === 'thinking' && !lost} />
          {step === 'verdict' && proof && <ProofLines lines={lines} main={proof} answer={question?.expected} lineIds={question?.lineIds} lineRef={line} loose={outcome === 'not_yet' || outcome === 'unsure' || outcome === 'unreachable'} />}
        </div>

        <div className="Say-result" ref={result} role="status">
          {step === 'checking' && !reply && (
            <p className="Say-checking">{slow ? say('Still comparing') : say('Comparing your answer with the lines')}</p>
          )}
          {step === 'verdict' && arrived && verdict && outcome && (
            <motion.div className="Say-verdict" {...arriveUp}>
              <h2>{say(verdict.words)}</h2>
              <div className="Say-row">
                {outcome === 'not_yet' && verdict.tryAgain && <Button tone="main" onClick={again}>{say(verdict.tryAgain)}</Button>}
                <Button tone={outcome === 'not_yet' ? 'quiet' : 'main'} onClick={goOn}>{say(nextLabel(book.kind, outcome))}<Icon name="arrow" /></Button>
                {outcome !== 'not_yet' && verdict.tryAgain && <Button tone="quiet" onClick={again}>{say(verdict.tryAgain)}</Button>}
                {outcome === 'unreachable' && answer && <Button tone="quiet" onClick={() => void check(answer)}>{say('Check it again')}</Button>}
              </div>
            </motion.div>
          )}
        </div>

        <AnimatePresence>
          {(step === 'checking' || step === 'verdict') && (
            <AnswerThread
              key="thread" stage={stage} said={said} page={page} line={line} ties={!!answer} target={proof && proof.n - 1} outcome={reply} found={step === 'verdict'}
              startY={left.current && stage.current ? left.current.bottom - stage.current.getBoundingClientRect().top : undefined} onFound={onFound} onArrive={onArrive}
            />
          )}
        </AnimatePresence>
      </div>
    </main>
  )
}
