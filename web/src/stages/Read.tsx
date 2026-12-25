// The reading page. One section of the book, by eye or by ear, in the reader's language, with their thread down the margin.
import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import { AnimatePresence, useIsPresent, useReducedMotion } from 'motion/react'
import type { StageProps } from '../engine/stage-types'
import type { LangCode } from '../engine/types'
import { languageOf } from '../engine/languages'
import { numberedLines } from '../engine/lines'
import { addThought, removeThought, toggleBookmark, updateSection, useReader } from '../engine/store'
import { Bead } from '../thread'
import { Icon } from '../ui/parts'
import { play } from '../ui/sound'
import { LineTools } from './read/LineTools'
import { ListenBar } from './read/ListenBar'
import { MarginNotes } from './read/MarginNotes'
import { MarginThread, type LineKnot, type Pluck } from './read/MarginThread'
import { SectionEnd, whatIsNext } from './read/SectionEnd'
import { VerseOpening } from './read/VerseOpening'
import { TopBar } from './read/TopBar'
import { typeset } from './read/typeset'
import { useListening } from './read/useListening'
import { usePlaces } from './read/usePlaces'
import { useReadingPlace } from './read/useReadingPlace'
import { useTranslation } from './read/useTranslation'
import { Verse } from './read/Verse'
import './Read.css'
import { drawnIn, say, sayWith, wordsLang } from '../engine/words'
import { Leave, type LeaveAt } from '../screens/together/Leave'
import { BELOW_BEAD, Missed, TheirKnots, TheirWait } from '../screens/together/AtTheLine'
import { Arriving } from '../screens/together/Arriving'
import { Opening } from '../screens/together/Opening'
import { useTheirNotes } from '../screens/together/useTheirNotes'
import { lengthAtY, pointAt, threadShape } from './read/threadShape'

const lineUnder = (target: EventTarget) => (target as Element).closest<HTMLElement>('[data-line]')?.dataset.line
const selecting = () => !!getSelection() && !getSelection()!.isCollapsed

