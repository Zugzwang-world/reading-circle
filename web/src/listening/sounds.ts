// The two silences the player needs.

// Phones only let sound start from a tap. Playing this empty clip inside the tap keeps the player allowed until the voice arrives.
export const wake = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA'

// The wait between two sections is played, not timed: a locked phone lets a page's timers sleep, but not its sound.
let made: string | undefined
export function wait(seconds: number): string {
  if (made) return made
  const rate = 8000, length = rate * seconds
  const file = new DataView(new ArrayBuffer(44 + length))
  const text = (at: number, s: string) => [...s].forEach((c, i) => file.setUint8(at + i, c.charCodeAt(0)))
  text(0, 'RIFF'); file.setUint32(4, 36 + length, true); text(8, 'WAVEfmt ')
  file.setUint32(16, 16, true); file.setUint16(20, 1, true); file.setUint16(22, 1, true)
  file.setUint32(24, rate, true); file.setUint32(28, rate, true); file.setUint16(32, 1, true); file.setUint16(34, 8, true)
  text(36, 'data'); file.setUint32(40, length, true)
  new Uint8Array(file.buffer, 44).fill(128) // silence, in eight bits
  return (made = URL.createObjectURL(new Blob([file], { type: 'audio/wav' })))
}
