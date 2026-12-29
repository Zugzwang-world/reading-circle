// The microphone and the speaker for one talk, in place of the ones in Sarvam's package. A phone lets a page make sound
// only if the reader's tap started it, and the package makes its own long after the tap, once the line is open. These are
// made inside the tap. They also know how loud each side is, and when the host's voice has really ended.
import type { AsyncAudioInterface } from '@sarvam/voice-agents-sdk/browser'
import workletUrl from '../../../audio/pcm-worklet.js?url&no-inline'

export const SOUND_RATE = 16000 // samples a second, both ways
const PIECE = 480 // 30 ms, the size the package sends
const LEAD = 0.08 // seconds of the host's sound kept in hand after a silence, so that an uneven line is not heard as gaps
const SILENT = 0.005 // quieter than this is no sound at all
const NOTHING = 0.0005 // a piece quieter than this holds no voice, not even the end of a word
const FADE = 0.25 // seconds in which a voice that has to stop goes out, so that it does not break off

export class NoMicrophone extends Error {}

export type PhoneAudio = AsyncAudioInterface & {
  opened: Promise<void> // the microphone is open. NoMicrophone when it cannot be had
  readerLoud: () => number // 0 to 1
  hostLoud: () => number // 0 to 1
  hostSounds: () => boolean // the host can be heard at this moment: not only sent here, but coming out
  hostLeft: () => number // seconds of the host's voice that are here and still to be played
}

// The same scale as the meter the rest of the app speaks into (audio/recorder.ts).
const loudness = (rms: number) => Math.min(1, Math.sqrt(Math.max(0, rms - 0.008) * 5))
const rmsOf = (wave: Float32Array | Int16Array, full: number) => {
  let sum = 0
  for (const s of wave) sum += (s / full) ** 2
  return Math.sqrt(sum / (wave.length || 1))
}

// The package's sound may arrive with a WAV header on each piece. Only what follows "data" is sound.
function samplesIn(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let from = 0, to = bytes.length
  if (bytes.length >= 44 && view.getUint32(0) === 0x52494646) { // "RIFF"
    for (let at = 12; at + 8 <= bytes.length; at += 8 + view.getUint32(at + 4, true) + (view.getUint32(at + 4, true) % 2)) {
      if (view.getUint32(at) !== 0x64617461) continue // "data"
      from = at + 8
      to = Math.min(bytes.length, from + view.getUint32(at + 4, true))
      break
    }
  }
  const wave = new Float32Array((to - from) >> 1)
  for (let i = 0; i < wave.length; i++) wave[i] = view.getInt16(from + i * 2, true) / 32768
  return wave
}

/** Call this straight from the tap. onUnplugged: the microphone went away in the middle. */
export function openPhoneAudio(onUnplugged: () => void): PhoneAudio {
  let context: AudioContext | undefined
  let stream: MediaStream | undefined
  let mic: MediaStreamAudioSourceNode | undefined
  let tap: AudioWorkletNode | undefined
  let out: AnalyserNode | undefined
  let volume: GainNode | undefined
  let hear: ((piece: Uint8Array, frames: number) => Promise<void>) | undefined
  let closed = false
  let next = 0 // on the context's clock: when the host's sound that is in hand runs out
  let voiced = 0 // the same for its voice alone: between its turns Sarvam goes on sending silence
  let reader = 0
  const playing = new Set<AudioBufferSourceNode>()
  const heard = new Float32Array(1024)

  const wake = () => { if (context && context.state !== 'running' && !closed) void context.resume().catch(() => {}) }
  const release = () => stream?.getTracks().forEach((t) => t.stop())

  async function open() {
    // Everything up to the first await happens inside the tap.
    let wanted: Promise<MediaStream>, worklet: Promise<void>
    try {
      context = new AudioContext()
      wake()
      out = context.createAnalyser()
      out.fftSize = heard.length
      volume = context.createGain()
      out.connect(volume).connect(context.destination)
      worklet = context.audioWorklet.addModule(workletUrl)
      worklet.catch(() => {}) // looked at below, after the microphone
      wanted = navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
      stream = await wanted
    } catch (err) {
      throw new NoMicrophone(err instanceof Error ? err.message : String(err))
    }
    if (closed) return release()
    stream.getTracks().forEach((t) => t.addEventListener('ended', () => { if (!closed) onUnplugged() }))
    await worklet
    if (closed) return
    wake() // an iPhone can put the sound to sleep again as the microphone opens
    mic = context.createMediaStreamSource(stream)
    tap = new AudioWorkletNode(context, 'pcm', { processorOptions: { piece: PIECE } })
    tap.port.onmessage = ({ data }) => {
      if (closed || !(data instanceof ArrayBuffer)) return
      reader = loudness(rmsOf(new Int16Array(data), 32768))
      void hear?.(new Uint8Array(data), data.byteLength / 2)
    }
    mic.connect(tap).connect(context.destination) // it gives out silence; this only keeps it running
  }

  function interrupt() {
    for (const source of playing) source.stop()
    playing.clear()
    next = voiced = 0
  }

  function close() {
    if (closed) return
    closed = true
    hear = undefined
    reader = 0
    release()
    if (tap) tap.port.onmessage = null
    tap?.disconnect()
    mic?.disconnect()
    const speaking = !!context && context.state === 'running' && next > context.currentTime
    if (context && speaking) volume?.gain.setTargetAtTime(0, context.currentTime, FADE / 4)
    setTimeout(() => {
      interrupt()
      out?.disconnect()
      void context?.close().catch(() => {})
    }, speaking ? FADE * 1000 : 0)
  }

  const rms = () => {
    if (closed || !out) return 0
    out.getFloatTimeDomainData(heard)
    return rmsOf(heard, 1)
  }

  return {
    opened: open(),
    async start(input) { hear = input },
    async stop() { close() }, // not waited for: the line must close at once
    async output(bytes, rate = SOUND_RATE) {
      if (closed || !context || !out) return
      const wave = samplesIn(bytes)
      const speaks = rmsOf(wave, 1) > NOTHING
      if (!wave.length || (!speaks && voiced <= context.currentTime)) return
      wake()
      const buffer = context.createBuffer(1, wave.length, rate)
      buffer.getChannelData(0).set(wave)
      const source = context.createBufferSource()
      source.buffer = buffer
      source.connect(out)
      playing.add(source)
      source.onended = () => playing.delete(source)
      if (next <= context.currentTime) next = context.currentTime + LEAD
      source.start(next)
      next += buffer.duration
      if (speaks) voiced = next
    },
    interrupt,
    readerLoud: () => reader,
    hostLoud: () => loudness(rms()),
    hostSounds: () => context?.state === 'running' && rms() > SILENT,
    hostLeft: () => (closed || !context ? 0 : Math.max(0, voiced - context.currentTime)),
  }
}
