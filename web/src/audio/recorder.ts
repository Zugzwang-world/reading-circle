// A small wrapper around MediaRecorder, so the components never touch the raw browser API.
export type Recording = {
  stop: () => void
  cancel: () => void
  level: () => number // how loud the voice is right now, 0 to 1
  voice: () => Voice
  done: Promise<Blob | null> // null when cancelled
}

// Whether anybody has spoken yet, and when they last did. Where loudness cannot be measured we have to assume they have.
export type Voice = { spoken: boolean; lastAt: number }

const EVERY_MS = 50
const QUIETEST = 0.16 // the quietest level that counts as speaking
const ABOVE_ROOM = 0.13 // and how far it must stand out from the noise of the room
const LOUDEST_ROOM = 0.45
const SURE_AFTER_MS = 150 // a dropped spoon is shorter than this, a word is not

function watchForVoice(level: (() => number) | null) {
  const now: Voice = { spoken: !level, lastAt: performance.now() }
  let room = LOUDEST_ROOM // the noise of the room: drops at once to any quiet moment, creeps up slowly
  let voicedMs = 0
  const watch = level && window.setInterval(() => {
    const loud = level()
    room = Math.min(LOUDEST_ROOM, loud < room ? loud : room + 0.001)
    const speaking = loud > Math.max(QUIETEST, Math.min(room, LOUDEST_ROOM - ABOVE_ROOM) + ABOVE_ROOM)
    voicedMs = speaking ? voicedMs + EVERY_MS : Math.max(0, voicedMs - EVERY_MS / 2)
    if (voicedMs >= SURE_AFTER_MS) now.spoken = true
    if (speaking) now.lastAt = performance.now()
  }, EVERY_MS)
  return { voice: () => now, close: () => { if (watch) clearInterval(watch) } }
}

// Voice needs a secure page, a microphone prompt, and a browser that can record.
export type VoiceSupport = 'yes' | 'insecure' | 'unsupported'
export function voiceSupport(): VoiceSupport {
  if (!window.isSecureContext) return 'insecure'
  const able = typeof navigator.mediaDevices?.getUserMedia === 'function' && typeof window.MediaRecorder === 'function'
  return able ? 'yes' : 'unsupported'
}

// Something else that wants to hear the same microphone, such as the words that appear while the reader speaks.
export type Listener = {
  prepare: (context: AudioContext) => void // inside the tap, before the microphone opens
  hear: (source: AudioNode) => Promise<void> // the recording starts when this resolves
  flush: () => Promise<void> // the recording is about to stop
  drop: () => void // the recording was given up
}

// First type that works: webm (Chrome, Firefox), then mp4 (iPhone), then ogg, else the browser's own choice.
const TYPES = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus']

// Measures loudness for the wave on screen. It never plays or keeps the sound.
function createMeter() {
  const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Context) return { context: null, listen: () => null, level: () => 0, close: () => {} }
  const context = new Context()
  // iPhone starts every AudioContext asleep and only lets a tap wake it, so this runs before the first wait.
  void context.resume().catch(() => {})
  const analyser = context.createAnalyser()
  analyser.fftSize = 1024
  const samples = new Uint8Array(analyser.fftSize)
  return {
    context,
    listen: (stream: MediaStream) => {
      const source = context.createMediaStreamSource(stream)
      source.connect(analyser)
      return source
    },
    level: () => {
      analyser.getByteTimeDomainData(samples)
      let sum = 0
      for (const s of samples) sum += ((s - 128) / 128) ** 2
      // Speech sits between about 0.01 and 0.2; the square root makes a quiet voice visible too.
      return Math.min(1, Math.sqrt(Math.max(0, Math.sqrt(sum / samples.length) - 0.008) * 5))
    },
    close: () => { void context.close().catch(() => {}) },
  }
}

// Call this straight from a tap, or iPhone will not wake the level meter.
export async function startRecording(maxMs: number, also?: Listener): Promise<Recording> {
  const meter = createMeter()
  if (meter.context) also?.prepare(meter.context)
  let stream: MediaStream
  try {
    // One voice, close to the microphone, with the browser's own clean-up.
    stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } })
  } catch (err) {
    also?.drop()
    meter.close()
    throw err
  }
  // From here on the microphone is open, so any failure has to close it again.
  let watch: ReturnType<typeof watchForVoice> | undefined
  const release = () => { watch?.close(); stream.getTracks().forEach((t) => t.stop()); meter.close() }
  try {
    const source = meter.listen(stream)
    if (source) await also?.hear(source)
    const mimeType = TYPES.find((t) => MediaRecorder.isTypeSupported(t))
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
    const chunks: BlobPart[] = []
    let cancelled = false
    const halt = () => { if (recorder.state !== 'inactive') recorder.stop() }
    // Whatever else is listening sends its last piece first, then the recording stops.
    const stop = () => { if (also) void also.flush().then(halt); else halt() }

    const done = new Promise<Blob | null>((resolve) => {
      const limit = setTimeout(stop, maxMs)
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data) }
      // The single way out: however recording ends, the microphone is released here.
      recorder.onstop = () => {
        clearTimeout(limit)
        release()
        resolve(cancelled ? null : new Blob(chunks, { type: recorder.mimeType || mimeType || 'audio/webm' }))
      }
    })
    // A phone call or an unplugged headset ends the track; keep what was said so far.
    stream.getTracks().forEach((t) => t.addEventListener('ended', stop))
    recorder.start()
    watch = watchForVoice(meter.context && meter.level)
    return { stop, cancel: () => { cancelled = true; also?.drop(); halt() }, level: meter.level, voice: watch.voice, done }
  } catch (err) {
    also?.drop()
    release()
    throw err
  }
}
