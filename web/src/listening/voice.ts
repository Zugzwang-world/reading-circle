// The voice that reads to them. It lives outside the page, on one audio element, so that it can go on when a section ends
// and the next page opens: a phone lets sound start only from a tap, and that one tap woke this element.
// Where the voice is, is kept here; a page only shows it. One line is read at a time, and the next is fetched meanwhile.
import { useSyncExternalStore } from 'react'
import { nextSection } from '../books'
import { go, rename, routeNow, routes } from '../engine/router'
import { numberedLines } from '../engine/lines'
import { afterReading } from '../engine/stage-order'
import { getReader, setListening } from '../engine/store'
import { showTrace } from '../engine/trace'
import type { Book, LangCode, Section } from '../engine/types'
import { say } from '../engine/words'
import { newClips, type Which } from './clips'
import { forgetPlace, keepPlace, markHeard, waitingIn } from './heard'
import { lockScreen } from './lockScreen'
import { wait, wake } from './sounds'
import { awake, due, loudness, sleepFor, type Sleep, type SleepChoice } from './sleep'

const NEXT_IN = 4 // seconds between one section and the next
const SILENT_LINE = 'That line did not come through. Read it by eye, and the voice will carry on.'
const NO_VOICE = 'The voice is not coming through just now. The page is here to read by eye.'

export type Voice = {
  status: 'off' | 'loading' | 'playing' | 'paused'
  book: Book | null
  section: Section | null // the section the voice is on, or was on before it stopped. Its page keeps its text up until they leave
  lang: LangCode
  lineId: string | null
  notice: string | null
  next: Section | null // the section that is about to open
  ended: boolean // the section's last line has been heard
  slept: boolean // the sleep timer stopped it
  sleep: Sleep
  waiting: number // once it has stopped: how many sections wait for their words
}
const quiet: Voice = { status: 'off', book: null, section: null, lang: 'en-IN', lineId: null, notice: null, next: null, ended: false, slept: false, sleep: awake, waiting: 0 }

let voice = quiet
const listeners = new Set<() => void>()
const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l))
// The selector must return something stable, as with useReader.
export const useVoice = <R,>(pick: (v: Voice) => R): R => useSyncExternalStore(subscribe, () => pick(voice))
export const voiceNow = () => voice

function publish(change: Partial<Voice>) {
  voice = { ...voice, ...change }
  const { status, book, section } = voice
  lockScreen(status === 'off' ? null : { book: book!, section: section!, paused: status === 'paused' }, { play: resume, pause, next: () => skip(1), previous: () => skip(-1) })
  listeners.forEach((l) => l())
}

type Session = {
  clips: ReturnType<typeof newClips>
  readerLang: LangCode
  spoken: number
  misses: number // lines in a row that did not come through
  turn: number // goes up with every line, so a slow reply for an old line is ignored
  loaded: string | null // the line the player is holding, or GAP
  paused: boolean
  ranOn: boolean // a section was finished with "keep reading" on
  timer?: number // waits out a line that did not come
  alarm?: number // the sleep timer, for when nothing is playing
}
const GAP = 'the wait between two sections'
let session: Session | null = null
let player: HTMLAudioElement | undefined

const linesOf = (section: Section) => numberedLines(section)
const lineAfter = (section: Section, lineId: string) => linesOf(section)[linesOf(section).findIndex((l) => l.id === lineId) + 1]
const which = (section: Section, lineId: string): Which => ({ bookId: voice.book!.id, sectionId: section.id, lineId, lang: voice.lang })
// The section the voice will go on to, when it is going to go on.
const onward = () => (getReader().listening.keepOn && voice.sleep.kind !== 'section' ? nextSection(voice.book!, voice.section!.id) : undefined)

