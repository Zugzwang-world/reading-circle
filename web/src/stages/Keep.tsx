// One line on what stayed with the reader. It becomes a knot on their thread, and the companion answers with a line of the book.
import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { api } from '../engine/api'
import { languageOf } from '../engine/languages'
import type { StageProps } from '../engine/stage-types'
import { addThought } from '../engine/store'
import { showTrace } from '../engine/trace'
import type { ReflectReply } from '../engine/api-types'
import { Bead } from '../thread'
import { Button, Icon } from '../ui/parts'
import { play } from '../ui/sound'
import { VoiceBox } from '../ui/VoiceBox'
import ProofLines from './say/ProofLines'
import { useLines } from './say/useLines'
import WordsOnThread from './say/WordsOnThread'
import './Say.css'
import './Keep.css'
import { say } from '../engine/words'
import { Arriving } from '../screens/together/Arriving'
import { Leave } from '../screens/together/Leave'

const rise = { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } }

export default function Keep({ book, section, lang, onDone }: StageProps) {
  const [kept, setKept] = useState<string[]>([]) // the line they keep, and perhaps one more in reply
  const [tied, setTied] = useState(0) // how many of those are knotted
  const [reply, setReply] = useState<ReflectReply | null>(null)
  const [quiet, setQuiet] = useState(false) // the companion could not answer; the knot is tied all the same
  const [answering, setAnswering] = useState(false)
  const [leaving, setLeaving] = useState(false) // sending the kept line to someone
  const lines = useLines(book, section, lang)
  const alive = useRef(true)
  const after = useRef<HTMLDivElement>(null)
  const font = { fontFamily: `'${languageOf(lang).font}', var(--display)` }
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  function keep(text: string, by: 'voice' | 'typing') {
    const first = kept.length === 0
    addThought({ bookId: book.id, sectionId: section.id, lineId: reply?.lineId ?? undefined, kind: first ? 'keep' : 'note', text, lang, by })
    setKept((k) => [...k, text])
    setAnswering(false)
    scrollTo({ top: 0, behavior: 'smooth' })
    if (!first) return
    // Asked for at once, so the answer is usually ready by the time the knot is tied.
    api.reflect({ book: book.id, section: section.id, lang, thought: text })
      .then((r) => { showTrace('Answered what you kept', r.trace); if (alive.current) r.reply?.trim() ? setReply(r) : setQuiet(true) })
      .catch(() => { if (alive.current) setQuiet(true) })
  }
  function onTied() {
    setTied((n) => n + 1)
    play('knot')
  }

  const settled = tied > 0 && tied === kept.length
  const last = kept[kept.length - 1]
  const pointed = lines.find((l) => l.id === reply?.lineId)
  const over = settled && (reply !== null || quiet) // nothing more is on its way
  useEffect(() => { if (over) after.current?.querySelector<HTMLElement>('.Keep-on button')?.focus({ preventScroll: true }) }, [over, kept.length])

  if (!kept.length) {
    return (
      <main className="Keep" data-step="asking">
        <motion.div className="Keep-ask" {...rise}>
          <Bead state="idle" size={40} />
          <h1>{say('What will you keep from this?')}</h1>
          <p>{say('One line is enough. It is tied into your thread, on this device only.')}</p>
        </motion.div>
        <div className="Keep-box">
          <VoiceBox book={book} section={section} lang={lang} label={say('What you will keep')} placeholder={say('One line, in your own words')} cta={say('Tie it in')} busy={false} onSubmit={keep} />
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
          {settled && !reply && !quiet && <p className="Say-checking"><Bead state="thinking" size={30} />{say('Finding the line that goes with it')}</p>}
          {settled && quiet && <motion.p className="Keep-said" {...rise}>{say('Your line is tied in.')}</motion.p>}
          {settled && reply && kept.length === 1 && (
            <motion.div className="Keep-reply" {...rise}>
              <div className="Keep-said">
                <Bead state="speaking" size={30} />
                <p lang={lang} style={font}>{reply.reply}</p>
              </div>
              {pointed && <ProofLines lines={lines} main={pointed} />}
            </motion.div>
          )}
          {settled && kept.length > 1 && <motion.p className="Keep-said" {...rise}>{say('That is tied in too.')}</motion.p>}
        </div>

        {answering && (
          <motion.div {...rise}>
            <VoiceBox book={book} section={section} lang={lang} label={say('Your reply')} placeholder={say('Say a little more')} cta={say('Tie it in')} busy={false} onSubmit={keep} />
          </motion.div>
        )}
        {over && (
          <motion.div className="Say-row Keep-on" {...rise}>
            <Button tone={answering ? 'ghost' : 'main'} onClick={onDone}>{say('Finish this part')}<Icon name="arrow" /></Button>
            {reply && kept.length === 1 && !answering && <Button tone="quiet" onClick={() => setAnswering(true)}>{say('Say a little more')}</Button>}
            {book.kind !== 'children' && !answering && <Button tone="ghost" onClick={() => setLeaving(true)}><Icon name="share" />{say('Send this to someone')}</Button>}
          </motion.div>
        )}
      </div>
      {leaving && <Arriving><Leave at={{ bookId: book.id, sectionId: section.id, lineId: pointed?.id ?? section.paragraphs.at(-1)!.lines.at(-1)!.id, text: last }} lang={lang} onClose={() => setLeaving(false)} /></Arriving>}
    </main>
  )
}
