// One person's words, first as they wrote them, then carried into the reader's language along a thread.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { api } from '../../engine/api'
import { languageOf } from '../../engine/languages'
import { keepCarried, type Arrived } from '../../engine/together'
import { showTrace } from '../../engine/trace'
import type { LangCode } from '../../engine/types'
import { say } from '../../engine/words'
import { ThreadPath } from '../../thread'
import { inOurWords } from './sample'
import { play } from '../../ui/sound'
import './TwoTongues.css'

export type Shown = { text: string; lang: LangCode }
type Props = { note: Arrived; lang: LangCode; ready: boolean; onShown: (words: Shown) => void }

// One question for one note, even when the page asks again while the first answer is on its way.
type Carried = { text: string; unsure: boolean }
const asked = new Map<string, Promise<Carried>>()
function carry(note: Arrived, to: LangCode): Promise<Carried> {
  const key = `${note.id} ${to}`
  const old = asked.get(key)
  if (old) return old
  const reply = api.carry({ text: note.words, from: note.lang, to, closely: true }).then((r) => {
    const text = r.text.trim()
    if (!text) throw new Error('Nothing came back')
    const unsure = r.unsure === true
    if (!unsure) keepCarried(note.id, to, text) // one that nobody could stand behind is asked for again next time
    showTrace('Carried a note into your language', r.trace)
    return { text, unsure }
  })
  asked.set(key, reply)
  reply.catch(() => asked.delete(key))
  return reply
}

const faceOf = (lang: LangCode) => ({ fontFamily: lang === 'en-IN' ? 'var(--read)' : `'${languageOf(lang).font}', var(--ui)` })

export function TwoTongues({ note, lang, ready, onShown }: Props) {
  const still = useReducedMotion() ?? false
  const same = note.lang === lang
  const before = note.carried?.[lang]
  const known = useRef(!!before && !!note.openedAt) // opened again later: both versions are here already, so nothing waits
  const [carried, setCarried] = useState(before)
  const [by, setBy] = useState<'sarvam' | 'unsure' | 'us'>('sarvam') // whose version this is, and whether it passed the check
  const [failed, setFailed] = useState(false)
  const [tries, setTries] = useState(0)
  const [read, setRead] = useState(known.current) // the first version has had its time on the screen
  const [side, setSide] = useState<'theirs' | 'mine'>(known.current && !same ? 'mine' : 'theirs')

  useEffect(() => {
    if (same || carried) return
    let gone = false
    setFailed(false)
    carry(note, lang).then((c) => { if (!gone) { setCarried(c.text); setBy(c.unsure ? 'unsure' : 'sarvam') } }, () => {
      if (gone) return
      const own = inOurWords(note.id, lang)
      if (own) { setCarried(own); setBy('us') } else setFailed(true)
    })
    return () => { gone = true }
  }, [same, note.id, lang, tries])

  // Their own words stay long enough to be seen as theirs, even by someone who cannot read them.
  useEffect(() => {
    if (!ready || read) return
    const wait = setTimeout(() => setRead(true), Math.min(4200, 1900 + note.words.length * 16))
    return () => clearTimeout(wait)
  }, [ready, read, note.words])
  const over = read && !!carried
  const turned = useRef(known.current)
  useEffect(() => {
    if (!over || same || turned.current) return
    turned.current = true
    setSide('mine')
    play('open')
  }, [over, same])

  const shown = side === 'mine' && carried ? { text: carried, lang } : { text: note.words, lang: note.lang }
  useEffect(() => onShown(shown), [shown.text])

  // The cloth is as long as the words now showing, and lets itself out when the other language needs more.
  const words = useRef<HTMLDivElement>(null)
  const [tall, setTall] = useState<number | 'auto'>('auto')
  useLayoutEffect(() => {
    const now = words.current?.querySelector<HTMLElement>("[data-shown]")
    if (!now) return
    const watch = new ResizeObserver(() => setTall(now.offsetHeight))
    watch.observe(now)
    return () => watch.disconnect()
  }, [side])

  return (
    <div className="TwoTongues">
      <motion.div ref={words} className="TwoTongues-words" initial={false} animate={{ height: tall }} transition={still ? { duration: 0 } : { duration: 0.5, ease: [0.16, 1, 0.3, 1] }} data-long={note.words.length > 150 || undefined}>
        <Words text={note.words} lang={note.lang} now={side === 'theirs'} shown={ready && side === 'theirs'} still={still} />
        {!same && carried && <Words text={carried} lang={lang} now={side === 'mine'} shown={side === 'mine'} still={still} />}
      </motion.div>
      {!same && ready && (
        <motion.div className="TwoTongues-way" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: still ? 0 : 1.1 }}>
          <button type="button" lang={note.lang} style={faceOf(note.lang)} aria-pressed={side === 'theirs'} onClick={() => setSide('theirs')}>{languageOf(note.lang).name}</button>
          <svg width="76" height="20" viewBox="0 0 76 20" aria-hidden="true">
            <path d="M2 8Q38 17 74 8" className="TwoTongues-bare" />
            <ThreadPath d="M2 8Q38 17 74 8" width={2.6} progress={over ? 1 : failed ? 0 : 0.55} />
          </svg>
          <button type="button" lang={lang} style={faceOf(lang)} disabled={!carried} aria-pressed={side === 'mine'} onClick={() => setSide('mine')}>{languageOf(lang).name}</button>
          <p role="status">
            {failed ? say('It could not be carried over just now.') : over ? (by === 'us' ? say('Sarvam cannot carry it over just now, so we wrote this version ourselves.') : by === 'unsure' ? say('An AI translation, and it may have the meaning wrong. Their own words are the ones to trust.') : side === 'theirs' ? say('These are their own words. Tap {language} for the translation.', { language: languageOf(lang).name }) : say('Translated by AI, by Sarvam. Tap {language} for their own words.', { language: languageOf(note.lang).name })) : say('On its way into your language')}
            {failed && <button type="button" className="TwoTongues-again" onClick={() => setTries((n) => n + 1)}>{say('Try again')}</button>}
          </p>
        </motion.div>
      )}
    </div>
  )
}

// The words arrive one after another, and leave the same way.
function Words({ text, lang, now, shown, still }: Shown & { now: boolean; shown: boolean; still: boolean }) {
  const words = text.split(/(\s+)/)
  const step = Math.min(0.055, 1.5 / words.length)
  return (
    <p className="TwoTongues-said" lang={lang} style={faceOf(lang)} aria-hidden={!shown} data-shown={now || undefined} data-indic={lang !== 'en-IN' || undefined}>
      {words.map((w, i) => (/^\s*$/.test(w) ? w : (
        <motion.span
          key={i} initial={false} animate={{ opacity: shown ? 1 : 0, y: shown || still ? 0 : 7 }}
          transition={still ? { duration: 0 } : shown ? { duration: 0.42, ease: [0.16, 1, 0.3, 1], delay: 0.16 + i * step } : { duration: 0.18, delay: i * step * 0.4 }}
        >{w}</motion.span>
      )))}
    </p>
  )
}
