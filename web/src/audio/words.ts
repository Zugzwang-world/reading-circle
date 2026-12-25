// The words in a recording, or none. Everyone who listens to a reader comes through here, so silence is treated the same everywhere.
// Saaras makes words out of silence: "Yes", or the book's own names when they are sent along as hints. So before its words
// are believed, somebody has to have spoken: by the loudness on this device, and by its own live service when that was listening.
import { api } from '../engine/api'
import type { LangCode } from '../engine/types'
import type { TraceStep } from '../engine/api-types'
import type { Live } from './live'

type About = { voice: boolean; early?: Live; stoppedAt?: number; book?: string; section?: string; lang: LangCode }
export type Words = { text: string; trace: TraceStep[] }

const nothing: Words = { text: '', trace: [] }
const FEWEST = 3 // words, before we believe somebody spoke whom the device or the live service did not hear

export async function wordsIn(sound: Blob, { voice, early, stoppedAt = performance.now(), book, section, lang }: About): Promise<Words> {
  // The words that came while they spoke, if they all came. If not, the recording is sent as a whole.
  const quick = await early?.finish(stoppedAt)
  if (quick) return { text: quick.text.trim(), trace: [quick.step] }
  const unheard = early?.heardNothing() ?? false
  if (!voice && unheard) return nothing
  const sure = voice && !unheard
  try {
    const reply = await api.listen(sound, { book: sure ? book : undefined, section, lang })
    const text = reply.text.trim()
    return sure || text.split(/\s+/).length >= FEWEST ? { text, trace: reply.trace } : nothing
  } catch (err) {
    // Saaras heard nothing in it, so sending the same recording again would not help.
    if (err instanceof Error && /hear any words|was empty/.test(err.message)) return nothing
    throw err
  }
}
