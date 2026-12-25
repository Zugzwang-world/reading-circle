// One turn for the reader: the microphone opens, waits for a voice, and closes when the voice has stopped.
// Nobody has to press anything. Whoever opens the turn may also listen live, for the words as they come.
import type { Live } from '../audio/live'
import { startRecording } from '../audio/recorder'

const LONGEST_MS = 28_000 // Saaras takes 30 seconds at a time
const EVERY_MS = 50
const VOICE = 0.16 // the quietest level that counts as speaking, on the recorder's scale of 0 to 1
const ABOVE_ROOM = 0.13 // and how far it must stand out from the noise of the room
const LOUDEST_ROOM = 0.45
const SURE_AFTER_MS = 150 // a dropped spoon is shorter than this, a word is not

export type Heard = { sound: Blob; voice: boolean; lastVoiceAt: number; stoppedAt: number } // stoppedAt: their last word, or their tap
export type EarTurn = { level: () => number; finish: () => void; cancel: () => void; heard: Promise<Heard | null> }

// pauseMs: how long a silence means "I have finished". waitMs: how long to wait for the first word.
export async function openEar({ pauseMs, waitMs, live }: { pauseMs: number; waitMs: number; live?: Live }): Promise<EarTurn> {
  const recording = await startRecording(LONGEST_MS, live)
  const openedAt = performance.now()
  let room = LOUDEST_ROOM // the noise of the room: drops at once to any quiet moment, creeps up slowly
  let voicedMs = 0
  let voice = false
  let lastVoiceAt = openedAt
  let tappedAt = 0

  const watch = window.setInterval(() => {
    const now = performance.now()
    const level = recording.level()
    room = Math.min(LOUDEST_ROOM, level < room ? level : room + 0.001)
    const speaking = level > Math.max(VOICE, Math.min(room, LOUDEST_ROOM - ABOVE_ROOM) + ABOVE_ROOM)
    voicedMs = speaking ? voicedMs + EVERY_MS : Math.max(0, voicedMs - EVERY_MS / 2)
    if (voicedMs >= SURE_AFTER_MS) voice = true
    if (speaking) lastVoiceAt = now
    if (voice ? now - lastVoiceAt > pauseMs : now - openedAt > waitMs) recording.stop()
  }, EVERY_MS)

  const heard = recording.done.then((sound) => {
    clearInterval(watch)
    return sound && { sound, voice, lastVoiceAt, stoppedAt: tappedAt || (voice ? lastVoiceAt : performance.now()) }
  })
  const finish = () => { tappedAt = performance.now(); recording.stop() }
  return { level: recording.level, finish, cancel: recording.cancel, heard }
}

// Asked for in the first tap, while the reader still has the phone in their hand. Nothing is kept.
export async function askForMicrophone() {
  const trial = await startRecording(1000)
  trial.cancel()
  await trial.done
}
