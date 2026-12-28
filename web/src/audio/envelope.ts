// How loud a sound is at each moment, and how much of the talking is over by then. It is worked out from the file
// itself, so the player is never passed through an AudioContext, which on a phone can leave it silent.
import { soundOf } from './wav'

const FRAME = 960 // samples: 40 ms at 24 kHz

export type Envelope = { level: (seconds: number) => number; said: (seconds: number) => number }

export async function envelopeOf(sound: Blob): Promise<Envelope> {
  const samples = await soundOf(sound)
  const loud = Array.from({ length: Math.ceil(samples.length / FRAME) }, (_, i) => {
    const frame = samples.subarray(i * FRAME, (i + 1) * FRAME)
    return Math.sqrt(frame.reduce((sum, s) => sum + s * s, 0) / frame.length)
  })
  const peak = [...loud].sort((a, b) => a - b)[Math.floor(loud.length * 0.95)] || 1
  // Pauses are not counted, so the words do not run on ahead while the voice draws breath.
  let talked = 0
  const before = loud.map((l) => (talked += l > peak * 0.12 ? 1 : 0))
  const at = (seconds: number) => Math.max(0, Math.min(loud.length - 1, Math.floor((seconds * 24_000) / FRAME)))
  return { level: (s) => Math.min(1, loud[at(s)] / peak) || 0, said: (s) => (talked ? before[at(s)] / talked : 0) }
}
