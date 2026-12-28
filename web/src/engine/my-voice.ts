// The copies of their own voice that this phone had made at Sarvam, and the way to take them back. A copy belongs to
// one note. What Sarvam still has stays on the list, so that nothing is said to be gone before it is.
import { api } from './api'
import { change, getTogether, today, useTogether, type MyCopy, type Note } from './together'
import type { VoiceCopy } from './api-types'
import { readSeal } from './voice-seal'

const MOST = 3

export const myCopies = (): MyCopy[] => getTogether().voices
export const useMyCopies = (): MyCopy[] => useTogether((k) => k.voices)

/** Remembers a copy just made. A phone keeps three: the oldest beyond that is taken back. */
export async function keepCopy(copy: VoiceCopy, noteId?: string): Promise<void> {
  const voices = [...myCopies().filter((c) => c.voice !== copy.voice), { ...copy, noteId, at: Date.now() }]
  change({ voices })
  await giveBack(voices.slice(0, -MOST))
}

// Asks for these copies to be deleted, and forgets those that are gone, with the seals that led to them.
async function giveBack(copies: VoiceCopy[]): Promise<string[]> {
  if (!copies.length) return []
  const asked = copies.map(({ voice, until, mine }) => ({ voice, until, mine }))
  const left = await api.takeVoiceBack(asked).then((reply) => reply.left, () => asked.map((c) => c.voice))
  const gone = new Set(asked.map((c) => c.voice).filter((voice) => !left.includes(voice)))
  const without = <N extends Note>(note: N): N => {
    if (!gone.has(readSeal(note.voice)?.voice ?? '')) return note
    const { voice: _, ...rest } = note
    return rest as N
  }
  const { voices, sent, arrived } = getTogether()
  change({ voices: voices.filter((c) => !gone.has(c.voice)), sent: sent.map(without), arrived: arrived.map(without) })
  return left
}

/** Takes back every copy of this phone. done: all of them are gone. Otherwise what is left can be tried again. */
export async function takeBack(): Promise<{ done: boolean }> {
  return { done: (await giveBack(myCopies())).length === 0 }
}

/** Whether a note can be heard in its writer's voice: on, over (its days have ended), or none. */
export function sealed(noteId: string): 'on' | 'over' | 'none' {
  const { sent, arrived } = getTogether()
  const read = readSeal([...sent, ...arrived].find((n) => n.id === noteId && n.voice)?.voice)
  return !read ? 'none' : today() > read.until ? 'over' : 'on'
}

/** For a note whose writer has taken the voice back: it is read from then on. */
export function forgetSeal(noteId: string): void {
  const without = <N extends Note & { id: string }>(note: N): N => {
    if (note.id !== noteId || !note.voice) return note
    const { voice: _, ...rest } = note
    return rest as N
  }
  const { sent, arrived } = getTogether()
  change({ sent: sent.map(without), arrived: arrived.map(without) })
}
