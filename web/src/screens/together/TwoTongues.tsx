// One person's words, first as they wrote them, then carried into the reader's language along a thread.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { api } from '../../engine/api'
import { languageOf } from '../../engine/languages'
import { keepCarried, type Arrived } from '../../engine/together'
import { showTrace } from '../../engine/trace'
import type { LangCode } from '../../engine/types'
import { say } from '../../engine/words'
import { LanguageThread } from './LanguageThread'
import { inOurWords } from './sample'
import { play } from '../../ui/sound'
import './TwoTongues.css'

// proof: the server's word that these words were checked against the writer's own, so it will say them in their voice.
export type Shown = { text: string; lang: LangCode; proof?: string }
// aloud: what their voice would say now. Until the reader picks a side it is the version in the reader's language, even while
// the writer's own words are still on the cloth. asking: the language their voice was just asked for.
// speaking: the writer's voice is being heard. at: how much of it is over, from 0 to 1.
export type Speaking = { lang: LangCode; at: () => number }
type Props = { note: Arrived; lang: LangCode; ready: boolean; speaking?: Speaking; asking?: LangCode; onShown: (words: Shown, aloud: Shown) => void }
const keep: (id: string, lang: LangCode, text: string, proof?: string) => void = keepCarried

// One question for one note, even when the page asks again while the first answer is on its way.
type Carried = { text: string; unsure: boolean; proof?: string }
const asked = new Map<string, Promise<Carried>>()
export function carry(note: Arrived, to: LangCode): Promise<Carried> {
  const key = `${note.id} ${to}`
  const old = asked.get(key)
  if (old) return old
  const reply = api.carry({ text: note.words, from: note.lang, to, closely: true }).then((r) => {
    const text = r.text.trim()
    if (!text) throw new Error('Nothing came back')
    const unsure = r.unsure === true
    if (!unsure) keep(note.id, to, text, r.proof) // one that nobody could stand behind is asked for again next time
    showTrace('Carried a note into your language', r.trace)
    return { text, unsure, proof: unsure ? undefined : r.proof }
  })
  asked.set(key, reply)
  reply.catch(() => asked.delete(key))
  return reply
}

const faceOf = (lang: LangCode) => ({ fontFamily: lang === 'en-IN' ? 'var(--read)' : `'${languageOf(lang).font}', var(--ui)` })