function element(): HTMLAudioElement {
  if (player) return player
  const audio = (player = new Audio())
  audio.onended = () => {
    const s = session
    if (!s?.loaded) return
    if (s.loaded === GAP) void openNext(s)
    else lineOver(s, voice.section!, s.loaded, true)
  }
  audio.ontimeupdate = () => {
    if (!session?.loaded || session.loaded === GAP) return
    audio.volume = loudness(voice.sleep, !lineAfter(voice.section!, session.loaded), (audio.duration || 0) - audio.currentTime)
  }
  // A phone call or pulled-out headphones stop the player without asking us, and it may start again the same way.
  audio.onpause = () => {
    if (!session || !audio.paused || audio.ended || voice.status !== 'playing' || !session.loaded) return
    session.paused = true
    publish({ status: 'paused' })
  }
  audio.onplaying = () => {
    if (!session?.loaded || audio.paused || voice.status !== 'paused') return
    session.paused = false
    publish({ status: 'playing' })
  }
  return audio
}

// Stops whatever is sounding or being waited for, before the next thing.
function hush(s: Session) {
  clearTimeout(s.timer)
  if (s.loaded) player!.pause()
  s.loaded = null
}

async function readLine(s: Session, section: Section, lineId: string) {
  const turn = ++s.turn
  const stale = () => s !== session || s.turn !== turn || s.paused
  const audio = player!
  hush(s)
  publish({ status: 'loading', section, lineId, next: null, ended: false })
  const after = lineAfter(section, lineId)
  const beyond = after ? undefined : onward()
  s.clips.keep([which(section, lineId), ...(after ? [which(section, after.id)] : beyond ? [which(beyond, linesOf(beyond)[0].id)] : [])])
  try {
    const clip = await s.clips.get(which(section, lineId))
    if (stale()) return
    audio.src = clip.url
    audio.playbackRate = getReader().listening.rate // a new source goes back to 1, so it is set every time
    audio.volume = loudness(voice.sleep, false, 0)
    s.loaded = lineId
    await audio.play()
    if (stale()) return
    s.spoken += 1
    s.misses = 0
    keepPlace(voice.book!, section, lineId)
    publish({ status: 'playing', notice: null })
    fetchAhead(s)
  } catch (err) {
    if (stale()) return
    if (err instanceof Error && err.name === 'NotAllowedError') {
      s.paused = true
      return publish({ status: 'paused', notice: 'Press play to start the voice.' })
    }
    s.misses += 1
    s.loaded = null
    if (s.misses > 1) {
      publish({ notice: NO_VOICE })
      return finish(s)
    }
    publish({ status: 'playing', notice: SILENT_LINE })
    const words = linesOf(section).find((l) => l.id === lineId)?.text.split(/\s+/).length ?? 8
    s.timer = window.setTimeout(() => lineOver(s, section, lineId, false), Math.min(7000, 1500 + words * 220))
  }
}

// One line ahead and no more. At a section's last line that is the next section's first, and only when the voice will go on.
function fetchAhead(s: Session) {
  const { section, lineId } = voice
  const after = lineAfter(section!, lineId!)
  const beyond = after ? undefined : onward()
  const ahead = after ? which(section!, after.id) : beyond && which(beyond, linesOf(beyond)[0].id)
  if (ahead) s.clips.get(ahead).catch(() => {}) // if this fails, it is tried again when its turn comes
}

// heard: the line was really heard, not waited out in silence.
function lineOver(s: Session, section: Section, lineId: string, heard: boolean) {
  const after = lineAfter(section, lineId)
  const asleep = due(voice.sleep)
  if (after && !asleep) return void readLine(s, section, after.id)
  if (after) {
    keepPlace(voice.book!, section, after.id)
    return finish(s, { slept: true })
  }
  sectionOver(s, heard ? 'heard' : 'silent')
}

