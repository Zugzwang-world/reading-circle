// Several recordings of one voice, joined into the one WAV that a copy of it is made from.
const RATE = 24_000
const BETWEEN = 0.25 // seconds of quiet between two recordings
const LONGEST = 55 // seconds, quiet and all

/** A recording of any kind the browser can make (webm, mp4, ogg), as one channel at 24 kHz. */
export async function soundOf(recording: Blob): Promise<Float32Array> {
  // Decoding into a context of our own rate resamples on the way, in every browser.
  const sound = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await recording.arrayBuffer())
  const one = new Float32Array(sound.length)
  for (let c = 0; c < sound.numberOfChannels; c++) {
    const channel = sound.getChannelData(c)
    for (let i = 0; i < one.length; i++) one[i] += channel[i] / sound.numberOfChannels
  }
  return one
}

/** seconds: how much of it is the recordings themselves, without the quiet put between them. */
export async function joined(takes: Blob[]): Promise<{ wav: Blob; seconds: number }> {
  const parts = await Promise.all(takes.map(soundOf))
  const all = new Float32Array(RATE * LONGEST)
  let end = 0, heard = 0
  for (const part of parts) {
    if (end) end = Math.min(all.length, end + RATE * BETWEEN)
    const fits = part.subarray(0, all.length - end)
    all.set(fits, end)
    end += fits.length
    heard += fits.length
  }
  return { wav: wavOf(all.subarray(0, end)), seconds: heard / RATE }
}

// 16 bits, one channel: a header of 44 bytes and then the samples.
function wavOf(samples: Float32Array): Blob {
  const file = new DataView(new ArrayBuffer(44 + samples.length * 2))
  const letters = (at: number, text: string) => [...text].forEach((c, i) => file.setUint8(at + i, c.charCodeAt(0)))
  letters(0, 'RIFF'); file.setUint32(4, 36 + samples.length * 2, true); letters(8, 'WAVE')
  letters(12, 'fmt '); file.setUint32(16, 16, true); file.setUint16(20, 1, true); file.setUint16(22, 1, true)
  file.setUint32(24, RATE, true); file.setUint32(28, RATE * 2, true); file.setUint16(32, 2, true); file.setUint16(34, 16, true)
  letters(36, 'data'); file.setUint32(40, samples.length * 2, true)
  samples.forEach((s, i) => file.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 0x7fff, true))
  return new Blob([file.buffer], { type: 'audio/wav' })
}
