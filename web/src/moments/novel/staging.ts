// Where each puppet stands and how it holds itself. Angles are in degrees at the joints;
// for an arm, 0 hangs straight down and minus goes forward and up.
import type { Actor, Mood } from './cast'
import { isNamed } from './cast'

export type Pose = { front: readonly [number, number]; back: readonly [number, number]; head: number; lean: number; legs: number; lift: number }
export const poses = {
  hang: { front: [4, -6], back: [-4, -6], head: 16, lean: 6, legs: 3, lift: -26 },
  rest: { front: [10, -42], back: [-16, -30], head: 0, lean: 0, legs: 7, lift: 0 },
  tug: { front: [-64, -46], back: [-104, -30], head: -10, lean: -3, legs: 15, lift: 26 },
  proud: { front: [38, -112], back: [-128, -34], head: -7, lean: -3, legs: 11, lift: 14 },
  bow: { front: [2, -12], back: [-6, -14], head: 15, lean: 5, legs: 4, lift: 0 },
  walk: { front: [-34, -44], back: [28, -36], head: 2, lean: 5, legs: 24, lift: 4 },
  speak: { front: [-72, -54], back: [-12, -34], head: -6, lean: 3, legs: 9, lift: 4 },
  plead: { front: [-66, -58], back: [-80, -50], head: 9, lean: 9, legs: 8, lift: 0 },
  anger: { front: [-138, -16], back: [24, -64], head: -9, lean: 10, legs: 19, lift: 6 },
  listen: { front: [6, -96], back: [-10, -24], head: 7, lean: 1, legs: 6, lift: 0 },
} as const satisfies Record<string, Pose>
export type PoseName = keyof typeof poses

export type Placed = { actor: Actor; x: number; facing: 1 | -1; pose: PoseName; far: boolean }

const middle = 300
const edges: Record<number, number[]> = { 1: [300], 2: [186, 414], 3: [104, 300, 496], 4: [82, 228, 372, 518] }
export const placesFor = (n: number) => edges[n] ?? Array.from({ length: n }, (_, i) => 70 + (460 * i) / (n - 1))
const inward = (x: number, i: number): 1 | -1 => (x < middle || (x === middle && i % 2 === 0) ? 1 : -1)

// Before the story goes on: everyone waits, and the one whose string is pulled comes forward.
export function choosing(cast: Actor[], picked: string | null, tugged: string | null, awake: boolean): Placed[] {
  return cast.map((actor, i) => {
    const x = placesFor(cast.length)[i]
    const pose: PoseName = !awake ? 'hang' : tugged === actor.id ? 'tug' : picked === actor.id ? 'proud' : picked ? 'bow' : 'rest'
    return { actor, x, facing: inward(x, i), pose, far: picked !== null && picked !== actor.id && tugged !== actor.id }
  })
}

// While the story goes on: one beat for each sentence. Whoever the sentence names acts and the others attend.
// When it names nobody, the turn passes along the row.
export function acting(cast: Actor[], sentence: string, beat: number, mood: Mood, over: boolean): Placed[] {
  const named = cast.filter((a) => isNamed(a.name, sentence)).map((a) => a.id)
  const active = named.length && named.length < cast.length ? named : [cast[Math.max(beat, 0) % cast.length].id]
  const near = cast.length > 2 ? 14 : 34 // a full stage has less room to step in
  return cast.map((actor, i) => {
    const home = placesFor(cast.length)[i]
    const facing = inward(home, i)
    if (over) return { actor, x: home, facing, pose: 'rest', far: false }
    if (beat < 0) return { actor, x: home - facing * 60, facing, pose: 'walk', far: false }
    const acts = active.includes(actor.id)
    const says: PoseName = mood === 'storm' ? 'anger' : mood === 'soft' ? 'plead' : 'speak'
    // Every third beat the ones who are not acting turn away, so the row does not look frozen.
    const turnsAway = !acts && beat % 3 === 2
    return { actor, x: home + facing * (acts ? near : -10), facing: turnsAway ? (-facing as 1 | -1) : facing, pose: acts ? says : turnsAway ? 'bow' : 'listen', far: false }
  })
}
