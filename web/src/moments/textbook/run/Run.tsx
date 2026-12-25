// The second act: the threads fall away and the reader runs the picture. They drag the sun, shut the stomata, tie the stem,
// and the line of the chapter that explains what happens next is the one that appears.
// It opens with the part they mixed up switched off, so the first thing they do is put that right.
import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { languageOf } from '../../../engine/languages'
import type { Book, LangCode, Section } from '../../../engine/types'
import { say, wordsLang } from '../../../engine/words'
import { Button } from '../../../ui/parts'
import { links, madeSoFar, type Because } from './links'
import { RunningPicture, type Beat } from './RunningPicture'
import { controlFor, type Toy } from './toys'
import { useCarried, useLine } from './useTheirWords'
import './Run.css'

type Props = {
  book: Book; section: Section; lang: LangCode; toy: Toy; still: boolean
  theirs: string[] // the map's threads that clear up this reader's answer, the surest first
  note: string | null // Sarvam's sentence about their answer, already in their language
  onThreads: () => void
  onDone: () => void
}

export function Run({ book, section, lang, toy, still, theirs, note, onThreads, onDone }: Props) {
  const [first] = useState(() => controlFor(toy, theirs))
  const [on, setOn] = useState<Record<string, boolean>>(() => {
    const sends = toy.controls.filter((c) => c.kind === 'send')
    const chosen = [...sends].reverse().find((c) => c.id !== first.id)?.id
    return Object.fromEntries(toy.controls.map((c) => [c.id, c.kind === 'send' ? c.id === chosen : c.id !== first.id]))
  })
  const [touched, setTouched] = useState<string | null>(null)
  const [beat, setBeat] = useState<Beat>({ working: false, made: 0 })
  const begin = useCarried(first.first, lang)

  const because = touched ? explain(toy, on, touched, beat) : null
  const line = useLine(book, because?.line, lang)
  const turn = (id: string, to: boolean) => {
    const sends = toy.controls.filter((c) => c.kind === 'send').map((c) => c.id)
    setOn((was) => ({ ...was, ...(sends.includes(id) ? Object.fromEntries(sends.map((s) => [s, s === id])) : { [id]: to }) }))
    setTouched(id)
    setBeat({ working: true, made: 0 })
  }

  const heading = because ? say(because.says) : note ?? begin.text
  const headingLang = because ? wordsLang() : note ? lang : begin.lang
  return (
    <>
      <header className="textbook-note" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.h1 key={heading} initial={{ opacity: 0, y: still ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: still ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
            data-long={heading.length > 34 || undefined} {...inLanguage(headingLang)}>{heading}</motion.h1>
        </AnimatePresence>
      </header>

      <RunningPicture toy={toy} on={on} first={touched ? null : first.id} still={still} onTurn={turn} onBeat={setBeat} />

      <div className="textbook-side">
        <div className="textbook-line" aria-live="polite">
          {line ? (
            <motion.blockquote key={because?.line} className="textbook-quote" initial={{ opacity: 0, y: still ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: still ? 0 : 0.3 }}>
              <p {...inLanguage(line.lang)}>{line.text}</p>
              <footer>{line.section.id === section.id
                ? say('Line {n}', { n: line.n }) : say('Line {n} of “{title}”', { n: line.n, title: say(line.section.title) })}{line.translated && ` · ${say('Translated by Sarvam')}`}</footer>
            </motion.blockquote>
          ) : note ? <p className="textbook-first" {...inLanguage(begin.lang)}>{begin.text}</p>
            : <p className="textbook-help">{begin.translated && `${say('Translated by Sarvam')} · `}{say('Whatever you change, the line of the text that explains it comes up here.')}</p>}
          {!touched && note && <p className="textbook-help run-by">{begin.translated && `${say('Translated by Sarvam')} · `}{say('The sentence at the top was written by Sarvam for your answer, and checked against the text.')}</p>}
        </div>
        <div className="textbook-go">
          <Button tone={touched ? 'main' : 'quiet'} onClick={onDone}>{say('Go on')}</Button>
          <Button tone="quiet" onClick={onThreads}>{say('Back to the threads')}</Button>
        </div>
      </div>
    </>
  )
}

const inLanguage = (lang: LangCode) => (lang === 'en-IN' ? { lang: 'en' } : { lang: lang.slice(0, 2), style: { fontFamily: `'${languageOf(lang).font}', var(--display)` } })

// Which row of the table is true right now. The control they touched last is the one being explained.
function explain(toy: Toy, on: Record<string, boolean>, touched: string, beat: Beat): Because {
  const rows = links[toy.id]
  const own = rows[touched]
  const missing = toy.controls.find((c) => c.kind !== 'send' && c.id !== touched && !on[c.id])
  // If something else had stopped it already, taking this away is not what used it up.
  if (!on[touched]) return (beat.working || missing ? own.off : own.stopped) ?? own.on
  const why = !beat.working && missing && rows[missing.id].stopped
  if (why) return why
  return [...madeSoFar[toy.id]].reverse().find((m) => beat.made >= m.after)?.because ?? own.on
}