export function TwoTongues({ note, lang, ready, speaking, asking, onShown }: Props) {
  const still = useReducedMotion() ?? false
  const same = note.lang === lang
  const before = note.carried?.[lang]
  const known = useRef(!!before && !!note.openedAt) // opened again later: both versions are here already, so nothing waits
  const [carried, setCarried] = useState(before)
  const [proof, setProof] = useState(note.proofs?.[lang])
  const [by, setBy] = useState<'sarvam' | 'unsure' | 'us'>('sarvam') // whose version this is, and whether it passed the check
  const [failed, setFailed] = useState(false)
  const [tries, setTries] = useState(0)
  const [read, setRead] = useState(known.current) // the first version has had its time on the screen
  const [side, setSide] = useState<'theirs' | 'mine'>(known.current && !same ? 'mine' : 'theirs')
  const [picked, setPicked] = useState(false)
  const pick = (which: 'theirs' | 'mine') => { setPicked(true); setSide(which) }

  useEffect(() => {
    if (same || carried) return
    let gone = false
    setFailed(false)
    carry(note, lang).then((c) => { if (!gone) { setCarried(c.text); setProof(c.proof); setBy(c.unsure ? 'unsure' : 'sarvam') } }, () => {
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
    if (asking === note.lang) turned.current = true // about to be heard in their own language, so the cloth stays with it
    if (!over || same || turned.current) return
    turned.current = true
    setSide('mine')
    play('open')
  }, [over, same, asking])

  // While their voice is heard, the words it is saying are the ones on the cloth, and it stays that way.
  useEffect(() => {
    if (!speaking) return
    turned.current = true
    setSide(speaking.lang === lang && !same ? 'mine' : 'theirs')
  }, [speaking?.lang])

  const shown = side === 'mine' && carried ? { text: carried, lang, proof } : { text: note.words, lang: note.lang }
  const aloud = !picked && !same && carried && proof ? { text: carried, lang, proof } : shown
  useEffect(() => onShown(shown, aloud), [shown.text, shown.proof, aloud.text, aloud.proof])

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
        <Words text={note.words} lang={note.lang} now={side === 'theirs'} shown={ready && side === 'theirs'} still={still} saidTo={speaking?.lang === note.lang ? speaking.at : undefined} />
        {!same && carried && <Words text={carried} lang={lang} now={side === 'mine'} shown={side === 'mine'} still={still} saidTo={speaking?.lang === lang ? speaking.at : undefined} />}
      </motion.div>
      {!same && ready && (
        <motion.div className="TwoTongues-way" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: still ? 0 : 1.1 }}>
          <button type="button" lang={note.lang} style={faceOf(note.lang)} aria-pressed={side === 'theirs'} onClick={() => pick('theirs')}>{languageOf(note.lang).name}</button>
          <LanguageThread progress={over ? 1 : failed ? 0 : 0.55} />
          <button type="button" lang={lang} style={faceOf(lang)} disabled={!carried} aria-pressed={side === 'mine'} onClick={() => pick('mine')}>{languageOf(lang).name}</button>
          <p role="status">
            {failed ? say('It could not be carried over just now.') : over ? (by === 'us' ? say('Sarvam cannot carry it over just now, so we wrote this version ourselves.') : by === 'unsure' ? say('An AI translation, and it may have the meaning wrong. Their own words are the ones to trust.') : side === 'theirs' ? say('These are their own words. Tap {language} for the translation.', { language: languageOf(lang).name }) : say('Translated by AI, by Sarvam. Tap {language} for their own words.', { language: languageOf(note.lang).name })) : say('On its way into your language')}
            {failed && <button type="button" className="TwoTongues-again" onClick={() => setTries((n) => n + 1)}>{say('Try again')}</button>}
          </p>
        </motion.div>
      )}
    </div>
  )
}

// The words arrive one after another, and leave the same way. While they are being said they are lit as far as the
// voice has got, going evenly by their letters: near enough to follow with the eye, and not claimed to be exact.
type WordsProps = { text: string; lang: LangCode; now: boolean; shown: boolean; still: boolean; saidTo?: () => number }
function Words({ text, lang, now, shown, still, saidTo }: WordsProps) {
  const words = text.split(/(\s+)/)
  const step = Math.min(0.055, 1.5 / words.length)
  const all = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (!saidTo) return
    const spans = [...all.current!.querySelectorAll('span')]
    let letters = 0
    const starts = spans.map((span) => (letters += span.textContent!.length) - span.textContent!.length)
    let frame = 0
    const light = () => {
      const reached = saidTo() * letters
      spans.forEach((span, i) => (span.dataset.said = String(starts[i] <= reached)))
      frame = requestAnimationFrame(light)
    }
    light()
    return () => { cancelAnimationFrame(frame); spans.forEach((span) => delete span.dataset.said) }
  }, [!!saidTo])
  return (
    <p ref={all} className="TwoTongues-said" lang={lang} style={faceOf(lang)} aria-hidden={!shown} data-shown={now || undefined} data-indic={lang !== 'en-IN' || undefined}>
      {words.map((w, i) => (/^\s*$/.test(w) ? w : (
        <motion.span
          key={i} initial={false} animate={{ opacity: shown ? 1 : 0, y: shown || still ? 0 : 7 }}
          transition={still ? { duration: 0 } : shown ? { duration: 0.42, ease: [0.16, 1, 0.3, 1], delay: 0.16 + i * step } : { duration: 0.18, delay: i * step * 0.4 }}
        >{w}</motion.span>
      )))}
    </p>
  )
}
