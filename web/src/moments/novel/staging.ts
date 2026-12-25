// Where each puppet stands and how it holds itself. Angles are in degrees at the joints;
// for an arm, 0 hangs straight down and minus goes forward and up.
import type { Actor, Mood } from './cast'
import { isNamed } from './cast'
import { floorIn, gestureIn, goesOn, heldIn, withoutSpeech, type Floor, type Held } from './gestures'
import { lightIn, type Light } from './light'
import type { Place } from './places'

// stride swings the legs apart, sit brings them both forward, and drop lowers the hips toward the floor (1 is all the way).
export type Pose = { front: readonly [number, number]; back: readonly [number, number]; head: number; lean: number; legs: number; lift: number; sit?: number; drop?: number }
export const poses = {
  hang: { front: [4, -6], back: [-4, -6], head: 16, lean: 6, legs: 3, lift: -26 },
  rest: { front: [10, -42], back: [-16, -30], head: 0, lean: 0, legs: 7, lift: 0 },
  tug: { front: [-64, -46], back: [-104, -30], head: -10, lean: -3, legs: 15, lift: 26 },
  proud: { front: [38, -112], back: [-128, -34], head: -7, lean: -3, legs: 11, lift: 14 },
  bow: { front: [2, -12], back: [-6, -14], head: 15, lean: 5, legs: 4, lift: 0 },
  walk: { front: [-34, -44], back: [28, -36], head: 2, lean: 5, legs: 24, lift: 4 },
  leave: { front: [-28, -52], back: [36, -30], head: 8, lean: 7, legs: 26, lift: 4 },
  run: { front: [-78, -84], back: [66, -78], head: -5, lean: 19, legs: 42, lift: 16 },
  speak: { front: [-72, -54], back: [-12, -34], head: -6, lean: 3, legs: 9, lift: 4 },
  plead: { front: [-66, -58], back: [-80, -50], head: 9, lean: 9, legs: 8, lift: 0 },
  anger: { front: [-138, -16], back: [24, -64], head: -9, lean: 10, legs: 19, lift: 6 },
  strike: { front: [-112, -8], back: [58, -72], head: -4, lean: 17, legs: 27, lift: 4 },
  turn: { front: [10, -18], back: [-8, -16], head: 22, lean: 4, legs: 5, lift: 0 },
  weep: { front: [-46, -122], back: [-38, -128], head: 24, lean: 10, legs: 4, lift: -4 },
  greet: { front: [-58, -92], back: [-50, -98], head: 16, lean: 30, legs: 6, lift: -2 },
  laugh: { front: [34, -118], back: [-36, -104], head: -22, lean: -10, legs: 12, lift: 12 },
  sit: { front: [-24, -58], back: [-34, -44], head: 4, lean: -3, legs: 5, lift: 0, sit: 82, drop: 0.86 },
  point: { front: [-102, -4], back: [14, -52], head: -11, lean: 2, legs: 12, lift: 4 },
  reach: { front: [-82, -10], back: [-34, -34], head: -2, lean: 9, legs: 17, lift: 2 },
  shelter: { front: [-34, -112], back: [-14, -30], head: 0, lean: 2, legs: 14, lift: 0 },
  listen: { front: [6, -96], back: [-10, -24], head: 7, lean: 1, legs: 6, lift: 0 },
} as const satisfies Record<string, Pose>
export type PoseName = keyof typeof poses

export type Placed = { actor: Actor; x: number; facing: 1 | -1; pose: PoseName; far: boolean; holds?: Held; seat?: 'log' | 'bed'; away?: boolean }
export type Scene = { placed: Placed[]; floor?: Floor; rolled: number; light?: Light; focus: number; beat: number }

const middle = 300
const edges: Record<number, number[]> = { 1: [300], 2: [186, 414], 3: [104, 300, 496], 4: [82, 228, 372, 518] }
export const placesFor = (n: number) => edges[n] ?? Array.from({ length: n }, (_, i) => 70 + (460 * i) / (n - 1))
const inward = (x: number, i: number): 1 | -1 => (x < middle || (x === middle && i % 2 === 0) ? 1 : -1)

const seatOf = (place: Place, id: string) => (place.seat?.who === id ? place.seat.on : undefined)

// Before the story goes on: everyone waits, and the one whose string is pulled comes forward.
export function choosing(cast: Actor[], picked: string | null, tugged: string | null, awake: boolean, place: Place): Scene {
  const homes = placesFor(cast.length)
  const placed = cast.map((actor, i): Placed => {
    const x = homes[i]
    const pose: PoseName = !awake ? 'hang' : tugged === actor.id ? 'tug' : picked === actor.id ? 'proud' : picked ? 'bow' : 'rest'
    return { actor, x, facing: inward(x, i), pose, far: picked !== null && picked !== actor.id && tugged !== actor.id, seat: seatOf(place, actor.id) }
  })
  const forward = placed.find((p) => p.actor.id === (tugged ?? picked))
  return { placed, floor: place.log ? 'log' : undefined, rolled: 0, focus: forward?.x ?? middle, beat: 0 }
}

