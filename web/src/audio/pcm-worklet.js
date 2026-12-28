// Turns the microphone into 16 kHz, 16-bit, one-channel sound, in pieces of a tenth of a second unless asked for others.
// The microphone runs at 44.1 or 48 kHz. Each sample sent out is the average of everything that falls in its slice
// of time, so high sounds do not fold back into the voice, as they would if we only picked every third sample.
const RATE = 16000

class Pcm extends AudioWorkletProcessor {
  constructor(options) {
    super()
    this.most = options.processorOptions?.piece ?? RATE / 10 // samples in one piece
    this.slice = sampleRate / RATE // how many incoming samples make one outgoing sample
    this.filled = 0 // how much of the current slice is filled
    this.sum = 0
    this.piece = new Int16Array(this.most)
    this.length = 0
    this.port.onmessage = () => { // the recording is stopping: send what is left
      this.send()
      this.port.postMessage('flushed')
    }
  }

  process(inputs) {
    for (const sample of inputs[0]?.[0] ?? []) {
      let left = 1 // the part of this sample not used yet, as a slice can end in the middle of one
      while (this.filled + left >= this.slice) {
        const part = this.slice - this.filled
        this.put((this.sum + sample * part) / this.slice)
        left -= part
        this.sum = 0
        this.filled = 0
      }
      this.sum += sample * left
      this.filled += left
    }
    return true
  }

  put(value) {
    this.piece[this.length++] = Math.max(-1, Math.min(1, value)) * 0x7fff
    if (this.length === this.most) this.send()
  }

  send() {
    if (!this.length) return
    const sound = this.piece.slice(0, this.length).buffer
    this.port.postMessage(sound, [sound])
    this.length = 0
  }
}

registerProcessor('pcm', Pcm)
