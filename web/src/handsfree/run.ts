// One section from the first line to the next section, by ear and mouth only. Written as one plain sequence:
// read, ask, listen, tell, keep, offer. Everything slow is asked for one step early, while something else is playing.
import { canHearLive, openLive, type Live, type Said } from '../audio/live'
import { wordsIn } from '../audio/words'
import { api, type Spoken } from '../engine/api'
import type { TraceStep } from '../engine/api-types'
import { numberedLines } from '../engine/lines'
import { saysNothing } from '../engine/says-nothing'
import { addAnswer, addThought, finishBook, now, updateSection } from '../engine/store'
import { showTrace } from '../engine/trace'
import { say } from '../engine/words'
import type { Book, LangCode, MarkResult, Section, Stage } from '../engine/types'
import { nextSection } from '../books'
import { mainProof } from '../stages/say/ProofLines'
import { getQuestion } from '../stages/say/questions'
import { outcomeOf, verdicts } from '../stages/say/verdicts'
import { play } from '../ui/sound'
import { commandIn } from './commands'
import { openEar, type EarTurn } from './ear'
import { carry, phrase, type Phrase } from './phrases'
import * as voice from './voice'

export type Turn = 'waiting' | 'app' | 'yours' | 'thinking' | 'paused' | 'over'
export type Scene = {
  turn: Turn
  words: string // the large words: a line, a question, a verdict
  lang: LangCode
  look: 'line' | 'own' | 'proof' // from the book, the app's own, or the line that proves the answer
  heard: { text: string; lang: LangCode } | null // what the reader just said
  saying: Said | null // the same, as it arrives while they are still speaking
  line: number // the line being read, counted from 1
  knots: number // how many things were tied in on the way
  trouble: string | null
}
type Setup = { book: Book; section: Section; lang: LangCode; from: number; resume?: Stage; knots?: number; show: (change: Partial<Scene>) => void; leave: (to: 'page' | 'next', stage: Stage) => void }

class Over extends Error {} // thrown inside the sequence when the reader has left
class NoVoice extends Error {} // Sarvam cannot be reached
class NoMicrophone extends Error {} // refused, missing, or busy in another app
class NoWords extends Error {} // what they said could not be written down

const ANSWER = { pauseMs: 1200, waitMs: 9000 } // people stop to think in the middle of an answer
const SHORT_REPLY = { pauseMs: 700, waitMs: 6000 } // yes or no

