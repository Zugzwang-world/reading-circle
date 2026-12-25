// Everything the app says in hands-free reading comes out of this one player, so it can never talk over itself.
// The player is woken once, by the tap that starts the reading, and stays allowed to speak from then on.
import type { Spoken } from '../engine/api'

// Phones only let sound start from a tap. Playing this empty clip inside the tap keeps the player allowed.
const SILENCE = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA'
const READINGS = 50 // loudness readings for each second of sound
const QUIET = 0.12 // below this the voice is only breathing

// loud: how loud the clip is, moment by moment. from and till: where its words begin and end, in seconds.
export type Clip = Spoken & { loud: number[]; from: number; till: number }

let player: HTMLAudioElement | undefined
let now: Clip | null = null
let settle: ((how: 'ended' | 'stopped') => void) | null = null
let endTimer = 0

export const isAwake = () => player !== undefined
export function wake() {
  if (player) return
  player = new Audio(SILENCE)
  void player.play().catch(() => {})
}

// Listens through a clip before it is played: its loudness moves the thread, and the silence at both ends is left out.
export async function prepare(spoken: Spoken): Promise<Clip> {
  try {
    const bytes = await (await fetch(spoken.url)).arrayBuffer()
    const sound = await new OfflineAudioContext(1, 1, 24000).decodeAudioData(bytes)
    const wave = sound.getChannelData(0)
    const size = Math.round(sound.sampleRate / READINGS)
    const loud: number[] = []
    for (let at = 0; at < wave.length; at += size) {
      let sum = 0
      const end = Math.min(wave.length, at + size)
      for (let i = at; i < end; i++) sum += wave[i] ** 2
      loud.push(Math.min(1, Math.sqrt(Math.max(0, Math.sqrt(sum / (end - at)) - 0.008) * 5)))
    }
    const first = loud.findIndex((l) => l > QUIET)
    const last = loud.reduce((found, l, i) => (l > QUIET ? i : found), 0)
    if (first < 0) return { ...spoken, loud, from: 0, till: sound.duration }
    return { ...spoken, loud, from: Math.max(0, first / READINGS - 0.06), till: Math.min(sound.duration, last / READINGS + 0.22) }
  } catch {
    return { ...spoken, loud: [], from: 0, till: Infinity } // it still plays, only the thread stays calm
  }
}

function finish(how: 'ended' | 'stopped') {
  clearInterval(endTimer)
  const done = settle
  settle = null
  now = null
  player?.pause()
  done?.(how)
}

// Resolves when the last word is over, or at once when it is stopped. onSound is called when the first word is heard.
export async function speak(clip: Clip, onSound?: () => void): Promise<'ended' | 'stopped'> {
  wake()
  finish('stopped')
  const audio = player!
  now = clip
  const over = new Promise<'ended' | 'stopped'>((resolve) => { settle = resolve })
  audio.src = clip.url
  if (clip.from) audio.currentTime = clip.from
  audio.onended = () => { if (now === clip) finish('ended') }
  if (onSound) audio.addEventListener('playing', onSound, { once: true })
  endTimer = window.setInterval(() => { if (now === clip && audio.currentTime >= clip.till) finish('ended') }, 40)
  try {
    await audio.play()
  } catch (err) {
    // Being stopped or paused before the first sound is not a failure.
    if (now === clip && !(err instanceof Error && err.name === 'AbortError')) { finish('stopped'); throw err }
  }
  return over
}
export const pause = () => player?.pause()
export const carryOn = () => { if (now) void player?.play().catch(() => {}) }
export const stop = () => finish('stopped')
export const isSpeaking = () => now !== null && !!player && !player.paused
export const secondsIn = () => (now && player ? player.currentTime - now.from : 0)

const readingAt = () => Math.floor((player?.currentTime ?? 0) * READINGS)
export const level = () => (isSpeaking() ? now!.loud[readingAt()] ?? 0 : 0)
// How much of the line has been said, 0 to 1. Pauses do not count, so the words light up close to when they are spoken.
export function progress(): number {
  if (!now) return 0
  const spoken = (l: number) => l > QUIET
  const all = now.loud.filter(spoken).length
  if (!all) return player!.duration ? player!.currentTime / player!.duration : 0
  return now.loud.slice(0, readingAt()).filter(spoken).length / all
}

// When Bulbul cannot be reached, the phone's own voice can still say what happened.
export function sayWithThePhone(text: string, lang: string): Promise<void> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) return resolve()
    const words = new SpeechSynthesisUtterance(text)
    words.lang = lang
    words.onend = words.onerror = () => resolve()
    speechSynthesis.cancel()
    speechSynthesis.speak(words)
    setTimeout(resolve, 6000) // some phones have no voice and never answer
  })
}