// How the last line ended: heard, waited out with no sound, or pressed past on a lock screen or a headphone.
function sectionOver(s: Session, how: 'heard' | 'silent' | 'skipped') {
  const { book, section, sleep } = voice
  // With no sound for its last line, a section was not heard, and no page is turned. It has still ended, so the way on is shown.
  if (how === 'silent') return finish(s, { notice: NO_VOICE, ended: true })
  forgetPlace(book!, section!)
  // Scripture is only read aloud: running on through it asks nothing and marks nothing.
  if (how === 'heard' && getReader().listening.keepOn && book!.kind !== 'scripture') {
    markHeard(book!, section!)
    s.ranOn = true
  }
  publish({ ended: true })
  const next = onward()
  if (due(sleep) || sleep.kind === 'section') return finish(s, { slept: true })
  if (!next) return finish(s)
  turnTo(s, next)
}

// The bar says what comes next while four seconds of silence play. The page turns only with the next line's sound in hand.
function turnTo(s: Session, next: Section) {
  const turn = ++s.turn
  const audio = player!
  hush(s)
  publish({ status: 'playing', next })
  s.clips.get(which(next, linesOf(next)[0].id)).catch(() => {
    if (s !== session || s.turn !== turn) return
    publish({ notice: NO_VOICE })
    finish(s)
  })
  audio.src = wait(NEXT_IN)
  audio.playbackRate = 1
  s.loaded = GAP
  audio.play().catch(() => {
    if (s === session && s.turn === turn && !s.paused) s.timer = window.setTimeout(() => void openNext(s), NEXT_IN * 1000)
  })
}

async function openNext(s: Session) {
  const next = voice.next!
  const first = linesOf(next)[0].id
  const turn = s.turn
  hush(s)
  if (due(voice.sleep)) return finish(s, { slept: true })
  publish({ status: 'loading' })
  try { await s.clips.get(which(next, first)) } catch { return } // turnTo says so
  if (s !== session || s.turn !== turn || s.paused) return
  keepPlace(voice.book!, next, first) // so the new page opens at its first line, not at an old place
  publish({ section: next, lineId: first, next: null, ended: false })
  rename(`${routes.read(voice.book!.id, next.id)}?stage=read`)
  void readLine(s, next, first)
}

function finish(s: Session, how: Partial<Voice> = {}) {
  if (s !== session) return
  session = null
  clearTimeout(s.timer)
  clearTimeout(s.alarm)
  player!.pause()
  player!.volume = 1
  s.clips.close()
  if (s.spoken) showTrace(say(s.spoken === 1 ? 'Read one line aloud' : 'Read {n} lines aloud', { n: s.spoken }), s.clips.steps)
  publish({ status: 'off', lineId: null, next: null, sleep: awake, waiting: s.ranOn ? waitingIn(voice.book!).length : 0, ...how })
  // The text stays up. The address says where they are now, so a reload does not undo it.
  const stage = getReader().progress[voice.book!.id]?.[voice.section!.id]?.stage
  if (stage === afterReading(voice.book!.kind) && onPage() && asked() === 'read') rename(`${routes.read(voice.book!.id, voice.section!.id)}?stage=${stage}`)
}

// ---- what the page, the bar and the lock screen ask for ----

export function playFrom(book: Book, section: Section, lineId: string, lang: LangCode) {
  const audio = element()
  if (!session) {
    audio.src = wake
    audio.play().catch(() => {})
    session = { clips: newClips(), readerLang: getReader().lang, spoken: 0, misses: 0, turn: 0, loaded: null, paused: false, ranOn: false }
  }
  session.paused = false
  session.misses = 0
  publish({ book, section, lang, notice: null, waiting: 0, slept: false })
  void readLine(session, section, lineId)
}

export function pause() {
  const s = session
  if (!s) return
  s.paused = true
  clearTimeout(s.timer)
  player!.pause()
  publish({ status: 'paused' })
}

export function resume() {
  const s = session
  if (!s) return
  s.paused = false
  // A timer that ran out during a pause has nothing left to stop, and pressing play says they are awake.
  if (due(voice.sleep)) {
    clearTimeout(s.alarm)
    publish({ sleep: awake })
  }
  publish({ notice: null })
  if (s.loaded !== GAP && voice.next) return void openNext(s)
  if (s.loaded !== GAP && s.loaded !== voice.lineId) return void readLine(s, voice.section!, voice.lineId!)
  player!.play().then(() => publish({ status: 'playing' }), () => publish({ status: 'paused' }))
}

