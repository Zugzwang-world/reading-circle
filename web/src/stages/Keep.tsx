// One line on what stayed with the reader. It becomes a knot on their thread, and the companion answers with a line of the book.
import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { api } from '../engine/api'
import { languageOf } from '../engine/languages'
import { saysNothing } from '../engine/says-nothing'
import type { StageProps } from '../engine/stage-types'
import { addThought, getReader } from '../engine/store'
import { showTrace } from '../engine/trace'
import type { ReflectReply } from '../engine/api-types'
import { Bead } from '../thread'
import { Button, Icon } from '../ui/parts'
import { play } from '../ui/sound'
import { VoiceBox } from '../ui/VoiceBox'
import ProofLines from './say/ProofLines'
import { useKeyboard } from './say/useKeyboard'
import { useLines } from './say/useLines'
import WordsOnThread from './say/WordsOnThread'
import './Say.css'
import './Keep.css'
import { say } from '../engine/words'
import { Arriving } from '../screens/together/Arriving'
import { Leave } from '../screens/together/Leave'

const rise = { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } }

// The page was opened again after they kept a line and before they finished the part: that line is still theirs, and not asked for twice.
function keptHere(bookId: string, sectionId: string): string | undefined {
  const { progress, thoughts } = getReader()
  const part = progress[bookId]?.[sectionId]
  if (!part || part.doneAt) return undefined
  return thoughts.find((t) => t.kind === 'keep' && t.bookId === bookId && t.sectionId === sectionId && t.at >= part.startedAt)?.text
}

type More = { text: string; kept: boolean; reply: ReflectReply | 'coming' | 'none' }

