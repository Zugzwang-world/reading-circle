// The reading page. One section of the book, by eye or by ear, in the reader's language, with their thread down the margin.
import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import { AnimatePresence, useMotionValueEvent, useReducedMotion } from 'motion/react'
import type { StageProps } from '../engine/stage-types'
import type { LangCode } from '../engine/types'
import { useSarvam } from '../engine/awake'
import { hasPart } from '../engine/parts'
import { rename, routes, useRoute } from '../engine/router'
import { languageOf } from '../engine/languages'
import { placeInChapter } from '../books/long/chapters'
import { numberedLines } from '../engine/lines'
import { wordsOf } from '../engine/word-at'
import { addThought, removeThought, toggleBookmark, updateSection, useReader } from '../engine/store'
import { voiceWasAt } from '../listening/heard'
import { pageShows, readerChose, voiceNow } from '../listening/voice'
import { Bead } from '../thread'
import { Icon } from '../ui/parts'
import { play } from '../ui/sound'
import { breaths } from './read/breaths'
import { useAskedMark, wordBox, wordUnder } from './read/askedWord'
import { KeptWords } from './read/KeptWords'
import { LineLoop } from './read/LineLoop'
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
import { WordAsk } from './read/WordAsk'
import { WordMark } from './read/WordMark'
import './Read.css'
import { drawnIn, say, sayWith, wordsLang } from '../engine/words'
import { Leave, type LeaveAt } from '../screens/together/Leave'
import { BELOW_BEAD, Missed, TheirKnots, TheirWait } from '../screens/together/AtTheLine'
import { Arriving } from '../screens/together/Arriving'
import { Opening } from '../screens/together/Opening'
import { useTheirNotes } from '../screens/together/useTheirNotes'
import { swayX } from './read/threadShape'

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

  // The voice brought them here from the section before, when it was on this one as the page was made.
  const [carried] = useState(() => (voiceNow().section?.id === section.id && voiceNow().book?.id === book.id && voiceNow().status !== 'off' ? voiceNow().lang : undefined))
  const translation = useTranslation(book, section, lang, carried)
  const [turned, setTurned] = useState<string[]>([]) // lines turned over to show the original
  const pageLang: LangCode = translation.on ? lang : book.language
  useEffect(() => setTurned([]), [pageLang])

  const sheet = useRef<HTMLDivElement>(null)
  const places = usePlaces(sheet, `${pageLang} ${textSize} ${turned.join()} ${translation.state}`)
  const save = useCallback((lineId: string) => updateSection(book.id, section.id, { lineId }), [book.id, section.id])
  const [reading, setReading] = useState(false) // the voice is on
  const place = useReadingPlace({ lines, places, saved: carried ? undefined : saved, save, still, voice: reading })
  const listening = useListening({
    book, section, lang: pageLang,
    // As the voice goes quiet the page can change height, and putting the reader's line back would stop a glide
    // already begun. So the way on is brought up two frames later, when the page has come to rest.
    onEnd: () => requestAnimationFrame(() => requestAnimationFrame(() => sheet.current?.querySelector('[data-loop]')?.scrollIntoView({ block: 'center', behavior: still ? 'instant' : 'smooth' }))),
  })
  useEffect(() => readerChose(lang), [lang])
  // While a translation is on its way the page shows the original for a moment. That is not a change of language.
  useEffect(() => { if (translation.state !== 'waiting' && translation.state !== 'failed') pageShows(section.id, pageLang) }, [pageLang, translation.state])
  const speaking = listening.status !== 'off'
  useEffect(() => setReading(speaking), [speaking])
  const sarvam = useSarvam()
  const canHear = sarvam || speaking // nobody is offered a voice that cannot come
  const here = listening.lineId ?? place.lineId

  // ---- the line the voice got to last time, if it stopped part way ----
  const stoppedAt = useReader((s) => voiceWasAt(book.id, section.id)(s.listening.at))
  const kept = lines.find((l) => l.id === stoppedAt && l.n > 1)
  // Offered at the foot of the page to someone coming back, and to someone the sleep timer left part way.
  const [offered, setOffered] = useState(true)
  useEffect(() => { if (speaking) setOffered(false) }, [speaking])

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
  const [word, setWord] = useState<number | null>(null) // the word in that line they are asking about
  const [phrase, setPhrase] = useState<string | null>(null) // the expression it belongs to, once it is known
  const hold = (id: string | null, at: number | null = null) => { setHeld(id); setWord(at); setPhrase(null) }
  const wordsAsked = book.kind !== 'scripture' // there the app never says what words mean
  // The line being asked about stays in the original, even if its translation arrives meanwhile.
  const isOriginal = (id: string) => !translation.on || turned.includes(id) || !translation.lines[id] || (held === id && word !== null)
  const asked = held && wordsAsked ? word : null
  useAskedMark(sheet, held, asked, phrase, places)
  const [pluck, setPluck] = useState<Pluck | null>(null)
  const pluckAt = useCallback((lineId: string) => setPluck((p) => ({ lineId, times: (p?.times ?? 0) + 1 })), [])

  // ---- notes other people left at a line of this section ----
  const [leaving, setLeaving] = useState<LeaveAt | null>(null) // a note being written for someone
  // A way in from the shelf: the address names a line, and the cloth opens for a note there (screens/together/WayIn.tsx).
  const wanted = useRoute().params.get('note')
  const cameTo = useRef<string | null>(null)
  useEffect(() => {
    if (!wanted || !hasPart('voice') || !numberOf.has(wanted)) return
    cameTo.current = wanted
    setLeaving({ bookId: book.id, sectionId: section.id, lineId: wanted })
    rename(`${routes.read(book.id, section.id)}?stage=read`)
  }, [wanted])
  const theirs = useTheirNotes({
    bookId: book.id, sectionId: section.id, lines, places, here, atEnd: place.atEnd, voice: speaking, busy: !!held || !!leaving, tug: pluckAt,
    onOpening: () => { if (speaking) listening.pause(); hold(null) },
  })
  const glide = useCallback((top: number) => { place.hush(1000); scrollTo({ top, behavior: still ? 'instant' : 'smooth' }) }, [place.hush, still])
  const threadX = (y: number) => (places ? swayX(places.textLeft, y) : 0)

  // Coming back: the thread is plucked once at the line they left.
  useEffect(() => {
    if (!place.cameBack) return
    const wait = setTimeout(() => { pluckAt(place.cameBack!); play('pluck') }, 650)
    return () => clearTimeout(wait)
  }, [place.cameBack, pluckAt])

  // A line that has been scrolled out of sight is let go, unless a note is being written on it.
  useEffect(() => {
    const line = held && places?.lines[held]
    if (!line || sheet.current?.querySelector('.read-tools textarea')) return
    const y = places.pageTop - scrollY
    if (line.bottom + y < -40 || line.top + y > innerHeight + 40) hold(null)
  }, [place.lineId])

  const listenFrom = (lineId: string) => { hold(null); listening.playFrom(lineId) }
  const listen = (otherwise: string) => (speaking ? listening.stop() : listenFrom(kept?.id ?? otherwise))
  // When the timer stopped the voice, the way back is shown even part-way down the page.
  const offer = kept && canHear && !speaking && (listening.slept || (offered && !place.barHidden))
    ? { line: kept.n, onPlay: () => listenFrom(kept.id), onStart: () => listenFrom(lines[0].id), onClose: () => { setOffered(false); listening.dismiss() } }
    : null
  const touched = useRef('') // a line turned by hand turns at once; it does not wait its place in the wave
  const voiceOn = listening.status === 'playing' || listening.status === 'loading'
  useEffect(() => { if (voiceOn) theirs.close() }, [voiceOn]) // the voice stopped for the note; asked to go on, it leaves the note folded
  // at: the word the finger was on, when the line shows the original.
  const touchLine = (id: string, at: number | null) => {
    touched.current = id
    if (voiceOn) return listening.playFrom(id)
    if (at !== null) return held === id && word === at ? hold(null) : hold(id, at)
    if (translation.on) setTurned((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]))
    hold(held === id ? null : id)
  }
  // Closing from inside the strip gives the keyboard's place back to the line.
  const letGo = () => {
    const back = document.activeElement?.closest('.read-tools') && held
    hold(null)
    if (back) requestAnimationFrame(() => sheet.current?.querySelector<HTMLElement>(`[data-line="${back}"]`)?.focus({ preventScroll: true }))
  }
  const turnBack = () => {
    setTurned((t) => t.filter((x) => x !== held))
    letGo()
  }
  const wordsIn = (id: string) => wordsOf(lines.find((l) => l.id === id)!.text)
  const stepWord = (by: number) => hold(held, Math.max(0, Math.min(wordsIn(held!).length - 1, asked! + by)))

  // A tap opens the tools. So does a long press, which leaves the text free to be selected as usual.
  // The line answers the finger itself, on the element, before anything is drawn again.
  const press = useRef<{ timer: number; x: number; y: number; used: boolean; line?: HTMLElement | null }>({ timer: 0, x: 0, y: 0, used: false })
  const endPress = () => { clearTimeout(press.current.timer); press.current.line?.classList.remove('read-line-pressed') }
  const onPointerDown = (e: PointerEvent) => {
    const id = lineUnder(e.target)
    endPress()
    const line = e.button ? null : (e.target as Element).closest<HTMLElement>('[data-line]')
    line?.classList.add('read-line-pressed')
    press.current = { line, x: e.clientX, y: e.clientY, used: false, timer: !id || e.button ? 0 : window.setTimeout(() => { press.current.used = true; hold(id) }, 480) }
  }
  const onPointerMove = (e: PointerEvent) => { if (Math.hypot(e.clientX - press.current.x, e.clientY - press.current.y) > 8) endPress() }
  const onClick = (e: MouseEvent) => {
    endPress()
    if (press.current.used || selecting()) return
    const line = (e.target as Element).closest<HTMLElement>('[data-line]')
    if (!line) return hold(null)
    const id = line.dataset.line!
    // A click with no pointer behind it, from a screen reader, is not a tap on any one word.
    touchLine(id, wordsAsked && !voiceOn && e.detail && isOriginal(id) ? wordUnder(line, e.clientX, e.clientY) : null)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const id = lineUnder(e.target)
    if (!id) return
    if (e.key === 'Enter') {
      e.preventDefault()
      const first = wordsAsked && !voiceOn && wordsIn(id).length ? 0 : null
      if (first !== null && !isOriginal(id)) { touched.current = id; setTurned((t) => [...t, id]) }
      hold(id, first)
      setTimeout(() => sheet.current?.querySelector<HTMLElement>(`.read-tools[data-of="${id}"] button`)?.focus(), 60)
    }
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    const next = step && lines[lines.findIndex((l) => l.id === id) + step]
    if (next) {
      e.preventDefault()
      sheet.current?.querySelector<HTMLElement>(`[data-line="${next.id}"]`)?.focus()
    }
  }

  // ---- the page follows the voice until the reader moves it by hand; then it is theirs, until they come back to the voice ----
  const spoken = listening.lineId
  const [away, setAway] = useState(false)
  useEffect(() => {
    if (!speaking) return setAway(false)
    const byHand = () => setAway(true)
    addEventListener('wheel', byHand, { passive: true })
    addEventListener('touchmove', byHand, { passive: true })
    return () => { removeEventListener('wheel', byHand); removeEventListener('touchmove', byHand) }
  }, [speaking])
  const heightOf = (id: string) => (places?.lines[id] ? places.lines[id].first + places.pageTop - scrollY : 0)
  const inView = (id: string) => heightOf(id) > places!.view * 0.1 && heightOf(id) < places!.view * 0.72
  useMotionValueEvent(place.moving, 'change', (moving) => { if (!moving && away && spoken && places && inView(spoken)) setAway(false) })
  useEffect(() => {
    if (!spoken || !places) return
    if (away) return
    const y = heightOf(spoken)
    if (y < places.view * 0.16 || y > places.view * 0.6) place.scrollToLine(spoken, 'glide')
  }, [spoken, away])

  // Whatever moves the words (a language, a size, a font that arrives late), the line in hand stays where it was on the screen.
  const before = useRef(places)
  useLayoutEffect(() => {
    const was = before.current
    before.current = places
    const id = held ?? listening.lineId ?? place.live.current
    if (!was?.lines[id] || !places?.lines[id] || scrollY < 80) return
    const moved = places.lines[id].first + places.pageTop - was.lines[id].first - was.pageTop
    if (Math.abs(moved) < 0.5) return
    place.hush(300)
    scrollBy({ top: moved, behavior: 'instant' })
  }, [places])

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
    const original = isOriginal(id)
    const code = original ? book.language : lang
    const words = original ? text : translation.lines[id]
    const indic = code !== 'en-IN'
    const n = numberOf.get(id)!
    const state = [spoken === id && 'read-line-lit', held === id && 'read-line-held', place.cameBack === id && !held && !speaking && 'read-line-found', (changed.current || turned.includes(id)) && 'read-line-new', !original && translation.unsure.includes(id) && 'read-line-unsure', indic && 'read-line-indic']
    return (
      <span
        key={`${id} ${code}`} data-line={id} data-noted={noted ? (n < noted ? 'before' : n > noted ? 'after' : 'here') : undefined} lang={code} tabIndex={here === id ? 0 : -1} className={['read-line', ...state.filter(Boolean)].join(' ')}
        style={{ fontFamily: indic ? `'${languageOf(code).font}', var(--ui)` : undefined, '--wait': id === touched.current ? '0ms' : `${Math.min(14, Math.max(0, n - 1 - hereIndex)) * 45}ms` } as React.CSSProperties}
      >{indic ? words : typeset(words)}</span>
    )
  }

  const heldPlace = held ? places?.lines[held] : undefined
  const askedWord = asked !== null ? wordsIn(held!)[asked]?.text : undefined
  const nth = book.sections.findIndex((s) => s.id === section.id) + 1
  const inChapter = placeInChapter(book, section) // a whole book says where it is by chapter
  const where = inChapter ? say('Chapter {c}, part {p} of {all}', { c: inChapter.chapter.number, p: inChapter.part, all: inChapter.chapter.sections.length }) : say('Section {n} of {all}', { n: nth, all: book.sections.length })
  const readerLang = languageOf(lang)
  const readerFace = { fontFamily: `'${readerLang.font}', var(--ui)` }
  const its = languageOf(book.language)
  // In a book read for its language, the name over the page is in the language the page is in.
  const itsOwnTitle = book.kind === 'language' && !translation.on
  const titleIn = languageOf(itsOwnTitle ? book.language : drawnIn(section.title, book.language))

  return (
    <main className="read" data-voice={speaking || listening.notice || listening.waiting || offer ? '' : undefined} style={{ '--text-scale': textSize } as React.CSSProperties}>
      <TopBar book={book} section={section} hidden={place.barHidden} listening={speaking} from={kept?.n} onListen={canHear ? () => listen(place.atEnd ? lines[0].id : place.live.current) : undefined} />
      <div className="read-sheet" ref={sheet} data-numbers={numbersOut ? 'out' : undefined} data-note-open={theirs.open ? '' : undefined}>
        <div className="read-hem" aria-hidden="true" />
        <header className="read-head" lang={book.language}>
          <p className="read-where" lang={book.sections.length > 1 ? wordsLang() : drawnIn(book.title, book.language)}>{book.sections.length > 1 ? where : say(book.title)}</p>
          <h1 lang={titleIn.code} className={titleIn.code !== 'en-IN' ? 'read-title-indic' : ''} style={titleIn.code !== 'en-IN' ? { fontFamily: `'${titleIn.font}', var(--display)` } : undefined}>{itsOwnTitle ? section.title : say(section.title)}</h1>
          {opensOnVerse && (
            <VerseOpening
              verse={verse} text={verseOurs ? verse.phrases.map((p) => say(p.text)).join(' ') : verseTranslated ? verse.lineIds.map((id) => translation.lines[id]).join(' ') : verse.phrases.map((p) => p.text).join(' ')}
              lang={verseOurs || verseTranslated ? lang : book.language} next={whatIsNext(book, section)} onNext={onDone}
            />
          )}
          <div className="read-ways" lang={wordsLang()}>
            {canHear ? <p>{say(section.minutes === 1 ? 'About {n} minute by eye, or' : 'About {n} minutes by eye, or', { n: section.minutes })}</p>
              : <p>{say(section.minutes === 1 ? 'About {n} minute by eye. The voice cannot read to you just now.' : 'About {n} minutes by eye. The voice cannot read to you just now.', { n: section.minutes })}</p>}
            {canHear && <button type="button" onClick={() => listen(lines[0].id)}><Icon name={speaking ? 'stop' : 'play'} size={20} />{speaking ? say('stop') : kept ? say('hear it from line {n}', { n: kept.n }) : say('hear it read')}</button>}
            {canHear && !speaking && kept && <button type="button" onClick={() => listenFrom(lines[0].id)}>{say('or from the start')}</button>}
          </div>
          {translation.offered && (
            <div className="read-translated" data-state={translation.state} lang={wordsLang()} aria-live="polite">
              {translation.state === 'waiting' && <><Bead state="thinking" size={28} /><p>{sayWith('Putting this section into {language}. The original is here meanwhile.', { language: <b lang={lang} style={readerFace}>{readerLang.name}</b> })}</p></>}
              {translation.state === 'ready' && <><p>{say('Translated by Sarvam. Tap a line to see the original.')}{translation.unsure.length > 0 && <> {sayWith('It is not sure of the {lines}.', { lines: <span className="read-line-unsure">{say('lines marked like this')}</span> })}</>}</p><button type="button" onClick={() => translation.show(false)}>{say('Show it all in {language}', { language: say(its.english) })}</button></>}
              {translation.state === 'none' && <button type="button" onClick={() => translation.show(true)}>{say('Show this in {language}', { language: say(readerLang.english) })}</button>}
              {translation.state === 'failed' && <><p>{say('The translation did not come through. Here is the original.')}</p><button type="button" onClick={translation.retry}>{say('Try again')}</button></>}
            </div>
          )}
          <TheirWait notes={theirs.waiting} />
          {hint && !theirs.waiting.length && !translation.on && translation.state !== 'waiting' && <p className="read-hint" lang={wordsLang()}>{canHear ? say('Tap a line to hear it, mark it or write a note on it.') : say('Tap a line to mark it or write a note on it.')}{wordsAsked && sarvam && ` ${say('Tap a word to ask what it means.')}`}</p>}
        </header>

        <article data-text className="read-text" lang={pageLang} onClick={onClick} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endPress} onPointerCancel={endPress} onKeyDown={onKeyDown}>
          {section.paragraphs.map((p) => (
            <Fragment key={p.id}>
              {verse && !opensOnVerse && p.id === verseParagraph && <Verse reference={verse.ref} original={verse.original} />}
              {(p.verse || book.kind === 'scripture' ? [p.lines] : breaths(p.lines)).map((part, i) => (
                <p key={part[0].id} className={p.verse ? 'read-verse' : i ? 'read-breath' : undefined}>{part.map((l) => <Fragment key={l.id}>{line(l.id, l.text)}{' '}</Fragment>)}</p>
              ))}
            </Fragment>
          ))}
        </article>
        <KeptWords book={book} section={section} />
        <SectionEnd book={book} section={section} onDone={onDone} />

        {places && (
          <>
            <MarginThread places={places} lineId={speaking ? here : held ?? here} pinned={held !== null} within={listening.within} moving={place.moving} speaking={speaking} humming={listening.status === 'playing'} atEnd={place.atEnd} knots={knots} pluck={pluck} still={still} onKnot={(id) => hold(held === id ? null : id)} />
            <div className="read-numbers" aria-hidden="true">
              {lines.map((l, i) => {
                const at = places.lines[l.id]?.first
                const active = l.id === (held ?? here)
                // Two lines can start on the same row; only one number fits there.
                const crowded = !active && lines.some((o, j) => j !== i && Math.abs((places.lines[o.id]?.first ?? -99) - at) < 9 && (j < i || o.id === (held ?? here)))
                return at !== undefined && !crowded && <span key={l.id} className={active ? 'read-number-here' : ''} style={{ top: at, width: places.textLeft - 9 }}>{l.n}</span>
              })}
            </div>
            {/* a paused voice leaves its mark behind, which would sit beside the word they are asking about */}
            {spoken && !listening.next && (voiceOn || asked === null) && <WordMark sheet={sheet} places={places} lineId={spoken} within={listening.within} />}
            <AnimatePresence>{held && heldPlace && <LineLoop key={held} sheet={sheet} places={places} lineId={held} still={still} />}</AnimatePresence>
            <MarginNotes notes={mine} places={places} words={wordsAsked && sarvam} canHear={canHear} onOpen={hold} />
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
              key={held} lineId={held} place={heldPlace} pageTop={places.pageTop} left={places.textLeft} number={numberOf.get(held)!}
              word={askedWord && (
                <WordAsk
                  book={book} sectionId={section.id} lineId={held} at={asked!} word={askedWord} lang={lang} reading={voiceOn}
                  onPhrase={setPhrase} onStep={stepWord} onHear={listening.pause} onKept={() => pluckAt(held)}
                />
              )}
              wordTop={() => (asked === null ? undefined : wordBox(sheet.current, held, asked)?.top)}
              turnBack={wordsAsked && translation.on && translation.lines[held] && isOriginal(held) ? { words: say('Show this line in {language}', { language: say(readerLang.english) }), onTurn: turnBack } : undefined}
              onMove={() => place.hush(900)}
              bookmarked={marked.includes(held)} notes={mine.filter((t) => t.lineId === held)}
              onListen={canHear ? () => listenFrom(held) : undefined}
              onBookmark={() => {
                if (!marked.includes(held)) { play('knot'); pluckAt(held) }
                toggleBookmark(book.id, section.id, held)
              }}
              onNote={(text) => {
                addThought({ bookId: book.id, sectionId: section.id, lineId: held, kind: 'note', text, lang, by: 'typing' })
                play('knot')
                pluckAt(held)
                hold(null)
              }}
              onLeave={() => { setLeaving({ bookId: book.id, sectionId: section.id, lineId: held }); hold(null) }}
              onRemoveNote={removeThought} onClose={letGo}
            />
          )}
        </AnimatePresence>
      </div>
      {theirs.missed && !theirs.open && !held && !speaking && <Missed note={theirs.missed} onBack={() => theirs.show(theirs.missed!)} />}
      {leaving && <Arriving><Leave at={leaving} lang={lang} onClose={() => { setLeaving(null); if (cameTo.current) place.scrollToLine(cameTo.current, 'jump'); cameTo.current = null }} /></Arriving>}
      <ListenBar listening={listening} offer={offer} at={numberOf.get(here) ?? 1} of={lines.length} still={still} away={away} onBack={() => { setAway(false); if (spoken) place.scrollToLine(spoken, 'glide') }} />
    </main>
  )
}