export function readHandsFree({ book, section, lang, from, resume = 'read', knots = 0, show, leave }: Setup) {
  const lines = numberedLines(section)
  const clips = new Map<string, Promise<voice.Clip>>()
  const lineSteps: TraceStep[] = []
  let over = false
  let again = false // the reader asked to hear it once more
  let held: (() => void) | null = null // set while paused
  let gate = Promise.resolve()
  let ear: EarTurn | null = null
  let live: Live | null = null
  let stage: Stage = resume
  let retryAt: Stage = resume // where a second try starts: the part that failed, or the one after it once something is saved
  let at = Math.max(0, Math.min(lines.length - 1, from - 1))
  let finishedSpeakingAt = 0 // the reader's last word, for measuring how long the answer took

  const check = () => { if (over) throw new Over() }
  const setStage = (next: Stage) => { stage = retryAt = next; updateSection(book.id, section.id, { stage: next }) }

  // ---- the voice ----
  // Every clip is fetched once and kept until the section is over. A failed one may be tried again.
  function clip(key: string, get: () => Promise<Spoken>, steps?: TraceStep[]): Promise<voice.Clip> {
    const had = clips.get(key)
    if (had) return had
    const made = get().then((spoken) => { steps ? steps.push(...spoken.trace) : showTrace('Read it aloud', spoken.trace); return voice.prepare(spoken) })
    clips.set(key, made)
    made.catch(() => clips.delete(key))
    return made
  }
  const lineLang: LangCode = book.kind === 'language' ? book.language : lang // a story read for its language stays in it
  const lineClip = (id: string) => clip(`line ${id}`, () => api.speakLine(book.id, section.id, id, lineLang), lineSteps)
  const phraseClip = (p: Phrase) => clip(`${p.lang} ${p.text}`, () => api.speakText({ text: p.text.slice(0, 400), lang: p.lang }))
  const soon = (p: Promise<Phrase>) => { p.then(phraseClip).catch(() => {}) } // get it ready, quietly

  async function hear(wanted: () => Promise<voice.Clip>, scene: Partial<Scene>) {
    const ready = await wanted().catch(() => wanted()).catch(() => { throw new NoVoice() })
    await gate
    check()
    if (again) return 'stopped' // asked for again while it was still on its way
    show({ turn: 'app', trouble: null, ...scene })
    const how = await voice.speak(ready, () => {
      if (!finishedSpeakingAt) return
      performance.measure('hands-free: silence before the answer', { start: finishedSpeakingAt, end: performance.now() })
      finishedSpeakingAt = 0
    })
    check()
    return how
  }
  const tell = async (p: Phrase | Promise<Phrase>, scene: Partial<Scene> = {}) => {
    const { text, lang: spokenIn } = await p
    do { again = false; await hear(() => phraseClip({ text, lang: spokenIn }), { words: text, lang: spokenIn, look: 'own', ...scene }) } while (again)
  }

  // ---- the reader's turn ----
  // Asks something and waits for the reply. Returns null when nothing was said, twice.
  async function askAndListen(question: Phrase | Promise<Phrase>, timing: typeof ANSWER, tries = 2): Promise<string | null> {
    const q = await question
    for (let missed = 0; missed < tries;) {
      await tell(q)
      const text = await listen(timing)
      if (again) continue
      const command = text && commandIn(text)
      if (command === 'again') continue
      if (command === 'stop') { hold(); await gate; check(); continue }
      if (text) return text
      if (++missed < tries) await tell(phrase('I did not catch any words. Try once more, a little closer to the phone.', lang))
    }
    return null
  }
  async function listen(timing: typeof ANSWER): Promise<string | null> {
    again = false
    await gate
    check()
    // The voice has finished before the microphone opens, so the app never hears itself.
    let cameLive = false
    const early = canHearLive()
      ? openLive({ book: book.id, section: section.id, lang }, (words) => { if (!over && live === early) { cameLive = true; show({ saying: words }) } })
      : undefined
    live = early ?? null
    ear = await openEar({ ...timing, live: early }).catch(() => { early?.drop(); throw new NoMicrophone() })
    if (over) { ear.cancel(); check() }
    show({ turn: 'yours', heard: null, saying: null })
    play('pluck')
    const heard = await ear.heard
    ear = null
    check()
    if (!heard) { show({ saying: null }); return null } // cancelled, to hear the question again
    finishedSpeakingAt = heard.voice ? heard.lastVoiceAt : 0
    show({ turn: 'thinking' })
    try {
      const { text, trace } = await wordsIn(heard.sound, { voice: heard.voice, early, stoppedAt: heard.stoppedAt, book: book.id, section: section.id, lang })
      check()
      if (trace.length) showTrace('Wrote down what you said', trace)
      if (!text) { show({ saying: null }); return null }
      show({ heard: { text, lang }, saying: cameLive ? { settled: text, open: '' } : null })
      return text.slice(0, 600)
    } catch {
      check()
      show({ saying: null })
      throw new NoWords()
    }
  }
  function tie() {
    knots += 1
    play('knot')
    show({ knots })
  }

  // ---- the parts of the section ----
  async function readAloud(shown: Record<string, string>) {
    while (at < lines.length) {
      const line = lines[at]
      const words = shown[line.id]
      updateSection(book.id, section.id, { lineId: line.id })
      again = false
      const after = lines[at + 1]
      const playing = hear(() => lineClip(line.id), { words: words ?? line.text, lang: words ? lineLang : book.language, look: 'line', line: line.n, heard: null, saying: null })
      lineClip(line.id).then(() => { if (after && !over) lineClip(after.id).catch(() => {}) }, () => {})
      await playing
      if (!again) at += 1
    }
    if (lineSteps.length) showTrace(say('Read {n} lines aloud', { n: lines.length }), lineSteps)
  }

  async function askWhatTheyRemember(shown: Record<string, string>) {
    setStage('say')
    show({ turn: 'thinking' })
    const q = await getQuestion(book.id, section.id, lang).catch(() => null)
    check()
    if (!q) return // no question for this section just now: go on to what they keep
    const page = lines.map((l) => ({ ...l, shown: shown[l.id] ?? l.text, shownLang: shown[l.id] ? lineLang : book.language, original: undefined }))
    const proof = mainProof(page, q.lineIds, q.expected)
    if (proof) lineClip(proof.id).catch(() => {})
    for (const common of ['right', 'partly', 'not_yet'] as const) soon(verdictWords(common))
    soon(phrase('What will you keep from this?', lang))

    const answer = await askAndListen({ text: q.question, lang }, ANSWER)
    let outcome: MarkResult | 'on_page' | 'unreachable' = 'no_answer'
    if (answer) {
      try {
        const reply = await api.mark({ book: book.id, section: section.id, question: q.question, expected: q.expected, lineIds: q.lineIds, answer })
        showTrace('Compared your answer with the text', reply.trace)
        outcome = outcomeOf(reply)
      } catch { outcome = 'unreachable' }
      addAnswer(book.id, section.id, { question: q.question, expected: q.expected, lineIds: q.lineIds, answer, by: 'voice', result: outcome === 'unreachable' || outcome === 'on_page' ? 'unsure' : outcome, at: now() })
      retryAt = 'keep' // their answer is saved, so it is not asked for twice
      check()
      tie()
    }
    await tell(verdictWords(outcome))
    if (proof) do { again = false; await hear(() => lineClip(proof.id), { words: proof.shown, lang: proof.shownLang, look: 'proof', heard: null, saying: null }) } while (again)
  }
  const verdictWords = (outcome: MarkResult | 'on_page' | 'unreachable') =>
    phrase(outcome === 'not_yet' ? 'Not quite. Listen to this line again.' : verdicts[outcome].words, lang)

  // A verse has no right answer. The reader says how they read it, and that is all.
  async function askHowTheyReadIt() {
    const verse = section.moment?.verse
    if (!verse) return
    setStage('see')
    soon(phrase('What will you keep from this?', lang))
    const view = await askAndListen(phrase(verse.ask, lang), ANSWER)
    if (!view) return
    addThought({ bookId: book.id, sectionId: section.id, lineId: verse.lineIds[0], kind: 'view', text: view, lang, by: 'voice' })
    retryAt = 'keep'
    tie()
  }

  async function askWhatTheyKeep() {
    setStage('keep')
    for (const coming of [phrase('Your line is tied in.', lang), goOn(), phrase('Your place is kept', lang)]) soon(coming)
    const kept = await askAndListen(phrase('What will you keep from this?', lang), ANSWER, 1)
    if (!kept || commandIn(kept) === 'no') return
    addThought({ bookId: book.id, sectionId: section.id, kind: 'keep', text: kept, lang, by: 'voice' })
    retryAt = 'done'
    tie()
    // The companion thinks of its reply while the knot is being tied. If it takes too long, the reading goes on without it.
    const reply = api.reflect({ book: book.id, section: section.id, lang, thought: kept })
      .then((r) => { showTrace('Answered what you kept', r.trace); void phraseClip({ text: r.reply, lang }).catch(() => {}); return r })
      .catch(() => null)
    await tell(phrase('Your line is tied in.', lang))
    show({ turn: 'thinking' })
    const back = await Promise.race([reply, new Promise<null>((r) => setTimeout(r, 3500, null))])
    check()
    if (!back?.reply.trim()) return
    const more = await askAndListen({ text: back.reply, lang }, ANSWER, 1)
    if (!more) return
    if (commandIn(more) || saysNothing(more)) return tell(phrase('That is all right. Your first line is tied in.', lang)) // answered, not kept
    addThought({ bookId: book.id, sectionId: section.id, lineId: back.lineId ?? undefined, kind: 'note', text: more, lang, by: 'voice' })
    tie()
  }

  const goOn = () => phrase('Shall we go on to the next part?', lang)
  async function offerNext() {
    stage = retryAt = 'done'
    updateSection(book.id, section.id, { stage: 'done', doneAt: now() })
    const next = nextSection(book, section.id)
    if (!next) {
      finishBook(book.id)
      await tell(phrase('That was the last part. The book is finished, and its cloth is woven.', lang))
      return finish('page')
    }
    const reply = await askAndListen(goOn(), SHORT_REPLY, 1)
    if (reply && commandIn(reply, 5) === 'yes') return finish('next')
    await tell(phrase('Your place is kept', lang))
    finish('page')
  }

  function finish(to: 'page' | 'next') {
    if (over) return
    if (stage === 'read') updateSection(book.id, section.id, { stage, lineId: lines[Math.min(at, lines.length - 1)].id }) // the page opens at this line
    end()
    leave(to, stage)
  }
  function end() {
    over = true
    held?.()
    voice.stop()
    ear?.cancel()
    live?.drop()
    for (const made of clips.values()) made.then((c) => URL.revokeObjectURL(c.url), () => {})
  }

  async function run() {
    try {
      if (stage === 'read') updateSection(book.id, section.id, { stage: 'read' })
      if (book.kind !== 'children' && book.kind !== 'scripture') void getQuestion(book.id, section.id, lang).then((q) => { if (!over) soon(Promise.resolve({ text: q.question, lang })) }, () => {})
      const translated = lineLang !== book.language
      const [shown] = await Promise.all([translated ? api.translate(book.id, section.id, lineLang).then((r) => r.lines, () => ({})) : {}, stage === 'read' ? lineClip(lines[at].id).catch(() => {}) : undefined])
      check()
      if (stage === 'read') await readAloud(shown)
      // A child's voice is never recorded, so a children's book ends here and the grown-up takes over on the page.
      if (book.kind === 'children') { await tell(phrase('That is the end of this part.', lang)); stage = 'say'; return finish('page') }
      if (stage !== 'keep' && stage !== 'done') {
        if (book.kind === 'scripture') await askHowTheyReadIt()
        else await askWhatTheyRemember(shown)
      }
      if (stage !== 'done') await askWhatTheyKeep()
      await offerNext()
    } catch (err) {
      if (over || err instanceof Over) return
      await giveUp(err)
    }
  }

  // Something this cannot do without is missing. Say why, aloud and on the screen, and stay there: the reader chooses
  // whether to try again or go to the page.
  async function giveUp(err: unknown) {
    const noVoice = err instanceof NoVoice
    const why = err instanceof NoMicrophone ? 'I cannot use the microphone. Allow it for this page and try again, or read on the page.'
      : err instanceof NoWords ? 'I could not write down what you said just now. You can try again, or read on the page.'
      : 'I cannot reach the voice just now. You can try again, or read on the page.'
    const p = await phrase(why, lang)
    if (over) return
    voice.stop()
    show({ turn: 'over', words: p.text, lang: p.lang, look: 'own', trouble: p.text, heard: null, saying: null })
    if (noVoice) await voice.sayWithThePhone(p.text, p.lang)
    else await phraseClip(p).then((c) => (over ? undefined : voice.speak(c))).catch(() => voice.sayWithThePhone(p.text, p.lang))
  }

  function hold() {
    if (held) return
    gate = new Promise((open) => { held = () => { held = null; open() } })
    voice.pause()
    show({ turn: 'paused' })
  }

  return {
    run,
    end,
    noMicrophone: () => giveUp(new NoMicrophone()),
    level: () => (ear ? ear.level() : voice.level()), // whoever is speaking now
    leave: () => finish('page'),
    place: () => ({ from: Math.min(at, lines.length - 1) + 1, resume: retryAt, knots }), // where a second try would start
    // The one big tap: pause while the app speaks, carry on when paused, "I have finished" while the reader speaks.
    tap(turn: Turn) {
      if (ear) return ear.finish()
      if (!held) return hold()
      held()
      show({ turn })
      voice.carryOn()
    },
    // Once more from the start of this line or question. In the first moment of a line, the one before it.
    repeat() {
      again = true
      if (stage === 'read' && voice.secondsIn() < 1.2 && at > 0) at -= 1
      held?.()
      ear?.cancel()
      voice.stop()
    },
  }
}
export type HandsFreeRun = ReturnType<typeof readHandsFree>