export default function Keep({ book, section, lang, onDone }: StageProps) {
  const [before] = useState(() => keptHere(book.id, section.id))
  const [kept, setKept] = useState<string[]>(before ? [before] : []) // on their thread: the line they keep, and perhaps their reply to the answer
  const [tied, setTied] = useState(0) // how many of those are knotted
  const [reply, setReply] = useState<ReflectReply | null>(null) // to the line they kept
  const [quiet, setQuiet] = useState(!!before) // the companion could not answer, or did before the page was opened again; the knot is tied all the same
  const [more, setMore] = useState<More | null>(null) // what they said back, and the answer to that
  const [answering, setAnswering] = useState(false)
  const [leaving, setLeaving] = useState(false) // sending the kept line to someone
  const lines = useLines(book, section, lang)
  const alive = useRef(true)
  const after = useRef<HTMLDivElement>(null)
  const again = useRef<HTMLDivElement>(null)
  const asking = useRef<HTMLElement>(null)
  useKeyboard(asking)
  const still = useReducedMotion()
  const font = { fontFamily: `'${languageOf(lang).font}', var(--display)` }
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  function keep(text: string, by: 'voice' | 'typing') {
    const first = kept.length === 0
    const worthKeeping = first || !saysNothing(text)
    if (worthKeeping) {
      addThought({ bookId: book.id, sectionId: section.id, lineId: reply?.lineId ?? undefined, kind: first ? 'keep' : 'note', text, lang, by })
      setKept((k) => [...k, text])
    }
    setAnswering(false)
    scrollTo({ top: 0, behavior: 'smooth' })
    const at = { book: book.id, section: section.id, lang, thought: text }
    if (first) {
      // Asked for at once, so the answer is usually ready by the time the knot is tied.
      api.reflect(at)
        .then((r) => { showTrace('Answered what you kept', r.trace); if (alive.current) r.reply?.trim() ? setReply(r) : setQuiet(true) })
        .catch(() => { if (alive.current) setQuiet(true) })
      return
    }
    const answered = (r: More['reply']) => { if (alive.current) setMore({ text, kept: worthKeeping, reply: r }) }
    answered('coming')
    api.reflect({ ...at, kind: 'more', asked: reply?.reply })
      .then((r) => { showTrace('Answered your reply', r.trace); answered(r.reply?.trim() ? r : 'none') })
      .catch(() => answered('none'))
  }
  function onTied() {
    setTied((n) => n + 1)
    play('knot')
  }

  const settled = tied > 0 && tied === kept.length
  const last = kept[kept.length - 1]
  const answer = more ? (typeof more.reply === 'object' ? more.reply : null) : reply
  const pointed = lines.find((l) => l.id === answer?.lineId)
  const over = settled && (more ? more.reply !== 'coming' : reply !== null || quiet) // nothing more is on its way
  useEffect(() => { if (over) after.current?.querySelector<HTMLElement>('.Keep-on button')?.focus({ preventScroll: true }) }, [over, kept.length])
  // The box to reply in opens below the fold on a small phone, so the page goes to it.
  useEffect(() => { if (answering) again.current?.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }) }, [answering])

  if (!kept.length) {
    return (
      <main className="Keep" data-step="asking" ref={asking}>
        <motion.div className="Keep-ask" {...rise}>
          <Bead state="idle" size={40} />
          <h1 data-asked>{say('What will you keep from this?')}</h1>
          <p>{say('One line is enough. It is tied into your thread, on this device only.')}</p>
        </motion.div>
        <div className="Keep-box">
          <VoiceBox draft={`${book.id}/${section.id}/keep`} book={book} section={section} lang={lang} label={say('What you will keep')} placeholder={say('One line, in your own words')} cta={say('Tie it in')} busy={false} onSubmit={keep} />
          <div className="Keep-skip"><Button tone="ghost" onClick={onDone}>{say('Nothing this time')}</Button></div>
        </div>
      </main>
    )
  }

  return (
    <main className="Keep" data-step="kept">
      <WordsOnThread key={kept.length} text={last} lang={lang} onTied={onTied} />
      <div className="Keep-after" ref={after}>
        {settled && <motion.p className="Keep-line" data-long={last.length > 160 || undefined} lang={lang} style={font} {...rise}>{last}</motion.p>}

        <div role="status">
          {settled && more && !more.kept && <p className="Keep-again" lang={lang} style={font}><span className="sr-only">{say('You said: ')}</span>{more.text}</p>}
          {settled && !over && <p className="Say-checking"><Bead state="thinking" size={30} />{say('Finding the line that goes with it')}</p>}
          {over && !more && quiet && <motion.p className="Keep-said" {...rise}>{say('Your line is tied in.')}</motion.p>}
          {over && more?.reply === 'none' && <motion.p className="Keep-said" {...rise}>{say(more.kept ? 'That is tied in too.' : 'That is all right. Your first line is tied in.')}</motion.p>}
          {settled && answer && (
            <motion.div key={answer.reply} className="Keep-reply" {...rise}>
              <div className="Keep-said">
                <Bead state="speaking" size={30} />
                <p lang={lang} style={font}>{answer.reply}</p>
              </div>
              {pointed && <ProofLines lines={lines} main={pointed} />}
            </motion.div>
          )}
        </div>

        {answering && (
          <motion.div ref={again} className="Keep-answer" {...rise}>
            <VoiceBox book={book} section={section} lang={lang} label={say('Your reply')} placeholder={say('Say a little more')} cta={say('Tie it in')} busy={false} onSubmit={keep} />
          </motion.div>
        )}
        {over && book.kind !== 'children' && !answering && (
          <motion.div className="Keep-send" {...rise}>
            <Button tone="ghost" onClick={() => setLeaving(true)}><Icon name="share" />{say('Send this to someone')}</Button>
          </motion.div>
        )}
        {/* The way on waits at the lower edge, so it is in reach however long the answer runs, and it does not move. */}
        {settled && (
          <motion.div className="Say-row Keep-on" data-docked={!answering || undefined} {...rise}>
            <Button tone={answering ? 'ghost' : 'main'} onClick={onDone}>{say('Finish this part')}<Icon name="arrow" /></Button>
            {over && reply && !more && !answering && <Button tone="quiet" onClick={() => setAnswering(true)}>{say('Say a little more')}</Button>}
          </motion.div>
        )}
      </div>
      {leaving && <Arriving><Leave at={{ bookId: book.id, sectionId: section.id, lineId: pointed?.id ?? section.paragraphs.at(-1)!.lines.at(-1)!.id, text: last }} lang={lang} onClose={() => setLeaving(false)} /></Arriving>}
    </main>
  )
}
