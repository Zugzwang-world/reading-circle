// One talk with the host, from the tap to the end. It runs straight between this page and Sarvam's Voice Agents, through
// Sarvam's own package, which is fetched at the first talk. A plain object: it tells what happens, and a screen can be
// drawn from that alone.
import type { ConversationAgent } from '@sarvam/voice-agents-sdk/browser'
import type { HostReadyReply } from '../../../engine/api-types'
import { PASS_HEADER } from '../../../engine/host'
import { languageOf } from '../../../engine/languages'
import type { LangCode } from '../../../engine/types'
import { noteTimers, quiet } from './packageHabits'
import { NoMicrophone, openPhoneAudio, SOUND_RATE } from './phoneAudio'
import { begunNow, cutInAt, heardFrom, hostBreath, isPause, isQuestion, joined, leftToSay, noRoomFor, placeReached, readerVoice, secondsSince, stageAt, TIMES, type Began, type Times } from './talkRules'

export type Ready = Extract<HostReadyReply, { ready: true }>
export type TalkAbout = { ready: Ready; lang: LangCode; bookId: string }
export type Turn = 'host' | 'listening' | 'reader'
export type EndedBy = 'host' | 'reader' | 'time'
export type Failed = 'no-mic' | 'refused' | 'used-up' | 'unheard' | 'lost'

/** place: which of ready.points the talk is at, from 0. It only goes forward. */
export type TalkEvent =
  | { type: 'opening' }
  | { type: 'host'; words: string; place: number } // the host is speaking. Sent again as its words come
  | { type: 'listening'; place: number }
  | { type: 'reader'; place: number } // the reader is speaking
  | { type: 'said'; words: string; place: number; answer: string } // words: what just came. answer: all they have said at that place
  | { type: 'winding-down' }
  | { type: 'loud'; host: number; reader: number } // 0 to 1, many times a second
  | { type: 'ended'; by: EndedBy }
  | { type: 'failed'; why: Failed }

/** finish: the reader has had enough. stop: the screen is gone, and nothing more is told. */
export type Talk = { finish: () => void; stop: () => void }

type Config = ConstructorParameters<typeof ConversationAgent>[0]['config']

const EVERY = 60 // ms between two looks at how things stand
const HOST_GAP = 600 // ms: a shorter silence is still the host's turn
const WORDS_LEAD = 1500 // ms the host's words may run ahead of its voice
const FIRST_WORDS = 1200 // ms of a turn that are always heard
const READER_HOLD = 800 // ms the turn stays with a reader who has cut in, until their loudness says the same