export default function Read({ book, section, lang, onDone }: StageProps) {
  const still = useReducedMotion() ?? false
  const lines = useMemo(() => numberedLines(section), [section])
  const numberOf = useMemo(() => new Map(lines.map((l) => [l.id, l.n])), [lines])
  const textSize = useReader((s) => s.textSize)
  const thoughts = useReader((s) => s.thoughts)
  const allBookmarks = useReader((s) => s.bookmarks)
  const saved = useReader((s) => s.progress[book.id]?.[section.id]?.lineId)

  const translation = useTranslation(book, section, lang)
  const [turned, setTurned] = useState<string[]>([]) // lines turned over to show the original
  const pageLang: LangCode = translation.on ? lang : book.language
  useEffect(() => setTurned([]), [pageLang])

  const sheet = useRef<HTMLDivElement>(null)
  const places = usePlaces(sheet, `${pageLang} ${textSize} ${turned.join()} ${translation.state}`)
  const save = useCallback((lineId: string) => updateSection(book.id, section.id, { lineId }), [book.id, section.id])
  const [reading, setReading] = useState(false) // the voice is on
  const place = useReadingPlace({ lines, places, saved, save, still, voice: reading, leaving: !useIsPresent() })
  const listening = useListening({
    bookId: book.id, sectionId: section.id, lines, lang: pageLang,
    onEnd: () => sheet.current?.querySelector('[data-loop]')?.scrollIntoView({ block: 'center', behavior: still ? 'instant' : 'smooth' }),
  })
  const speaking = listening.status !== 'off'
  useEffect(() => setReading(speaking), [speaking])
  const here = listening.lineId ?? place.lineId

  // ---- the reader's own marks on this section ----
  const mine = useMemo(() => thoughts.filter((t) => t.bookId === book.id && t.sectionId === section.id && t.lineId), [thoughts, book.id, section.id])
  const marked = useMemo(() => allBookmarks.filter((b) => b.bookId === book.id && b.sectionId === section.id).map((b) => b.lineId), [allBookmarks, book.id, section.id])
  const knots = useMemo<LineKnot[]>(
    () => lines.map((l) => ({ lineId: l.id, note: mine.some((t) => t.lineId === l.id), marked: marked.includes(l.id) })).filter((k) => k.note || k.marked),
    [lines, mine, marked],
  )

  const [hint] = useState(!knots.length) // decided once, so the text does not jump up when the first knot is tied

  // ---- one line in hand: the small row of tools ----
  const [held, setHeld] = useState<string | null>(null)
  const [pluck, setPluck] = useState<Pluck | null>(null)
  const pluckAt = useCallback((lineId: string) => setPluck((p) => ({ lineId, times: (p?.times ?? 0) + 1 })), [])

  // ---- notes other people left at a line of this section ----
  const [leaving, setLeaving] = useState<LeaveAt | null>(null) // a note being written for someone
  const theirs = useTheirNotes({
    bookId: book.id, sectionId: section.id, lines, places, here, atEnd: place.atEnd, voice: speaking, busy: !!held || !!leaving, tug: pluckAt,
    onOpening: () => { if (speaking) listening.pause(); setHeld(null) },
  })
  const glide = useCallback((top: number) => { place.hush(1000); scrollTo({ top, behavior: still ? 'instant' : 'smooth' }) }, [place.hush, still])
  const shape = useMemo(() => places && threadShape(places), [places])
  const threadX = (y: number) => (shape ? pointAt(shape, lengthAtY(shape, y)).x : 0)

  // Coming back: the thread is plucked once at the line they left.
  useEffect(() => {
    if (!place.cameBack) return
    const wait = setTimeout(() => { pluckAt(place.cameBack!); play('pluck') }, 650)
    return () => clearTimeout(wait)
  }, [place.cameBack, pluckAt])

  // On a phone the tools sit at the bottom, so a line down there is brought up into view first.
  useEffect(() => {
    const line = held && places?.lines[held]
    if (line && innerWidth < 760 && line.first + places.pageTop - scrollY > innerHeight - 150) place.scrollToLine(held, 'glide')
  }, [held])

  const listenFrom = (lineId: string) => { setHeld(null); listening.playFrom(lineId) }
  const touched = useRef('') // a line turned by hand turns at once; it does not wait its place in the wave
  const touchLine = (id: string) => {
    touched.current = id
    if (listening.status === 'playing' || listening.status === 'loading') return listening.playFrom(id)
    if (translation.on) setTurned((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]))
    setHeld(held === id ? null : id)
  }

  // A tap opens the tools. So does a long press, which leaves the text free to be selected as usual.
  const press = useRef({ timer: 0, x: 0, y: 0, used: false })
  const endPress = () => clearTimeout(press.current.timer)
  const onPointerDown = (e: PointerEvent) => {
    const id = lineUnder(e.target)
    endPress()
    press.current = { x: e.clientX, y: e.clientY, used: false, timer: !id || e.button ? 0 : window.setTimeout(() => { press.current.used = true; setHeld(id) }, 480) }
  }
  const onPointerMove = (e: PointerEvent) => { if (Math.hypot(e.clientX - press.current.x, e.clientY - press.current.y) > 8) endPress() }
  const onClick = (e: MouseEvent) => {
    endPress()
    if (press.current.used || selecting()) return
    const id = lineUnder(e.target)
    if (id) touchLine(id)
    else setHeld(null)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const id = lineUnder(e.target)
    if (!id) return
    if (e.key === 'Enter') {
      e.preventDefault()
      setHeld(id)
      setTimeout(() => sheet.current?.querySelector<HTMLElement>('.read-tools button')?.focus(), 60)
    }
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    const next = step && lines[lines.findIndex((l) => l.id === id) + step]
    if (next) {
      e.preventDefault()
      sheet.current?.querySelector<HTMLElement>(`[data-line="${next.id}"]`)?.focus()
    }
  }

  // ---- the page follows the voice, unless the reader has just moved it by hand ----
  const handUntil = useRef(0)
  useEffect(() => {
    const byHand = () => { handUntil.current = performance.now() + 5000 }
    addEventListener('wheel', byHand, { passive: true })
    addEventListener('touchmove', byHand, { passive: true })
    return () => { removeEventListener('wheel', byHand); removeEventListener('touchmove', byHand) }
  }, [])
  const spoken = listening.lineId
  useEffect(() => {
    if (!spoken || !places) return
    place.keep(spoken)
    const y = places.lines[spoken] ? places.lines[spoken].first + places.pageTop - scrollY : 0
    if (performance.now() > handUntil.current && (y < innerHeight * 0.16 || y > innerHeight * 0.6)) place.scrollToLine(spoken, 'glide')
  }, [spoken])

  // When every line changes language or size, the line being read stays where it was on the screen.
  const before = useRef(places)
  const look = `${pageLang} ${textSize} ${translation.state}`
  const lastLook = useRef(look)
  useLayoutEffect(() => {
    if (lastLook.current !== look) {
      lastLook.current = look
      const was = before.current?.lines[here]
      const el = sheet.current?.querySelector(`[data-line="${here}"]`)
      place.hush(300)
      if (was && el && scrollY > 80) scrollBy({ top: el.getClientRects()[0].top - (was.top + before.current!.pageTop - scrollY), behavior: 'instant' })
    }
    before.current = places
  })

  // ---- the words ----
  const changed = useRef(false) // the first showing is still; later changes of language arrive line by line
  const firstLang = useRef(pageLang)
  if (firstLang.current !== pageLang) changed.current = true
  const hereIndex = lines.findIndex((l) => l.id === here)
  const verse = section.moment?.verse
  const verseParagraph = verse && (section.paragraphs.find((p) => p.lines.some((l) => verse.lineIds.includes(l.id))) ?? section.paragraphs[0]).id
  // In scripture the verse comes first, large, and the lines around it follow. When the verse is the whole section, the text is already that.
  const opensOnVerse = book.kind === 'scripture' && verse && verse.lineIds.length < lines.length
  // The verse in our own table reads the same here and on the next screen, where its words are set in type.
  const verseOurs = opensOnVerse && translation.state !== 'none' && drawnIn(verse.phrases[0].text, book.language) === lang
  const verseTranslated = opensOnVerse && translation.on && verse.lineIds.every((id) => translation.lines[id])
  const noted = theirs.open && numberOf.get(theirs.open.lineId) // a note is open at this line, so the others step back
  const numbersOut = held !== null || speaking

  const line = (id: string, text: string) => {
    const original = !translation.on || turned.includes(id) || !translation.lines[id]
    const code = original ? book.language : lang
    const words = original ? text : translation.lines[id]
    const indic = code !== 'en-IN'
    const n = numberOf.get(id)!
    const state = [spoken === id && 'read-line-lit', held === id && 'read-line-held', place.cameBack === id && !held && !speaking && 'read-line-found', (changed.current || turned.includes(id)) && 'read-line-new', indic && 'read-line-indic']
    return (
      <span
        key={`${id} ${code}`} data-line={id} data-noted={noted ? (n < noted ? 'before' : n > noted ? 'after' : 'here') : undefined} lang={code} tabIndex={here === id ? 0 : -1} className={['read-line', ...state.filter(Boolean)].join(' ')}
        style={{ fontFamily: indic ? `'${languageOf(code).font}', var(--ui)` : undefined, '--wait': id === touched.current ? '0ms' : `${Math.min(14, Math.max(0, n - 1 - hereIndex)) * 45}ms` } as React.CSSProperties}
      >{indic ? words : typeset(words)}</span>
    )
  }

  const heldPlace = held ? places?.lines[held] : undefined
  const nth = book.sections.findIndex((s) => s.id === section.id) + 1
  const readerLang = languageOf(lang)
  const its = languageOf(book.language)
  const titleIn = languageOf(drawnIn(section.title, book.language))

  return (
    <main className="read" data-voice={speaking || listening.notice ? '' : undefined} style={{ '--text-scale': textSize } as React.CSSProperties}>
      <TopBar book={book} section={section} hidden={place.barHidden} listening={speaking} onListen={() => (speaking ? listening.stop() : listenFrom(place.atEnd ? lines[0].id : here))} />
      <div className="read-sheet" ref={sheet} data-numbers={numbersOut ? 'out' : undefined} data-note-open={theirs.open ? '' : undefined}>
        <div className="read-hem" aria-hidden="true" />
        <header className="read-head" lang={book.language}>
          <p className="read-where" lang={book.sections.length > 1 ? wordsLang() : drawnIn(book.title, book.language)}>{book.sections.length > 1 ? say('Section {n} of {all}', { n: nth, all: book.sections.length }) : say(book.title)}</p>
          <h1 lang={titleIn.code} className={titleIn.code !== 'en-IN' ? 'read-title-indic' : ''} style={titleIn.code !== 'en-IN' ? { fontFamily: `'${titleIn.font}', var(--display)` } : undefined}>{say(section.title)}</h1>
          {opensOnVerse && (
            <VerseOpening
              verse={verse} text={verseOurs ? verse.phrases.map((p) => say(p.text)).join(' ') : verseTranslated ? verse.lineIds.map((id) => translation.lines[id]).join(' ') : verse.phrases.map((p) => p.text).join(' ')}
              lang={verseOurs || verseTranslated ? lang : book.language} next={whatIsNext(book, section)} onNext={onDone}
            />
          )}
          <div className="read-ways" lang={wordsLang()}>
            <p>{say(section.minutes === 1 ? 'About {n} minute by eye, or' : 'About {n} minutes by eye, or', { n: section.minutes })}</p>
            <button type="button" onClick={() => (speaking ? listening.stop() : listenFrom(lines[0].id))}><Icon name={speaking ? 'stop' : 'play'} size={20} />{speaking ? say('stop') : say('hear it read')}</button>
          </div>
          {translation.offered && (
            <div className="read-translated" data-state={translation.state} lang={wordsLang()} aria-live="polite">
              {translation.state === 'waiting' && <><Bead state="thinking" size={28} /><p>{sayWith('Putting this section into {language}. The original is here meanwhile.', { language: <b lang={lang} style={{ fontFamily: `'${readerLang.font}', var(--ui)` }}>{readerLang.name}</b> })}</p></>}
              {translation.state === 'ready' && <><p>{say('Translated by Sarvam. Tap a line to see the original.')}</p><button type="button" onClick={() => translation.show(false)}>{say('Show it all in {language}', { language: say(its.english) })}</button></>}
              {translation.state === 'none' && <button type="button" onClick={() => translation.show(true)}>{say('Show this in {language}', { language: say(readerLang.english) })}</button>}
              {translation.state === 'failed' && <><p>{say('The translation did not come through. Here is the original.')}</p><button type="button" onClick={translation.retry}>{say('Try again')}</button></>}
            </div>
          )}
          <TheirWait notes={theirs.waiting} />
          {hint && !theirs.waiting.length && !translation.on && <p className="read-hint" lang={wordsLang()}>{say('Tap a line to hear it, mark it or write a note on it.')}</p>}
        </header>

        <article data-text className="read-text" lang={pageLang} onClick={onClick} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endPress} onPointerCancel={endPress} onKeyDown={onKeyDown}>
          {section.paragraphs.map((p) => (
            <Fragment key={p.id}>
              {verse && !opensOnVerse && p.id === verseParagraph && <Verse reference={verse.ref} original={verse.original} />}
              <p>{p.lines.map((l) => <Fragment key={l.id}>{line(l.id, l.text)}{' '}</Fragment>)}</p>
            </Fragment>
          ))}
        </article>
        <SectionEnd book={book} section={section} onDone={onDone} />

        {places && (
          <>
            <MarginThread places={places} lineId={here} within={listening.within} speaking={speaking} atEnd={place.atEnd} knots={knots} pluck={pluck} still={still} onKnot={(id) => setHeld(held === id ? null : id)} />
            <div className="read-numbers" aria-hidden="true">
              {lines.map((l, i) => {
                const at = places.lines[l.id]?.first
                const active = l.id === (held ?? here)
                // Two lines can start on the same row; only one number fits there.
                const crowded = !active && lines.some((o, j) => j !== i && Math.abs((places.lines[o.id]?.first ?? -99) - at) < 9 && (j < i || o.id === (held ?? here)))
                return at !== undefined && !crowded && <span key={l.id} className={active ? 'read-number-here' : ''} style={{ top: at, width: places.textLeft - 9 }}>{l.n}</span>
              })}
            </div>
            <MarginNotes notes={mine} places={places} onOpen={setHeld} />
            <TheirKnots notes={theirs.knots} places={places} x={threadX} onOpen={theirs.show} sent={theirs.sent} onAgain={(n) => setLeaving({ bookId: n.bookId, sectionId: n.sectionId, lineId: n.lineId, again: n })} />
            {theirs.open && (
              <Arriving><Opening
                key={theirs.open.id} note={theirs.open} places={places} knotX={threadX((places.lines[theirs.open.lineId]?.first ?? 0) + BELOW_BEAD)} lang={lang} glide={glide} onClose={theirs.close}
                onAnswer={() => setLeaving({ bookId: book.id, sectionId: section.id, lineId: theirs.open!.lineId, answering: theirs.open! })}
              /></Arriving>
            )}
          </>
        )}
        <AnimatePresence>
          {held && heldPlace && places && (
            <LineTools
              key={held} top={heldPlace.bottom + 10} left={places.textLeft} number={numberOf.get(held)!} still={still}
              bookmarked={marked.includes(held)} notes={mine.filter((t) => t.lineId === held)}
              onListen={() => listenFrom(held)}
              onBookmark={() => {
                if (!marked.includes(held)) { play('knot'); pluckAt(held) }
                toggleBookmark(book.id, section.id, held)
              }}
              onNote={(text) => {
                addThought({ bookId: book.id, sectionId: section.id, lineId: held, kind: 'note', text, lang, by: 'typing' })
                play('knot')
                pluckAt(held)
                setHeld(null)
              }}
              onLeave={() => { setLeaving({ bookId: book.id, sectionId: section.id, lineId: held }); setHeld(null) }}
              onRemoveNote={removeThought} onClose={() => setHeld(null)}
            />
          )}
        </AnimatePresence>
      </div>
      {theirs.missed && !theirs.open && !held && !speaking && <Missed note={theirs.missed} onBack={() => theirs.show(theirs.missed!)} />}
      {leaving && <Arriving><Leave at={leaving} lang={lang} onClose={() => setLeaving(null)} /></Arriving>}
      <ListenBar listening={listening} at={numberOf.get(here) ?? 1} of={lines.length} still={still} />
    </main>
  )
}
