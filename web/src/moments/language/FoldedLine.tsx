// One line on a folded cloth. It opens in three folds: the words as they stand, word for word,
// and what someone who grew up with the language hears in it. Each fold hangs from the one above.
import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { api } from '../../engine/api'
import type { GlossReply } from '../../engine/api-types'
import { languageOf } from '../../engine/languages'
import type { Book, LangCode, Line, Section } from '../../engine/types'
import { Icon } from '../../ui/parts'
import { play } from '../../ui/sound'
import { useReadAloud } from '../novel/useReadAloud'
import { markWords, type KeyWord } from './markWords'
import { say } from '../../engine/words'

function Fold({ from, delay, still, tone, children, below }: { from: number; delay: number; still: boolean; tone: string; children: ReactNode; below?: ReactNode }) {
  const swing = { type: 'spring', stiffness: 46, damping: 9, delay } as const
  return (
    <motion.div className="language-hinge" initial={still ? false : { rotateX: from }} animate={{ rotateX: 0 }} transition={swing}>
      <section className={`language-fold language-fold-${tone}`}>
        {children}
        {/* the fold is in its own shadow until it lies flat */}
        <motion.span className="language-shade" initial={still ? false : { opacity: 0.75 }} animate={{ opacity: 0 }} transition={{ duration: 0.9, delay }} />
      </section>
      {below}
    </motion.div>
  )
}

// A real button is laid out as one box and breaks the line around it; a span with a button's role wraps like the words it holds.
function InLine({ pressed, onPick, children }: { pressed: boolean; onPick: () => void; children: string }) {
  return (
    <span role="button" tabIndex={0} aria-pressed={pressed} onClick={onPick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick() } }}>{children}</span>
  )
}

export function FoldedLine({ book, section, line, lang, gloss, waiting, from, still }: {
  book: Book; section: Section; line: Line; lang: LangCode; gloss: GlossReply | null; waiting: boolean; from: number; still: boolean
}) {
  const voice = useReadAloud()
  const [word, setWord] = useState<KeyWord | null>(null)
  const [saying, setSaying] = useState<'line' | 'word'>('line')
  const own = { fontFamily: `'${languageOf(book.language).font}', var(--ui)` }
  const theirs = { fontFamily: lang === 'en-IN' ? 'var(--read)' : `'${languageOf(lang).font}', var(--read)` }
  const { pieces, missing } = markWords(line.text, gloss?.words ?? [])
  const native = languageOf(book.language).english

  const choose = (w: KeyWord) => { setWord(w); setSaying('word'); play('pluck'); voice.play(w.word, book.language) }
  const lineVoice = saying === 'line' ? voice.state : 'off'
  const hearLine = () => { setSaying('line'); return lineVoice === 'playing' ? voice.stop() : voice.play(() => api.speakLine(book.id, section.id, line.id, book.language), book.language) }

  return (
    <motion.article className="language-cloth" initial={still ? false : { y: Math.max(-40, Math.min(from - 90, 520)), scale: 0.94 }} animate={{ y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 130, damping: 19 }}>
      <section className="language-fold language-fold-line">
        <p className="language-line" lang={book.language} style={own} data-long={line.text.length > 90 || undefined}>
          {pieces.map((p, i) => (p.word ? <InLine key={i} pressed={word === p.word} onPick={() => choose(p.word!)}>{p.text}</InLine> : <span key={i}>{p.text}</span>))}
        </p>
        {missing.length > 0 && <p className="language-missing" lang={book.language} style={own}>{missing.map((w) => <button type="button" key={w.word} aria-pressed={word === w} onClick={() => choose(w)}>{w.word}</button>)}</p>}
        <div className="language-word" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {word ? (
              <motion.p key={word.word} initial={{ opacity: 0, y: still ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
                <strong lang={book.language} style={own}>{word.word}</strong> <span lang={lang} style={theirs}>{word.means}</span>
              </motion.p>
            ) : gloss ? <p key="hint" className="language-hint">{say('Tap a stitched word to see it and hear it.')}</p> : null}
          </AnimatePresence>
        </div>
        <button type="button" className="language-hear" onClick={hearLine}>
          <Icon name={lineVoice === 'playing' ? 'stop' : 'play'} />
          {{ off: say('Hear it in {language}', { language: say(native) }), loading: say('One moment'), playing: say('Stop'), failed: say('The voice did not come. Try again') }[lineVoice]}
        </button>
      </section>
      {waiting && <div className="language-layers" aria-hidden><i /><i /></div>}
      {gloss && (
        <Fold from={-90} delay={0.1} still={still} tone="literal" below={
          <Fold from={90} delay={0.55} still={still} tone="meaning">
            <h2>{say('What someone who grew up with it hears')}</h2>
            <p lang={lang} style={theirs}>{gloss.meaning}</p>
            <p className="language-by">{say('Explained by Sarvam 105B. Ask someone who grew up with it, too.')}</p>
          </Fold>
        }>
          <h2>{say('Word for word')}</h2>
          <p lang={lang} style={theirs}>{gloss.literal}</p>
        </Fold>
      )}
    </motion.article>
  )
}
