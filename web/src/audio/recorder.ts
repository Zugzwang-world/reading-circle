// A small wrapper around MediaRecorder, so the components never touch the raw browser API.
export type Recording = {
  stop: () => void
  cancel: () => void
  level: () => number // how loud the voice is right now, 0 to 1
  done: Promise<Blob | null> // null when cancelled
}

// Voice needs a secure page, a microphone prompt, and a browser that can record.
export type VoiceSupport = 'yes' | 'insecure' | 'unsupported'
export function voiceSupport(): VoiceSupport {
  if (!window.isSecureContext) return 'insecure'
  const able = typeof navigator.mediaDevices?.getUserMedia === 'function' && typeof window.MediaRecorder === 'function'
  return able ? 'yes' : 'unsupported'
}

// First type that works: webm (Chrome, Firefox), then mp4 (iPhone), then ogg, else the browser's own choice.
const TYPES = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus']

// Measures loudness for the wave on screen. It never plays or keeps the sound.
function createMeter() {
  const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Context) return { listen: () => {}, level: () => 0, close: () => {} }
  const context = new Context()
  // iPhone starts every AudioContext asleep and only lets a tap wake it, so this runs before the first wait.
  void context.resume().catch(() => {})
  const analyser = context.createAnalyser()
  analyser.fftSize = 1024
  const samples = new Uint8Array(analyser.fftSize)
  return {
    listen: (stream: MediaStream) => { context.createMediaStreamSource(stream).connect(analyser) },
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
export async function startRecording(maxMs: number): Promise<Recording> {
  const meter = createMeter()
  let stream: MediaStream
  try {
    // One voice, close to the microphone, with the browser's own clean-up.
    stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } })
  } catch (err) {
    meter.close()
    throw err
  }
  // From here on the microphone is open, so any failure has to close it again.
  const release = () => { stream.getTracks().forEach((t) => t.stop()); meter.close() }
  try {
    meter.listen(stream)
    const mimeType = TYPES.find((t) => MediaRecorder.isTypeSupported(t))
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
    const chunks: BlobPart[] = []
    let cancelled = false
    const stop = () => { if (recorder.state !== 'inactive') recorder.stop() }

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
    return { stop, cancel: () => { cancelled = true; stop() }, level: meter.level, done }
  } catch (err) {
    release()
    throw err
  }
}
