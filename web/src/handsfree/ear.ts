// One turn for the reader: the microphone opens, waits for a voice, and closes when the voice has stopped.
// Nobody has to press anything. Whoever opens the turn may also listen live, for the words as they come.
import type { Live } from '../audio/live'
import { startRecording } from '../audio/recorder'

const LONGEST_MS = 28_000 // Saaras takes 30 seconds at a time
const EVERY_MS = 50

export type Heard = { sound: Blob; voice: boolean; lastVoiceAt: number; stoppedAt: number } // stoppedAt: their last word, or their tap
export type EarTurn = { level: () => number; finish: () => void; cancel: () => void; heard: Promise<Heard | null> }

// pauseMs: how long a silence means "I have finished". waitMs: how long to wait for the first word.
export async function openEar({ pauseMs, waitMs, live }: { pauseMs: number; waitMs: number; live?: Live }): Promise<EarTurn> {
  const recording = await startRecording(LONGEST_MS, live)
  const openedAt = performance.now()
  let tappedAt = 0

  const watch = window.setInterval(() => {
    const { spoken, lastAt } = recording.voice()
    if (performance.now() - (spoken ? lastAt : openedAt) > (spoken ? pauseMs : waitMs)) recording.stop()
  }, EVERY_MS)

  const heard = recording.done.then((sound) => {
    clearInterval(watch)
    const { spoken: voice, lastAt: lastVoiceAt } = recording.voice()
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
