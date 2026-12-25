// Small wooden and stringed sounds, made in the browser. Quiet, short, and off when the reader turns sound off.
import { getReader } from '../engine/store'

export type SoundName = 'page' | 'knot' | 'pluck' | 'tug' | 'weave' | 'right' | 'notyet' | 'open'

let audio: AudioContext | undefined
let out: GainNode | undefined

function start() {
  if (!audio) {
    audio = new AudioContext()
    out = audio.createGain()
    out.gain.value = 0.2
    const soft = audio.createBiquadFilter()
    soft.type = 'lowpass'
    soft.frequency.value = 5200
    out.connect(soft).connect(audio.destination)
  }
  if (audio.state === 'suspended') audio.resume().catch(() => {})
  return { a: audio, to: out! }
}

const strings = new Map<number, AudioBuffer>()
// A plucked string: a burst of noise goes round a short loop, and each time round it loses its edge.
function string(a: AudioContext, hz: number): AudioBuffer {
  const made = strings.get(hz)
  if (made) return made
  const rate = a.sampleRate, size = Math.round(rate / hz), total = Math.round(rate * 1.3)
  const buffer = a.createBuffer(1, total, rate), wave = buffer.getChannelData(0)
  let was = 0
  for (let i = 0; i < size; i++) wave[i] = was = was * 0.55 + (Math.random() * 2 - 1) * 0.45
  for (let i = size; i < total; i++) wave[i] = (wave[i - size] * 0.5 + wave[Math.max(0, i - size - 1)] * 0.5) * 0.994
  for (let i = 0; i < total; i++) wave[i] *= Math.min(1, (total - i) / (rate * 0.2))
  strings.set(hz, buffer)
  return buffer
}

function pluck(hz: number, wait = 0, loud = 1, bend = 1) {
  const { a, to } = start()
  const at = a.currentTime + wait
  const source = a.createBufferSource(), gain = a.createGain()
  source.buffer = string(a, hz)
  source.playbackRate.setValueAtTime(bend, at)
  source.playbackRate.exponentialRampToValueAtTime(1, at + 0.09)
  gain.gain.value = loud
  source.connect(gain).connect(to)
  source.start(at)
}

// Wood on wood: a short falling tone.
function tap(hz: number, wait = 0, loud = 1, length = 0.07) {
  const { a, to } = start()
  const at = a.currentTime + wait
  const tone = a.createOscillator(), gain = a.createGain()
  tone.type = 'triangle'
  tone.frequency.setValueAtTime(hz * 1.5, at)
  tone.frequency.exponentialRampToValueAtTime(hz, at + 0.018)
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(loud, at + 0.003)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  tone.connect(gain).connect(to)
  tone.start(at)
  tone.stop(at + length + 0.02)
}

// Paper or cloth moving: noise through a filter that slides.
function brush(from: number, till: number, length: number, wait = 0, loud = 0.4) {
  const { a, to } = start()
  const at = a.currentTime + wait
  const buffer = a.createBuffer(1, Math.ceil(a.sampleRate * length), a.sampleRate), wave = buffer.getChannelData(0)
  for (let i = 0; i < wave.length; i++) wave[i] = Math.random() * 2 - 1
  const source = a.createBufferSource(), band = a.createBiquadFilter(), gain = a.createGain()
  source.buffer = buffer
  band.type = 'bandpass'
  band.Q.value = 0.8
  band.frequency.setValueAtTime(from, at)
  band.frequency.exponentialRampToValueAtTime(till, at + length)
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(loud, at + length * 0.35)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  source.connect(band).connect(gain).connect(to)
  source.start(at)
}

const sounds: Record<SoundName, () => void> = {
  page: () => brush(900, 2600, 0.22, 0, 0.6),
  knot: () => { brush(1800, 700, 0.09, 0, 0.3); tap(310, 0.07, 0.5); pluck(293.66, 0.08, 0.5) },
  pluck: () => pluck(220, 0, 0.8),
  tug: () => pluck(146.83, 0, 0.75, 1.12),
  weave: () => { tap(420, 0, 0.3, 0.04); tap(270, 0.11, 0.42, 0.06); brush(700, 1500, 0.1, 0.02, 0.12) },
  right: () => { pluck(293.66, 0, 0.7); pluck(440, 0.13, 0.6) },
  notyet: () => { tap(196, 0, 0.45, 0.12); pluck(146.83, 0.02, 0.4) },
  open: () => { brush(500, 1700, 0.3, 0, 0.2); pluck(220, 0.05, 0.4); pluck(329.63, 0.15, 0.32) },
}

export function play(name: SoundName) {
  try {
    if (!getReader().sound) return
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return // browsers block sound before a tap
    sounds[name]()
  } catch { /* a phone without Web Audio stays silent */ }
}
