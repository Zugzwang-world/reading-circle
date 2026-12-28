// One line on a folded cloth. It opens in three folds: the words as they stand, every word with its small meaning,
// and what someone who grew up with the language hears in it, if there is something to hear. Each fold hangs from the one above.
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { api } from '../../engine/api'
import { useSarvam } from '../../engine/awake'
import { languageOf } from '../../engine/languages'
import type { Book, LangCode, Line, Section } from '../../engine/types'
import { AIVoice, Icon } from '../../ui/parts'
import { play } from '../../ui/sound'
import { useReadAloud } from '../novel/useReadAloud'
import type { Opened } from './opened'
import { harderWords, saysTheSame } from './harderWords'
import { splitWords } from './splitWords'
import { WordByWord } from './WordByWord'
import { WordThread } from './WordThread'
import { dayInWords, say } from '../../engine/words'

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

type Link = { x: number; y: number; d: string; key: number } // the thread from a word in the line to its meaning

export function FoldedLine({ book, section, line, lang, gloss, waiting, from, still }: {
  book: Book; section: Section; line: Line; lang: LangCode; gloss: Opened | null; waiting: boolean; from: number; still: boolean
}) {
  const voice = useReadAloud()
  const sarvam = useSarvam()
  const cloth = useRef<HTMLElement>(null)
  const [picked, setPicked] = useState<number | null>(null)
  const [link, setLink] = useState<Link | null>(null)
  const [saying, setSaying] = useState<'line' | 'word'>('line')
  const own = { fontFamily: `'${languageOf(book.language).font}', var(--ui)` }
  const theirs = { fontFamily: lang === 'en-IN' ? 'var(--read)' : `'${languageOf(lang).font}', var(--read)` }
  const language = say(languageOf(book.language).english)
  const native = lang === book.language
  const askThem = native ? say('Ask someone older at home.') : say('Ask someone who speaks {language}.', { language })
  const words = splitWords(line.text)
  const listed = !gloss ? [] : native ? harderWords(gloss.words, lang) : gloss.words.map((_, i) => i)
  const echo = native && !!gloss?.literal && listed.length > 0 && saysTheSame(gloss.literal, line.text)
  const unsure = native ? 0 : gloss?.words.filter((w) => !w.means).length ?? 0
  const made = gloss?.trace.find((s) => s.made)?.made
  // the expression that the last fold explains, as a stretch of the line
  const aboutFrom = gloss?.about ? line.text.indexOf(gloss.about) : -1
  const aboutTo = aboutFrom + (gloss?.about.length ?? 0)

  function choose(i: number) {
    setPicked(i); setSaying('word')
    play('pluck')
    if (sarvam) void voice.play(words[i].text, book.language)
  }

  // Measured once for each tap, and again whenever the cloth changes size.
  useLayoutEffect(() => {
    const tie = () => {
      const box = cloth.current?.getBoundingClientRect()
      const word = cloth.current?.querySelector(`[data-word="${picked}"]`)?.getBoundingClientRect()
      const pair = cloth.current?.querySelector(`[data-pair="${picked}"]`)?.getBoundingClientRect()
      if (!box || !word || !pair) return setLink(null)
      const x = word.left + word.width / 2 - box.left, y = word.bottom - box.top
      const toX = pair.left + pair.width / 2 - box.left, toY = pair.top - box.top
      const reach = Math.max(24, (toY - y) * 0.5)
      setLink({ x: toX, y: toY, d: `M${x} ${y}C${x} ${y + reach} ${toX} ${toY - reach} ${toX} ${toY}`, key: picked! })
    }
    tie()
    const watch = new ResizeObserver(tie)
    if (cloth.current) watch.observe(cloth.current)
    return () => watch.disconnect()
  }, [picked, gloss])

  const lineVoice = saying === 'line' ? voice.state : 'off'
  const hearLine = () => { setSaying('line'); return lineVoice === 'playing' ? voice.stop() : voice.play(() => api.speakLine(book.id, section.id, line.id, book.language), book.language) }

  return (
    <motion.article ref={cloth} className="language-cloth" initial={still ? false : { y: Math.max(-40, Math.min(from - 90, 520)), scale: 0.94 }} animate={{ y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 130, damping: 19 }}>
      <section className="language-fold language-fold-line">
        {/* The words can be tapped where they stand. By keyboard the same words are the buttons below, so they are not listed twice. */}
        <p className="language-line" lang={book.language} style={own} data-long={line.text.length > 90 || undefined} data-open={gloss ? true : undefined}>
          {words.map((w, i) => {
            const end = w.at + w.text.length
            return (
              <span key={i}>
                {i === 0 && line.text.slice(0, w.at)}
                <span className="language-in-line" data-word={i} data-picked={picked === i || undefined} data-about={(aboutFrom >= 0 && w.at >= aboutFrom && end <= aboutTo) || undefined}
                  onClick={gloss ? () => choose(i) : undefined}>{w.text}</span>
                {line.text.slice(end, words[i + 1]?.at)}
              </span>
            )
          })}
        </p>
        {sarvam && <button type="button" className="language-hear" onClick={hearLine}>
          <Icon name={lineVoice === 'playing' ? 'stop' : 'play'} />
          {{ off: say('Hear it in {language}', { language }), loading: say('One moment'), playing: say('Stop'), failed: say('The voice did not come. Try again') }[lineVoice]}
          <AIVoice on={voice.state === 'playing'} />
        </button>}
      </section>
      {waiting && <div className="language-layers" aria-hidden><i /><i /></div>}
      {gloss && (
        <Fold from={-90} delay={0.1} still={still} tone="literal" below={
          <Fold from={90} delay={0.55} still={still} tone="meaning">
            {gloss.more === 'shown' && (
              <>
                <h2>{say('What someone who grew up with it hears')}</h2>
                <p className="language-about" lang={book.language} style={own}>{gloss.about}</p>
                <p className="language-heard" lang={lang} style={theirs}>{gloss.meaning}</p>
              </>
            )}
            {gloss.more === 'plain' && <p className="language-just">{say('This line means just what it says.')}</p>}
            {gloss.more === 'unsure' && <p className="language-just">{native
              ? say('There may be more in this line than we can be sure of. Ask someone older at home.')
              : say('There may be more in this line than we can be sure of. Ask someone who speaks {language}.', { language })}</p>}
            <p className="language-by">{lang === 'en-IN'
              ? say('Written by Sarvam 105B, checked by Sarvam Prism. What did not pass is not shown.')
              : say('Written in English by Sarvam 105B, checked by Sarvam Prism, then carried into your language by Sarvam Translate. What did not pass is not shown.')}
              {made && <> {say('It is from {day}, and we keep it with the app.', { day: dayInWords(Date.parse(made)) })}</>}</p>
          </Fold>
        }>
          {listed.length > 0 && <>
            <h2>{native ? say('Words you may not know') : say('Word by word')}</h2>
            {!native && <p className="language-hint">{sarvam ? say('Tap a stitched word to see it and hear it.') : say('Tap a stitched word to see what it means.')}</p>}
            <WordByWord words={gloss.words} shown={listed} picked={picked} onPick={choose} bookLang={book.language} own={own} theirs={theirs} lang={lang} />
          </>}
          {unsure > 0 && <p className="language-unsure">{unsure === 1 ? say('We are not sure of one word here.') : say('We are not sure of {n} words here.', { n: unsure })} {askThem}</p>}
          {!echo && <>
            <h2 className={listed.length > 0 ? 'language-together' : undefined}>{native ? say('The line in other words') : say('All together')}</h2>
            {gloss.literal
              ? <p className="language-whole" lang={lang} style={theirs}>{gloss.literal}</p>
              : <p className="language-unsure">{say('We are not sure how the whole line comes together, so we have left it open.')}</p>}
          </>}
        </Fold>
      )}
      {link && <WordThread key={link.key} d={link.d} x={link.x} y={link.y} still={still} />}
    </motion.article>
  )
}