// Who a sentence is about: the first person it names, or whoever acted last when it goes on with "he" or "she".
// When it names nobody, the turn passes along the row.
function actorOf(cast: Actor[], sentence: string, beat: number, last: number): { who: number; sure: boolean } {
  const at = (name: string) => { const whole = sentence.indexOf(name); return whole >= 0 ? whole : sentence.indexOf(name.split(/\s+/).at(-1) ?? name) }
  const named = cast.map((a, i) => ({ i, at: isNamed(a.name, sentence) ? at(a.name) : -1 })).filter((n) => n.at >= 0).sort((a, b) => a.at - b.at)
  if (named[0]) return { who: named[0].i, sure: true }
  return last >= 0 && goesOn(sentence) ? { who: last, sure: true } : { who: beat % cast.length, sure: false }
}

// While the story goes on: one beat for each sentence. The scene is worked out from the first sentence up to this one,
// so whoever has left stays gone until they are named again, and the light stays as the words last left it.
export function acting(cast: Actor[], sentences: string[], beat: number, mood: Mood, place: Place): Scene {
  const homes = placesFor(cast.length)
  const step = cast.length > 2 ? 18 : 40 // a full stage has less room to step in
  if (beat < 0) return { placed: cast.map((actor, i) => ({ actor, x: homes[i] - inward(homes[i], i) * 60, facing: inward(homes[i], i), pose: 'walk', far: false, seat: seatOf(place, actor.id) })), floor: place.log ? 'log' : undefined, rolled: 0, focus: middle, beat: 0 }

  const gone = new Set<number>()
  let light: Light | undefined, floor: Floor | undefined = place.log ? 'log' : undefined
  let rolled = 0, acts = -1, pose: PoseName = 'speak', holds: Held | undefined
  sentences.slice(0, beat + 1).forEach((sentence, n) => {
    if (pose === 'leave' && acts >= 0 && gone.size < cast.length - 1) gone.add(acts)
    const told = withoutSpeech(sentence)
    const { who, sure } = actorOf(cast, told, n, acts)
    acts = who
    gone.delete(acts)
    light = lightIn(told) ?? light
    const thing = floorIn(told)
    if (thing) { if (thing === floor) rolled++; floor = thing }
    holds = heldIn(told)
    let gesture = gestureIn(told, cast[acts].name.split(/\s+/).at(-1))
    // A sentence about nobody on the stage moves nobody: they look on.
    if (!sure && gesture !== 'speak') gesture = holds ? 'reach' : gesture ? 'point' : 'listen'
    pose = holds === 'umbrella' ? 'shelter' : holds && (!gesture || gesture === 'speak' || gesture === 'walk') ? 'reach' : gesture ?? 'speak'
    if (pose === 'speak') pose = mood === 'storm' ? 'anger' : mood === 'soft' ? 'plead' : 'speak'
  })

  const placed = cast.map((actor, i): Placed => {
    const home = homes[i], facing = inward(home, i)
    if (gone.has(i)) return { actor, x: home < middle ? -190 : 790, facing: -facing as 1 | -1, pose: 'leave', far: false, away: true }
    const bed = seatOf(place, actor.id) === 'bed' ? 'bed' : undefined
    if (i !== acts) {
      // The others attend. When someone strikes or weeps they draw back, and on some beats they look down.
      const back = pose === 'strike' || pose === 'anger' ? 46 : 8
      return { actor, x: home - facing * back, facing, pose: pose === 'greet' ? 'reach' : beat % 3 === 2 ? 'bow' : 'listen', far: false, seat: bed }
    }
    if (pose === 'leave') return { actor, x: home - facing * 74, facing: -facing as 1 | -1, pose, far: false, holds }
    if (pose === 'turn') return { actor, x: home - facing * 22, facing: -facing as 1 | -1, pose, far: false, seat: bed }
    const reach = pose === 'run' || pose === 'strike' ? step * 1.7 : pose === 'walk' || pose === 'reach' ? step * 1.2 : step * 0.8
    return { actor, x: home + facing * reach, facing, pose, far: false, holds, seat: pose === 'run' || pose === 'walk' || pose === 'sit' ? undefined : bed }
  })
  return { placed, floor, rolled, light, focus: placed[acts]?.x ?? middle, beat }
}

// One picture that tells the scene, for someone who has asked for no motion: the sentence with the most to show.
export function tellingBeat(cast: Actor[], sentences: string[]): number {
  const worth = sentences.map(withoutSpeech).map((s) => (heldIn(s) || floorIn(s) ? 2 : 0) + (gestureIn(s) && gestureIn(s) !== 'speak' ? 2 : 0) + (cast.some((a) => isNamed(a.name, s)) ? 1 : 0))
  return worth.length ? worth.indexOf(Math.max(...worth)) : -1
}