/** One line on or back, for the buttons on a lock screen or a headphone. */
export function skip(by: 1 | -1) {
  const s = session
  if (!s) return
  const lines = linesOf(voice.section!)
  const at = lines.findIndex((l) => l.id === voice.lineId)
  s.paused = false
  if (voice.next) return void (by > 0 ? openNext(s) : readLine(s, voice.section!, lines[at].id))
  const to = lines[Math.max(0, at + by)]
  if (to) return void readLine(s, voice.section!, to.id)
  hush(s)
  sectionOver(s, 'skipped')
}

export function stop() {
  if (session) finish(session)
}

export function setRate(rate: number) {
  setListening({ rate })
  if (player && session?.loaded !== GAP) player.playbackRate = rate
}

export function setKeepOn(keepOn: boolean) {
  setListening({ keepOn })
  if (!session) return
  if (voice.next && !keepOn) return finish(session) // "stay here", said with the switch
  if (voice.status === 'playing' && !voice.next) fetchAhead(session)
}

export function setSleep(choice: SleepChoice) {
  const s = session
  if (!s) return
  clearTimeout(s.alarm)
  const sleep = sleepFor(choice)
  publish({ sleep })
  if (player && s.loaded !== GAP) player.volume = 1
  // While a line plays, the timer waits for its end. In a pause, or between two sections, there is no line to wait for.
  if (sleep.kind === 'minutes') s.alarm = window.setTimeout(() => {
    if (s.paused || voice.next) finish(s, { slept: true })
  }, sleep.minutes * 60_000)
  if (sleep.kind === 'section' && voice.next) finish(s)
}

// A sentence about the voice is closed first. The count of waiting sections, when there is one, shows after it.
export const dismiss = () => publish(voice.notice ? { notice: null } : { waiting: 0, slept: false })

/** How far the voice is through its line, 0 to 1. Nothing to say between two sections. */
export const progress = () => (session?.loaded && session.loaded !== GAP && player?.duration ? Math.min(1, player.currentTime / player.duration) : null)

// ---- the page it belongs to ----

const asked = () => routeNow().params.get('stage') ?? 'read'
const onPage = () => {
  const { path } = routeNow()
  return path[0] === 'read' && path[1] === voice.book?.id && (path[2] ?? 's1') === voice.section?.id
}

function leave() {
  if (session) finish(session)
  publish(quiet)
}

/** The reader takes this page back, to go on to its next step. True when the voice had it. */
export function release(bookId: string, sectionId: string): boolean {
  if (voice.book?.id !== bookId || voice.section?.id !== sectionId) return false
  leave()
  return true
}

export function openWaiting() {
  const book = voice.book!
  const first = waitingIn(book)[0]
  const here = onPage() && first?.id === voice.section!.id
  leave()
  if (!first) return
  // When its own text is still up, the address already names the question. It is put back first, so back returns to the text.
  if (here) history.replaceState(history.state, '', `#${routes.read(book.id, first.id)}?stage=read`)
  go(`${routes.read(book.id, first.id)}?stage=${afterReading(book.kind)}`)
}

/** A change of the reader's language ends the reading, as does a page that now shows another language than the voice. */
export function readerChose(lang: LangCode) {
  if (session && session.readerLang !== lang) finish(session)
}
export function pageShows(sectionId: string, lang: LangCode) {
  if (session && voice.section?.id === sectionId && voice.lang !== lang) finish(session)
}

addEventListener('hashchange', (e) => {
  if (!voice.book) return
  // Going anywhere else ends the reading. So does asking this page for a later step, which only a real navigation does;
  // the app naming the page more exactly sends a plain event.
  if (!onPage() || (e instanceof HashChangeEvent && asked() !== 'read')) leave()
})