/** Call this straight from the tap: the microphone and the sound of a phone can only be opened there. */
export function startTalk({ ready, lang }: TalkAbout, on: (event: TalkEvent) => void, times: Times = TIMES): Talk {
  const audio = openPhoneAudio(() => end(answered() ? { type: 'ended', by: 'reader' } : { type: 'failed', why: 'no-mic' }))
  const sarvam = import('@sarvam/voice-agents-sdk/browser')
  sarvam.catch(() => {}) // looked at after the microphone

  let over = false
  let agent: ConversationAgent | undefined
  let starting: Promise<void> | undefined
  let habits: ReturnType<typeof quiet> | undefined
  const timers: number[] = [] // the package's own

  let began: Began | undefined // when the line opened: Sarvam counts from there
  let looking: number | undefined, unheard: number | undefined, cut: number | undefined
  let heard = false // the host has been heard
  let goodbye = false // Sarvam has ended the talk, and the host's last words may still be playing
  let winding = false

  const voice = readerVoice()
  const breath = hostBreath()
  let turn: Turn | null = null
  let hostUntil = 0, readerUntil = 0
  let quietSince = performance.now()
  let readerSpokeLast = false

  // The host's turn as it is now. open: words and sound that come still belong to it.
  let words = '', open = false, sounded = false, unworded = false
  let place = 0, placeBefore = 0, turnBegan = 0
  let hostSpoke = false // since the reader was last heard
  let anew = false // what the reader says now begins a new sentence: the host has spoken in between
  let cutIn: number | null = null // the place the reader was still on when they cut the host off
  const answers: string[] = []
  const answered = () => answers.some(Boolean)

  function newTurn(now: number) {
    words = ''
    placeBefore = place
    turnBegan = now
    cutIn = null
    hostSpoke = true
  }

  const tell = () => {
    if (turn === 'host') on({ type: 'host', words, place })
    else if (turn) on({ type: turn, place })
  }

  function take(next: Turn, now: number) {
    if (next === turn) return
    if (next === 'host') {
      readerSpokeLast = false
      if (!open) newTurn(now)
    } else {
      if (sounded) open = sounded = false
      if (next === 'reader') {
        readerSpokeLast = true
        anew ||= hostSpoke
        hostSpoke = false
      }
    }
    turn = next
    tell()
  }

  function hostSaid(content: string) {
    if (!content.trim()) return
    const now = performance.now()
    if (!open) newTurn(unworded ? turnBegan : now) // words that follow their sound: the turn began with the sound
    words = joined(words, content.trim())
    // Words that come when their sound is already over belong to nothing that follows.
    const late = unworded && !audio.hostLeft()
    open = !late
    unworded = false
    place = placeReached(words, ready.points, place)
    readerSpokeLast = false
    if (late) {
      on({ type: 'host', words, place })
      if (turn !== 'host') tell() // whose turn it is has not changed
      return
    }
    hostUntil = Math.max(hostUntil, now + (audio.hostLeft() ? HOST_GAP : WORDS_LEAD)) // with no sound yet, wait for it
    if (turn === 'host') tell()
    else take('host', now)
  }

  function readerSaid(content: string) {
    // Their words can arrive when the host has already gone on. If it has only just begun, they answer the place before.
    const behind = turn === 'host'
    const at = cutIn ?? (behind ? cutInAt(turnBegan, performance.now(), placeBefore) : null) ?? place
    const answer = heardFrom(answers, at, content, anew)
    if (!answer) return
    anew = false
    if (!behind) {
      open = sounded = unworded = false
      readerSpokeLast = true
    }
    on({ type: 'said', words: content.trim(), place: at, answer })
  }

  // The package has already silenced the host.
  function cutOff() {
    const now = performance.now()
    if (turn === 'host') cutIn = cutInAt(turnBegan, now, placeBefore)
    open = sounded = unworded = false
    hostUntil = 0
    readerUntil = now + READER_HOLD
    take('reader', now)
  }

  // Timers are slowed down in a page that is not in front, and stop in a phone that sleeps, so the clock is read as well.
  function checkTime() {
    if (over || !began) return
    const stage = stageAt(secondsSince(began), times)
    if (stage === 'over') return end({ type: 'ended', by: 'time' })
    if (stage === 'winding' && !winding) {
      winding = true
      on({ type: 'winding-down' })
    }
  }

  function look() {
    checkTime()
    if (over) return
    const now = performance.now()
    const reader = audio.readerLoud(), host = audio.hostLoud()
    const breathing = breath(host, now)
    on({ type: 'loud', host, reader })
    if (!heard && audio.hostSounds()) {
      heard = true
      clearTimeout(unheard)
    }
    if (audio.hostLeft()) {
      hostUntil = Math.max(hostUntil, now + HOST_GAP)
      if (open) sounded = true
      else unworded = true
    }
    const speaking = voice(reader, now)
    // Until the host has been heard the talk has not begun, whatever the microphone picks up.
    if (now < hostUntil) take('host', now)
    else if (heard) take(speaking || now < readerUntil ? 'reader' : 'listening', now)
    if (now < hostUntil || speaking) quietSince = now

    if (goodbye && now >= hostUntil) end({ type: 'ended', by: 'host' })
    else if (winding && isPause(now - quietSince, readerSpokeLast, isQuestion(words))) end({ type: 'ended', by: 'time' })
    else if (winding && turn === 'host' && breathing && now - turnBegan > FIRST_WORDS && noRoomFor(secondsSince(began!), leftToSay(words, now - turnBegan, audio.hostLeft()), times)) end({ type: 'ended', by: 'time' })
  }

  function lineOpen() {
    if (over) return
    began = begunNow()
    clearTimeout(unheard)
    if (!heard) unheard = window.setTimeout(() => end({ type: 'failed', why: 'unheard' }), times.unheard * 1000)
    cut = window.setTimeout(() => end({ type: 'ended', by: 'time' }), times.cutOff * 1000)
  }

  // Nothing is tried twice: each try costs.
  function lineClosed() {
    if (over || goodbye) return
    if (!answered()) return end({ type: 'failed', why: 'lost' })
    end({ type: 'ended', by: winding ? 'time' : 'host' })
  }

  // A page that is put away or left takes the microphone with it, so the talk is over.
  const finish = () => end({ type: 'ended', by: 'reader' })
  const putAway = () => { if (document.hidden) finish() }

  function end(event?: TalkEvent) {
    if (over) return
    over = true
    clearInterval(looking)
    clearTimeout(unheard)
    clearTimeout(cut)
    document.removeEventListener('visibilitychange', putAway)
    removeEventListener('pagehide', finish)
    void audio.stop() // the microphone goes at once, whatever else takes time
    void hangUp()
    if (!event) return
    on({ type: 'loud', host: 0, reader: 0 })
    on(event)
  }

  async function hangUp() {
    // While the package is still asking for the address there is no line to close yet, only one to come.
    await starting
    await agent?.stop().catch(() => {})
    setTimeout(() => timers.forEach((id) => clearInterval(id)))
    habits?.done()
  }

  async function begin() {
    await audio.opened
    if (over) return
    // Only now, with a microphone, is anything asked of the server.
    unheard = window.setTimeout(() => end({ type: 'failed', why: 'refused' }), times.opening * 1000)
    document.addEventListener('visibilitychange', putAway)
    addEventListener('pagehide', finish)
    if (document.hidden) return finish()
    looking = window.setInterval(look, EVERY)
    const { ConversationAgent, InteractionType, RateLimitError } = await sarvam
    if (over) return
    habits = quiet()
    agent = new ConversationAgent({
      apiKey: '', // the key stays on our server
      baseUrl: '/api/host-open?of=',
      customHeaders: { [PASS_HEADER]: ready.pass },
      config: {
        org_id: '-', workspace_id: '-', app_id: '-', // the server knows which agent it is
        user_identifier: crypto.randomUUID(), // a new one every time: nothing about the reader
        user_identifier_type: 'custom',
        interaction_type: InteractionType.CALL,
        input_sample_rate: SOUND_RATE,
        output_sample_rate: SOUND_RATE,
        agent_variables: ready.tell,
        initial_language_name: languageOf(lang).english as Config['initial_language_name'],
        initial_bot_message: ready.hello,
      },
      audioInterface: { ...audio, start: (input) => { noteTimers(timers); return audio.start(input) } },
      transcriptCallback: async ({ role, content }) => {
        if (over) return
        if (`${role}` === 'bot') hostSaid(content)
        else readerSaid(content)
      },
      eventCallback: async ({ type }) => { if (!over && `${type}` === 'server.event.user_interrupt') cutOff() },
      endCallback: async () => { if (!over) goodbye = true },
      telemetryCallback: ({ name }) => {
        if (name === 'signed_url_received' && over) habits?.refuseAddress()
        else if (name === 'ws_connected') lineOpen()
        else if (name === 'ws_disconnected') lineClosed()
      },
    })
    starting = agent.start().catch((err) => end({ type: 'failed', why: err instanceof RateLimitError ? 'used-up' : 'refused' }))
  }

  on({ type: 'opening' })
  begin().catch((err) => end({ type: 'failed', why: err instanceof NoMicrophone ? 'no-mic' : 'refused' }))

  return { finish, stop: () => end() }
}
